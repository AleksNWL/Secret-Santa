import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import {
  BudgetType,
  GameStatus,
  MemberRole,
  PrismaClient,
} from '@prisma/client';
import { ChatService } from './chat.service';
import { GameAccessService } from '../games/game-access.service';
import { MessageRateLimiter } from './message-rate-limiter';
import { AppError } from '../common/errors/app-error';

loadEnv({ path: resolve(__dirname, '../../../../.env') });

const prisma = new PrismaClient();

describe('Chat mutual pair isolation', () => {
  let chat: ChatService;
  let gameId: string;
  let userA: string;
  let userB: string;
  let userC: string;
  let userD: string;
  let convAB: string;
  let convBA: string;
  const cleanupUsers: string[] = [];

  beforeAll(async () => {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL required');
    }
    chat = new ChatService(
      prisma as never,
      new GameAccessService(prisma as never),
      new MessageRateLimiter(),
    );

    const users = await Promise.all(
      ['A', 'B', 'C', 'D'].map((name) =>
        prisma.user.create({
          data: {
            displayName: `Chat${name}`,
            onboardingCompletedAt: new Date(),
          },
        }),
      ),
    );
    userA = users[0].id;
    userB = users[1].id;
    userC = users[2].id;
    userD = users[3].id;
    cleanupUsers.push(userA, userB, userC, userD);

    const now = Date.now();
    const game = await prisma.game.create({
      data: {
        organizerId: userA,
        title: 'Chat Isolation',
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
            recipientViewedAt: new Date(),
          })),
        },
      },
      include: { members: true },
    });
    gameId = game.id;
    const m = new Map(game.members.map((x) => [x.userId, x]));

    // Mutual pairs A↔B and C↔D — two conversations each, no API linkage
    const pairs = [
      [m.get(userA)!.id, m.get(userB)!.id],
      [m.get(userB)!.id, m.get(userA)!.id],
      [m.get(userC)!.id, m.get(userD)!.id],
      [m.get(userD)!.id, m.get(userC)!.id],
    ] as const;

    const conversationIds: string[] = [];
    for (const [giverMemberId, receiverMemberId] of pairs) {
      const assignment = await prisma.drawAssignment.create({
        data: { gameId, giverMemberId, receiverMemberId, version: 1 },
      });
      const conv = await prisma.conversation.create({
        data: { gameId, assignmentId: assignment.id },
      });
      conversationIds.push(conv.id);
    }
    convAB = conversationIds[0];
    convBA = conversationIds[1];
  });

  afterAll(async () => {
    if (gameId) {
      await prisma.messageReport.deleteMany({
        where: { message: { conversation: { gameId } } },
      });
      await prisma.message.deleteMany({
        where: { conversation: { gameId } },
      });
      await prisma.conversationReadState.deleteMany({
        where: { conversation: { gameId } },
      });
      await prisma.conversation.deleteMany({ where: { gameId } });
      await prisma.drawAssignment.deleteMany({ where: { gameId } });
      await prisma.notification.deleteMany({ where: { gameId } });
      await prisma.gameEvent.deleteMany({ where: { gameId } });
      await prisma.gameMember.deleteMany({ where: { gameId } });
      await prisma.game.deleteMany({ where: { id: gameId } });
    }
    if (cleanupUsers.length) {
      await prisma.user.deleteMany({ where: { id: { in: cleanupUsers } } });
    }
    await prisma.$disconnect();
  });

  it('lists two isolated conversations for a mutual pair', async () => {
    const forA = await chat.listConversations(gameId, userA);
    expect(forA.items).toHaveLength(2);
    const directions = forA.items.map((i) => i.direction).sort();
    expect(directions).toEqual(['my_recipient', 'my_santa']);

    const titles = forA.items.map((i) => i.title);
    expect(titles).toContain('ChatB');
    expect(titles).toContain('Твой Тайный Санта');

    for (const item of forA.items) {
      expect(item).not.toHaveProperty('linkedConversationId');
      expect(JSON.stringify(item)).not.toMatch(/giver|receiverMember/);
    }

    const idsA = new Set(forA.items.map((i) => i.id));
    expect(idsA.has(convAB)).toBe(true);
    expect(idsA.has(convBA)).toBe(true);
  });

  it('keeps message threads separate with no identity leak', async () => {
    await chat.sendMessage(convAB, userA, { body: 'Hi B from A-as-santa' });
    await chat.sendMessage(convBA, userB, { body: 'Hi A from B-as-santa' });

    const aSeesRecipient = await chat.listMessages(convAB, userA);
    expect(aSeesRecipient.items.some((m) => m.body.includes('Hi B'))).toBe(true);
    expect(JSON.stringify(aSeesRecipient)).not.toMatch(/senderMemberId|giver/);

    const aSeesSanta = await chat.listMessages(convBA, userA);
    expect(aSeesSanta.title).toBe('Твой Тайный Санта');
    expect(aSeesSanta.items.some((m) => m.body.includes('Hi A'))).toBe(true);

    const cList = await chat.listConversations(gameId, userC);
    expect(cList.items.find((i) => i.id === convAB)).toBeUndefined();

    await expect(chat.listMessages(convAB, userC)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    } satisfies Partial<AppError>);
  });
});
