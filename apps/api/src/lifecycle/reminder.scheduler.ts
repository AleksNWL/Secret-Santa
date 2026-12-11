import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { GameStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { LifecycleService } from './lifecycle.service';

@Injectable()
export class ReminderScheduler {
  private readonly logger = new Logger(ReminderScheduler.name);
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly lifecycle: LifecycleService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async tick() {
    if (this.running) return;
    this.running = true;
    try {
      await this.lifecycle.runDueExchanges();
      await this.remindDrawApproaching();
      await this.remindGiftDeadline();
      await this.remindRecipientReveal();
    } catch (error) {
      this.logger.error(
        'Reminder tick failed',
        error instanceof Error ? error.stack : String(error),
      );
    } finally {
      this.running = false;
    }
  }

  private async remindDrawApproaching() {
    const now = Date.now();
    const windowStart = new Date(now + 23 * 3600_000);
    const windowEnd = new Date(now + 25 * 3600_000);

    const games = await this.prisma.game.findMany({
      where: {
        status: GameStatus.RECRUITING,
        drawAt: { gte: windowStart, lte: windowEnd },
      },
      select: { id: true, drawAt: true },
      take: 50,
    });

    for (const game of games) {
      const userIds = await this.notifications.playingUserIds(game.id);
      await this.notifications.notifyUsers({
        userIds,
        gameId: game.id,
        type: 'DRAW_APPROACHING',
        dedupeKey: `DRAW_APPROACHING:${game.id}:${game.drawAt.toISOString()}`,
        payload: { gameId: game.id, drawAt: game.drawAt.toISOString() },
      });
    }
  }

  private async remindGiftDeadline() {
    const now = Date.now();
    const windowStart = new Date(now + 23 * 3600_000);
    const windowEnd = new Date(now + 25 * 3600_000);

    const games = await this.prisma.game.findMany({
      where: {
        status: { in: [GameStatus.PREPARING, GameStatus.EXCHANGE] },
        giftDeadlineAt: { gte: windowStart, lte: windowEnd },
      },
      select: { id: true, giftDeadlineAt: true },
      take: 50,
    });

    for (const game of games) {
      const userIds = await this.notifications.playingUserIds(game.id);
      await this.notifications.notifyUsers({
        userIds,
        gameId: game.id,
        type: 'GIFT_DEADLINE_APPROACHING',
        dedupeKey: `GIFT_DEADLINE_APPROACHING:${game.id}:${game.giftDeadlineAt.toISOString()}`,
        payload: {
          gameId: game.id,
          giftDeadlineAt: game.giftDeadlineAt.toISOString(),
        },
      });
    }
  }

  private async remindRecipientReveal() {
    const now = Date.now();
    // ~48h after draw completed
    const from = new Date(now - 49 * 3600_000);
    const to = new Date(now - 47 * 3600_000);

    const games = await this.prisma.game.findMany({
      where: {
        status: { in: [GameStatus.PREPARING, GameStatus.EXCHANGE] },
        drawCompletedAt: { gte: from, lte: to },
      },
      select: { id: true },
      take: 50,
    });

    for (const game of games) {
      const members = await this.prisma.gameMember.findMany({
        where: {
          gameId: game.id,
          leftAt: null,
          isPlaying: true,
          withdrawnAt: null,
          recipientViewedAt: null,
        },
        select: { userId: true },
      });
      if (!members.length) continue;
      await this.notifications.notifyUsers({
        userIds: members.map((m) => m.userId),
        gameId: game.id,
        type: 'RECIPIENT_NOT_REVEALED_REMINDER',
        dedupeKey: `RECIPIENT_NOT_REVEALED_REMINDER:${game.id}`,
        payload: { gameId: game.id },
      });
    }
  }
}
