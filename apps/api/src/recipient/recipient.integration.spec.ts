import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import {
  BudgetType,
  GameStatus,
  MemberRole,
  PrismaClient,
} from '@prisma/client';
import { RecipientService } from './recipient.service';
import { GameAccessService } from '../games/game-access.service';
import { createDerangement } from '../draw/derangement';

loadEnv({ path: resolve(__dirname, '../../../../.env') });

const prisma = new PrismaClient();

describe('RecipientService secrecy', () => {
  let recipient: RecipientService;
  let gameId: string;
  let giverUserId: string;
  let giverMemberId: string;
  const userIds: string[] = [];

  beforeAll(async () => {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL required');
    }
    recipient = new RecipientService(
      prisma as never,
      new GameAccessService(prisma as never),
    );

    const users = await Promise.all(
      [1, 2, 3].map((i) =>
        prisma.user.create({
          data: {
            displayName: `R${i}`,
            onboardingCompletedAt: new Date(),
          },
        }),
      ),
    );
    userIds.push(...users.map((u) => u.id));
    giverUserId = users[0].id;

    const now = Date.now();
    const game = await prisma.game.create({
      data: {
        organizerId: users[0].id,
        title: 'Reveal Test',
        status: GameStatus.PREPARING,
        drawAt: new Date(now - 60_000),
        giftDeadlineAt: new Date(now + 120_000),
        exchangeAt: new Date(now + 180_000),
        budgetType: BudgetType.FIXED,
        budgetMin: 1000,
        budgetMax: 1000,
        drawCompletedAt: new Date(),
        members: {
          create: users.map((u, index) => ({
            userId: u.id,
            role: index === 0 ? MemberRole.ORGANIZER : MemberRole.PARTICIPANT,
            isPlaying: true,
            displayName: u.displayName,
          })),
        },
      },
      include: { members: true },
    });
    gameId = game.id;
    const members = game.members;
    giverMemberId = members.find((m) => m.userId === giverUserId)!.id;

    const pairs = createDerangement(members.map((m) => m.id));
    for (const pair of pairs) {
      await prisma.drawAssignment.create({
        data: {
          gameId,
          giverMemberId: pair.giverId,
          receiverMemberId: pair.receiverId,
          version: 1,
        },
      });
    }
  });

  afterAll(async () => {
    if (gameId) {
      await prisma.drawAssignment.deleteMany({ where: { gameId } });
      await prisma.gameEvent.deleteMany({ where: { gameId } });
      await prisma.gameMember.deleteMany({ where: { gameId } });
      await prisma.game.deleteMany({ where: { id: gameId } });
    }
    if (userIds.length) {
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }
    await prisma.$disconnect();
  });

  it('omits identity before reveal', async () => {
    const sealed = await recipient.getRecipient(gameId, giverUserId);
    expect(sealed).toEqual({ revealed: false });
    expect(JSON.stringify(sealed)).not.toMatch(/displayName|avatarUrl|wishes/);
  });

  it('reveals recipient once and is idempotent', async () => {
    const first = await recipient.reveal(gameId, giverUserId);
    expect(first.revealed).toBe(true);
    expect(first.recipient.displayName).toBeTruthy();

    const member = await prisma.gameMember.findUniqueOrThrow({
      where: { id: giverMemberId },
    });
    expect(member.recipientViewedAt).toBeTruthy();

    const second = await recipient.reveal(gameId, giverUserId);
    expect(second.revealed).toBe(true);
    expect(second.recipient.displayName).toBe(first.recipient.displayName);

    const open = await recipient.getRecipient(gameId, giverUserId);
    expect(open.revealed).toBe(true);
    if (open.revealed) {
      expect(open.recipient.displayName).toBe(first.recipient.displayName);
    }
  });
});
