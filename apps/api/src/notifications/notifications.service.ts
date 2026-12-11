import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, options?: { limit?: number; unreadOnly?: boolean }) {
    const limit = Math.min(Math.max(options?.limit ?? 50, 1), 100);
    const items = await this.prisma.notification.findMany({
      where: {
        userId,
        ...(options?.unreadOnly ? { readAt: null } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        type: true,
        payload: true,
        gameId: true,
        readAt: true,
        createdAt: true,
        game: { select: { id: true, title: true, status: true } },
      },
    });

    return {
      items: items.map((n) => ({
        id: n.id,
        type: n.type,
        payload: n.payload,
        gameId: n.gameId,
        gameTitle: n.game?.title ?? null,
        gameStatus: n.game?.status ?? null,
        readAt: n.readAt,
        createdAt: n.createdAt,
        // Never expand secret identities here
      })),
    };
  }

  async unreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, readAt: null },
    });
    return { count };
  }

  async markRead(userId: string, notificationId: string) {
    const existing = await this.prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Notification not found', 404);
    }
    if (!existing.readAt) {
      await this.prisma.notification.update({
        where: { id: notificationId },
        data: { readAt: new Date() },
      });
    }
    return { ok: true };
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { ok: true };
  }

  async notifyUsers(input: {
    userIds: string[];
    gameId: string;
    type: string;
    dedupeKey: string;
    payload?: Prisma.InputJsonObject;
  }) {
    const unique = [...new Set(input.userIds)];
    await Promise.all(
      unique.map((userId) =>
        this.prisma.notification.upsert({
          where: {
            userId_dedupeKey: { userId, dedupeKey: input.dedupeKey },
          },
          create: {
            userId,
            gameId: input.gameId,
            type: input.type,
            dedupeKey: input.dedupeKey,
            payload: input.payload ?? { gameId: input.gameId },
          },
          update: {
            readAt: null,
            payload: input.payload ?? { gameId: input.gameId },
          },
        }),
      ),
    );
  }

  async playingUserIds(gameId: string) {
    const members = await this.prisma.gameMember.findMany({
      where: {
        gameId,
        leftAt: null,
        isPlaying: true,
      },
      select: { userId: true },
    });
    return members.map((m) => m.userId);
  }
}
