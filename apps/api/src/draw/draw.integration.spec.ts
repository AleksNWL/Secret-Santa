import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import { PrismaClient, BudgetType, GameStatus, MemberRole } from '@prisma/client';
import { DrawService } from './draw.service';
import { GameAccessService } from '../games/game-access.service';
import { AppError } from '../common/errors/app-error';

loadEnv({ path: resolve(__dirname, '../../../../.env') });

const prisma = new PrismaClient();

describe('DrawService integration', () => {
  let draw: DrawService;
  let organizerId: string;
  let gameId: string;
  const memberUserIds: string[] = [];

  beforeAll(async () => {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL required for integration tests');
    }
    draw = new DrawService(prisma as never, new GameAccessService(prisma as never));

    const org = await prisma.user.create({
      data: {
        displayName: 'Draw Org',
        onboardingCompletedAt: new Date(),
      },
    });
    organizerId = org.id;

    const users = await Promise.all(
      [1, 2, 3].map((i) =>
        prisma.user.create({
          data: {
            displayName: `Player ${i}`,
            onboardingCompletedAt: new Date(),
          },
        }),
      ),
    );
    memberUserIds.push(...users.map((u) => u.id));

    const now = Date.now();
    const game = await prisma.game.create({
      data: {
        organizerId,
        title: 'Draw Test',
        status: GameStatus.RECRUITING,
        drawAt: new Date(now + 60_000),
        giftDeadlineAt: new Date(now + 120_000),
        exchangeAt: new Date(now + 180_000),
        budgetType: BudgetType.FIXED,
        budgetMin: 100000,
        budgetMax: 100000,
        members: {
          create: [
            {
              userId: organizerId,
              role: MemberRole.ORGANIZER,
              isPlaying: true,
              displayName: 'Draw Org',
            },
            ...users.map((u) => ({
              userId: u.id,
              role: MemberRole.PARTICIPANT,
              isPlaying: true,
              displayName: u.displayName,
            })),
          ],
        },
      },
    });
    gameId = game.id;
  });

  afterAll(async () => {
    if (gameId) {
      await prisma.conversation.deleteMany({ where: { gameId } });
      await prisma.drawAssignment.deleteMany({ where: { gameId } });
      await prisma.gameEvent.deleteMany({ where: { gameId } });
      await prisma.notification.deleteMany({ where: { gameId } });
      await prisma.gameMember.deleteMany({ where: { gameId } });
      await prisma.game.deleteMany({ where: { id: gameId } });
    }
    const userIds = [organizerId, ...memberUserIds].filter(Boolean);
    if (userIds.length) {
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }
    await prisma.$disconnect();
  });

  it('runs draw atomically and rejects second start', async () => {
    const first = await draw.startManual(gameId, organizerId);
    expect(first.status).toBe(GameStatus.PREPARING);

    const assignments = await prisma.drawAssignment.findMany({
      where: { gameId, version: 1 },
    });
    expect(assignments).toHaveLength(4);
    for (const a of assignments) {
      expect(a.giverMemberId).not.toBe(a.receiverMemberId);
    }

    const conversations = await prisma.conversation.count({ where: { gameId } });
    expect(conversations).toBe(4);

    const game = await prisma.game.findUniqueOrThrow({ where: { id: gameId } });
    expect(game.status).toBe(GameStatus.PREPARING);

    const invites = await prisma.gameInvitation.count({
      where: { gameId, isActive: true },
    });
    expect(invites).toBe(0);

    await expect(draw.startManual(gameId, organizerId)).rejects.toMatchObject({
      code: 'DRAW_ALREADY_DONE',
    } satisfies Partial<AppError>);

    const notifications = await prisma.notification.count({
      where: { gameId, type: 'DRAW_COMPLETED' },
    });
    expect(notifications).toBeGreaterThanOrEqual(4);
  });

  it('handles concurrent starts safely', async () => {
    // Prepare a fresh game
    const org = await prisma.user.create({
      data: { displayName: 'Concurrent Org', onboardingCompletedAt: new Date() },
    });
    const players = await Promise.all(
      [1, 2, 3].map((i) =>
        prisma.user.create({
          data: {
            displayName: `C${i}`,
            onboardingCompletedAt: new Date(),
          },
        }),
      ),
    );
    const now = Date.now();
    const game = await prisma.game.create({
      data: {
        organizerId: org.id,
        title: 'Concurrent Draw',
        status: GameStatus.RECRUITING,
        drawAt: new Date(now + 60_000),
        giftDeadlineAt: new Date(now + 120_000),
        exchangeAt: new Date(now + 180_000),
        budgetType: BudgetType.FIXED,
        budgetMin: 1000,
        budgetMax: 1000,
        members: {
          create: [
            {
              userId: org.id,
              role: MemberRole.ORGANIZER,
              isPlaying: true,
              displayName: 'Concurrent Org',
            },
            ...players.map((p) => ({
              userId: p.id,
              role: MemberRole.PARTICIPANT,
              isPlaying: true,
              displayName: p.displayName,
            })),
          ],
        },
      },
    });

    const results = await Promise.allSettled([
      draw.startManual(game.id, org.id),
      draw.startManual(game.id, org.id),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);

    const assignmentCount = await prisma.drawAssignment.count({
      where: { gameId: game.id, version: 1 },
    });
    expect(assignmentCount).toBe(4);

    await prisma.conversation.deleteMany({ where: { gameId: game.id } });
    await prisma.drawAssignment.deleteMany({ where: { gameId: game.id } });
    await prisma.notification.deleteMany({ where: { gameId: game.id } });
    await prisma.gameEvent.deleteMany({ where: { gameId: game.id } });
    await prisma.gameMember.deleteMany({ where: { gameId: game.id } });
    await prisma.game.delete({ where: { id: game.id } });
    await prisma.user.deleteMany({
      where: { id: { in: [org.id, ...players.map((p) => p.id)] } },
    });
  });
});
