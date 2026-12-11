import { Injectable, Logger } from '@nestjs/common';
import { GameStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { GameAccessService } from '../games/game-access.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class LifecycleService {
  private readonly logger = new Logger(LifecycleService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly access: GameAccessService,
    private readonly notifications: NotificationsService,
  ) {}

  /** OQ-08A: manual early start or scheduler when exchangeAt <= now. */
  async startExchange(gameId: string, actorUserId?: string) {
    const game = await this.access.getGameOrThrow(gameId);
    if (game.status === GameStatus.EXCHANGE) {
      return { status: GameStatus.EXCHANGE, already: true };
    }
    if (game.status !== GameStatus.PREPARING) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Exchange can start only from PREPARING',
        409,
      );
    }

    if (actorUserId) {
      await this.access.requireOrganizer(gameId, actorUserId);
    }

    await this.prisma.$transaction([
      this.prisma.game.update({
        where: { id: gameId },
        data: { status: GameStatus.EXCHANGE },
      }),
      this.prisma.gameEvent.create({
        data: {
          gameId,
          type: 'exchange_started',
          actorUserId: actorUserId ?? null,
          payload: { source: actorUserId ? 'manual' : 'scheduler' },
        },
      }),
    ]);

    const userIds = await this.notifications.playingUserIds(gameId);
    await this.notifications.notifyUsers({
      userIds,
      gameId,
      type: 'EXCHANGE_STARTED',
      dedupeKey: `EXCHANGE_STARTED:${gameId}`,
      payload: { gameId },
    });

    return { status: GameStatus.EXCHANGE, already: false };
  }

  /** OQ-10A: organizer completes from EXCHANGE. */
  async complete(gameId: string, actorUserId: string) {
    await this.access.requireOrganizer(gameId, actorUserId);
    const game = await this.access.getGameOrThrow(gameId);
    if (game.status === GameStatus.COMPLETED) {
      return { status: GameStatus.COMPLETED, already: true };
    }
    if (game.status !== GameStatus.EXCHANGE) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Game can be completed only from EXCHANGE',
        409,
      );
    }

    await this.prisma.$transaction([
      this.prisma.game.update({
        where: { id: gameId },
        data: {
          status: GameStatus.COMPLETED,
          completedAt: new Date(),
        },
      }),
      this.prisma.gameEvent.create({
        data: {
          gameId,
          type: 'game_completed',
          actorUserId,
          payload: {},
        },
      }),
    ]);

    const userIds = await this.notifications.playingUserIds(gameId);
    await this.notifications.notifyUsers({
      userIds,
      gameId,
      type: 'GAME_COMPLETED',
      dedupeKey: `GAME_COMPLETED:${gameId}`,
      payload: { gameId },
    });

    return { status: GameStatus.COMPLETED, already: false };
  }

  /** Org broadcast reminder — LIFE-004. */
  async sendOrgReminder(gameId: string, actorUserId: string, message?: string) {
    await this.access.requireOrganizer(gameId, actorUserId);
    const game = await this.access.getGameOrThrow(gameId);
    if (
      game.status === GameStatus.CANCELLED ||
      game.status === GameStatus.COMPLETED
    ) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Cannot remind in terminal state',
        409,
      );
    }

    const text = (message ?? '').trim().slice(0, 500);
    const userIds = await this.notifications.playingUserIds(gameId);
    const stamp = new Date().toISOString().slice(0, 13); // hourly dedupe bucket
    await this.notifications.notifyUsers({
      userIds: userIds.filter((id) => id !== actorUserId),
      gameId,
      type: 'ORG_REMINDER',
      dedupeKey: `ORG_REMINDER:${gameId}:${stamp}`,
      payload: {
        gameId,
        message: text || 'Организатор напоминает про игру',
      },
    });

    await this.prisma.gameEvent.create({
      data: {
        gameId,
        type: 'org_reminder',
        actorUserId,
        payload: { message: text || null },
      },
    });

    return { ok: true, notified: Math.max(userIds.length - 1, 0) };
  }

  async findDueExchangeGameIds(now = new Date()) {
    const games = await this.prisma.game.findMany({
      where: {
        status: GameStatus.PREPARING,
        exchangeAt: { lte: now },
      },
      select: { id: true },
      take: 50,
    });
    return games.map((g) => g.id);
  }

  async runDueExchanges() {
    const ids = await this.findDueExchangeGameIds();
    for (const gameId of ids) {
      try {
        await this.startExchange(gameId);
        this.logger.log(`Auto exchange started for ${gameId}`);
      } catch (error) {
        if (error instanceof AppError && error.code === 'GAME_STATE_INVALID') {
          continue;
        }
        this.logger.error(
          `Auto exchange failed for ${gameId}`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }
  }
}
