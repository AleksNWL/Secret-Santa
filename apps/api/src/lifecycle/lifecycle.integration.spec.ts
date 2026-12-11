import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import {
  BudgetType,
  GameStatus,
  MemberRole,
  PrismaClient,
} from '@prisma/client';
import { LifecycleService } from './lifecycle.service';
import { NotificationsService } from '../notifications/notifications.service';
import { GameAccessService } from '../games/game-access.service';

loadEnv({ path: resolve(__dirname, '../../../../.env') });

const prisma = new PrismaClient();

describe('Lifecycle smoke', () => {
  let lifecycle: LifecycleService;
  let notifications: NotificationsService;
  let gameId: string;
  let organizerId: string;
  const userIds: string[] = [];

  beforeAll(async () => {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL required');
    }
    notifications = new NotificationsService(prisma as never);
    lifecycle = new LifecycleService(
      prisma as never,
      new GameAccessService(prisma as never),
      notifications,
    );

    const users = await Promise.all(
      [1, 2, 3].map((i) =>
        prisma.user.create({
          data: {
            displayName: `Life${i}`,
            onboardingCompletedAt: new Date(),
          },
        }),
      ),
    );
    organizerId = users[0].id;
    userIds.push(...users.map((u) => u.id));

    const now = Date.now();
    const game = await prisma.game.create({
      data: {
        organizerId,
        title: 'Lifecycle Smoke',
        status: GameStatus.PREPARING,
        drawAt: new Date(now - 120_000),
        giftDeadlineAt: new Date(now + 60_000),
        exchangeAt: new Date(now + 120_000),
        budgetType: BudgetType.FIXED,
        budgetMin: 1000,
        budgetMax: 1000,
        drawCompletedAt: new Date(now - 60_000),
        members: {
          create: users.map((u, index) => ({
            userId: u.id,
            role: index === 0 ? MemberRole.ORGANIZER : MemberRole.PARTICIPANT,
            isPlaying: true,
            displayName: u.displayName,
            recipientViewedAt: new Date(),
          })),
        },
      },
    });
    gameId = game.id;
  });

  afterAll(async () => {
    if (gameId) {
      await prisma.notification.deleteMany({ where: { gameId } });
      await prisma.gameEvent.deleteMany({ where: { gameId } });
      await prisma.gameMember.deleteMany({ where: { gameId } });
      await prisma.game.deleteMany({ where: { id: gameId } });
    }
    if (userIds.length) {
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }
    await prisma.$disconnect();
  });

  it('PREPARING → EXCHANGE → COMPLETED with notifications', async () => {
    const exchange = await lifecycle.startExchange(gameId, organizerId);
    expect(exchange.status).toBe(GameStatus.EXCHANGE);

    const exchangeNotes = await prisma.notification.count({
      where: { gameId, type: 'EXCHANGE_STARTED' },
    });
    expect(exchangeNotes).toBeGreaterThanOrEqual(3);

    const complete = await lifecycle.complete(gameId, organizerId);
    expect(complete.status).toBe(GameStatus.COMPLETED);

    const completedNotes = await prisma.notification.count({
      where: { gameId, type: 'GAME_COMPLETED' },
    });
    expect(completedNotes).toBeGreaterThanOrEqual(3);

    const list = await notifications.list(organizerId);
    expect(list.items.length).toBeGreaterThan(0);

    const unreadBefore = await notifications.unreadCount(organizerId);
    expect(unreadBefore.count).toBeGreaterThan(0);
    await notifications.markAllRead(organizerId);
    const unreadAfter = await notifications.unreadCount(organizerId);
    expect(unreadAfter.count).toBe(0);
  });

  it('sends org reminder', async () => {
    // reopen a fresh preparing game for reminder
    const org = await prisma.user.create({
      data: { displayName: 'RemOrg', onboardingCompletedAt: new Date() },
    });
    userIds.push(org.id);
    const player = await prisma.user.create({
      data: { displayName: 'RemP', onboardingCompletedAt: new Date() },
    });
    userIds.push(player.id);
    const now = Date.now();
    const game = await prisma.game.create({
      data: {
        organizerId: org.id,
        title: 'Reminder Game',
        status: GameStatus.PREPARING,
        drawAt: new Date(now - 60_000),
        giftDeadlineAt: new Date(now + 60_000),
        exchangeAt: new Date(now + 120_000),
        budgetType: BudgetType.FIXED,
        budgetMin: 500,
        budgetMax: 500,
        members: {
          create: [
            {
              userId: org.id,
              role: MemberRole.ORGANIZER,
              isPlaying: true,
              displayName: 'RemOrg',
            },
            {
              userId: player.id,
              role: MemberRole.PARTICIPANT,
              isPlaying: true,
              displayName: 'RemP',
            },
          ],
        },
      },
    });

    const result = await lifecycle.sendOrgReminder(game.id, org.id, 'Ping');
    expect(result.notified).toBe(1);

    const note = await prisma.notification.findFirst({
      where: { userId: player.id, type: 'ORG_REMINDER', gameId: game.id },
    });
    expect(note).toBeTruthy();

    await prisma.notification.deleteMany({ where: { gameId: game.id } });
    await prisma.gameEvent.deleteMany({ where: { gameId: game.id } });
    await prisma.gameMember.deleteMany({ where: { gameId: game.id } });
    await prisma.game.delete({ where: { id: game.id } });
  });
});
