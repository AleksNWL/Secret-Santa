import { Injectable } from '@nestjs/common';
import { GameStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { GameAccessService } from '../games/game-access.service';
import { MessageRateLimiter } from './message-rate-limiter';
import type { ReportMessageInput, SendMessageInput } from './chat.schemas';

const CHAT_READ_STATUSES: GameStatus[] = [
  GameStatus.PREPARING,
  GameStatus.EXCHANGE,
  GameStatus.COMPLETED,
];

const CHAT_WRITE_STATUSES: GameStatus[] = [
  GameStatus.PREPARING,
  GameStatus.EXCHANGE,
];

const SANTA_TITLE = 'Твой Тайный Санта';

type ConversationAccess = {
  conversationId: string;
  gameId: string;
  memberId: string;
  userId: string;
  direction: 'my_recipient' | 'my_santa';
  peerUserId: string;
  peerDisplayName: string | null;
  assignmentId: string;
};

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: GameAccessService,
    private readonly rateLimiter: MessageRateLimiter,
  ) {}

  async listConversations(gameId: string, userId: string) {
    const { game, membership } = await this.access.requireMember(gameId, userId);
    if (!CHAT_READ_STATUSES.includes(game.status)) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Chats are available after the draw',
        409,
      );
    }
    if (!membership.isPlaying) {
      throw new AppError('FORBIDDEN', 'Only playing members have chats', 403);
    }

    const conversations = await this.prisma.conversation.findMany({
      where: {
        gameId,
        OR: [
          { assignment: { giverMemberId: membership.id } },
          { assignment: { receiverMemberId: membership.id } },
        ],
      },
      include: {
        assignment: {
          include: {
            giver: true,
            receiver: true,
          },
        },
        messages: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, body: true, createdAt: true, senderMemberId: true },
        },
        readStates: {
          where: { memberId: membership.id },
          take: 1,
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const items = [];
    for (const conv of conversations) {
      const isGiver = conv.assignment.giverMemberId === membership.id;
      const direction = isGiver ? ('my_recipient' as const) : ('my_santa' as const);

      if (direction === 'my_recipient' && !membership.recipientViewedAt) {
        continue;
      }

      const last = conv.messages[0] ?? null;
      const lastReadAt = conv.readStates[0]?.lastReadAt ?? null;
      const unreadCount = await this.prisma.message.count({
        where: {
          conversationId: conv.id,
          deletedAt: null,
          senderMemberId: { not: membership.id },
          ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
        },
      });

      const title =
        direction === 'my_santa'
          ? SANTA_TITLE
          : conv.assignment.receiver.displayName;

      items.push({
        id: conv.id,
        direction,
        title,
        unreadCount,
        lastMessagePreview: last
          ? {
              body: last.body.slice(0, 120),
              createdAt: last.createdAt,
              fromMe: last.senderMemberId === membership.id,
            }
          : null,
        updatedAt: last?.createdAt ?? conv.createdAt,
      });
    }

    // Sort by activity; never expose peer conversation linkage
    items.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    return { items };
  }

  async listMessages(
    conversationId: string,
    userId: string,
    options?: { cursor?: string; limit?: number },
  ) {
    const access = await this.requireConversationAccess(conversationId, userId);
    const limit = Math.min(Math.max(options?.limit ?? 50, 1), 100);

    const cursorMessage = options?.cursor
      ? await this.prisma.message.findFirst({
          where: { id: options.cursor, conversationId },
        })
      : null;

    const messages = await this.prisma.message.findMany({
      where: {
        conversationId,
        deletedAt: null,
        ...(cursorMessage
          ? { createdAt: { lt: cursorMessage.createdAt } }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      select: {
        id: true,
        body: true,
        createdAt: true,
        senderMemberId: true,
      },
    });

    const hasMore = messages.length > limit;
    const page = hasMore ? messages.slice(0, limit) : messages;
    page.reverse();

    return {
      conversationId,
      direction: access.direction,
      title:
        access.direction === 'my_santa'
          ? SANTA_TITLE
          : (access.peerDisplayName ?? 'Получатель'),
      items: page.map((m) => ({
        id: m.id,
        body: m.body,
        createdAt: m.createdAt,
        fromMe: m.senderMemberId === access.memberId,
        // Never expose senderMemberId / giver identity
      })),
      nextCursor: hasMore ? page[0]?.id : null,
    };
  }

  async sendMessage(
    conversationId: string,
    userId: string,
    input: SendMessageInput,
  ) {
    this.rateLimiter.assertAllowed(userId);
    const access = await this.requireConversationAccess(conversationId, userId);
    const game = await this.prisma.game.findUniqueOrThrow({
      where: { id: access.gameId },
    });
    if (!CHAT_WRITE_STATUSES.includes(game.status)) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Chat is read-only in this game state',
        409,
      );
    }

    if (input.clientIdempotencyKey) {
      const existing = await this.prisma.message.findFirst({
        where: {
          conversationId,
          senderMemberId: access.memberId,
          clientIdempotencyKey: input.clientIdempotencyKey,
        },
      });
      if (existing) {
        return this.mapOutgoingMessage(existing, access);
      }
    }

    let message;
    try {
      message = await this.prisma.message.create({
        data: {
          conversationId,
          senderMemberId: access.memberId,
          body: input.body,
          clientIdempotencyKey: input.clientIdempotencyKey ?? null,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002' &&
        input.clientIdempotencyKey
      ) {
        const existing = await this.prisma.message.findFirst({
          where: {
            conversationId,
            senderMemberId: access.memberId,
            clientIdempotencyKey: input.clientIdempotencyKey,
          },
        });
        if (existing) {
          return this.mapOutgoingMessage(existing, access);
        }
      }
      throw error;
    }

    await this.notifyPeer(access, message.id);

    return this.mapOutgoingMessage(message, access);
  }

  async markRead(conversationId: string, userId: string) {
    const access = await this.requireConversationAccess(conversationId, userId);

    const last = await this.prisma.message.findFirst({
      where: { conversationId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      select: { id: true, createdAt: true },
    });

    const now = last?.createdAt ?? new Date();
    await this.prisma.conversationReadState.upsert({
      where: {
        conversationId_memberId: {
          conversationId,
          memberId: access.memberId,
        },
      },
      create: {
        conversationId,
        memberId: access.memberId,
        lastReadMessageId: last?.id ?? null,
        lastReadAt: now,
      },
      update: {
        lastReadMessageId: last?.id ?? null,
        lastReadAt: now,
      },
    });

    return { ok: true, lastReadAt: now };
  }

  async reportMessage(
    messageId: string,
    userId: string,
    input: ReportMessageInput,
  ) {
    const message = await this.prisma.message.findFirst({
      where: { id: messageId, deletedAt: null },
      include: {
        conversation: {
          include: { assignment: true },
        },
      },
    });
    if (!message) {
      throw new AppError('NOT_FOUND', 'Message not found', 404);
    }

    const access = await this.requireConversationAccess(
      message.conversationId,
      userId,
    );

    if (message.senderMemberId === access.memberId) {
      throw new AppError('FORBIDDEN', 'Cannot report your own message', 403);
    }

    await this.prisma.messageReport.upsert({
      where: {
        messageId_reporterMemberId: {
          messageId,
          reporterMemberId: access.memberId,
        },
      },
      create: {
        messageId,
        reporterMemberId: access.memberId,
        reason: input.reason?.trim() || null,
      },
      update: {
        reason: input.reason?.trim() || null,
      },
    });

    await this.prisma.gameEvent.create({
      data: {
        gameId: access.gameId,
        type: 'message_reported',
        actorUserId: userId,
        payload: {
          messageId,
          conversationId: message.conversationId,
        },
      },
    });

    return { ok: true };
  }

  /** Used by WS gateway after cookie auth. */
  async assertCanJoinConversation(conversationId: string, userId: string) {
    return this.requireConversationAccess(conversationId, userId);
  }

  private mapOutgoingMessage(
    message: {
      id: string;
      body: string;
      createdAt: Date;
      senderMemberId: string;
    },
    access: ConversationAccess,
  ) {
    return {
      id: message.id,
      conversationId: access.conversationId,
      body: message.body,
      createdAt: message.createdAt,
      fromMe: message.senderMemberId === access.memberId,
    };
  }

  private async notifyPeer(access: ConversationAccess, messageId: string) {
    const dedupeKey = `CHAT_MESSAGE:${access.conversationId}:${messageId}`;
    // Never include giver identity; title for peer is always role-safe on client
    const payload = {
      conversationId: access.conversationId,
      gameId: access.gameId,
    } satisfies Prisma.InputJsonObject;

    await this.prisma.notification.upsert({
      where: {
        userId_dedupeKey: {
          userId: access.peerUserId,
          dedupeKey,
        },
      },
      create: {
        userId: access.peerUserId,
        gameId: access.gameId,
        type: 'CHAT_MESSAGE',
        dedupeKey,
        payload,
      },
      update: {
        readAt: null,
        payload,
      },
    });
  }

  private async requireConversationAccess(
    conversationId: string,
    userId: string,
  ): Promise<ConversationAccess> {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        assignment: {
          include: {
            giver: true,
            receiver: true,
          },
        },
        game: true,
      },
    });

    if (!conversation) {
      throw new AppError('NOT_FOUND', 'Conversation not found', 404);
    }

    if (!CHAT_READ_STATUSES.includes(conversation.game.status)) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Chat unavailable in current game state',
        409,
      );
    }

    const { giver, receiver } = conversation.assignment;
    let direction: 'my_recipient' | 'my_santa';
    let memberId: string;
    let peerUserId: string;
    let peerDisplayName: string | null;

    if (giver.userId === userId && !giver.leftAt) {
      direction = 'my_recipient';
      memberId = giver.id;
      peerUserId = receiver.userId;
      peerDisplayName = receiver.displayName;
      if (!giver.recipientViewedAt) {
        throw new AppError(
          'RECIPIENT_NOT_REVEALED',
          'Reveal your recipient before opening this chat',
          409,
        );
      }
    } else if (receiver.userId === userId && !receiver.leftAt) {
      direction = 'my_santa';
      memberId = receiver.id;
      peerUserId = giver.userId;
      peerDisplayName = null; // anonymity
    } else {
      // Enumeration → same as missing
      throw new AppError('NOT_FOUND', 'Conversation not found', 404);
    }

    return {
      conversationId: conversation.id,
      gameId: conversation.gameId,
      memberId,
      userId,
      direction,
      peerUserId,
      peerDisplayName,
      assignmentId: conversation.assignmentId,
    };
  }
}
