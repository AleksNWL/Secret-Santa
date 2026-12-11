import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AppError } from '../common/errors/app-error';
import { DrawService } from './draw.service';

@Injectable()
export class DrawScheduler {
  private readonly logger = new Logger(DrawScheduler.name);
  private running = false;

  constructor(private readonly draw: DrawService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleDueDraws() {
    if (this.running) {
      return;
    }
    this.running = true;
    try {
      const ids = await this.draw.findDueGameIds();
      for (const gameId of ids) {
        try {
          await this.draw.startScheduled(gameId);
          this.logger.log(`Scheduled draw completed for game ${gameId}`);
        } catch (error) {
          if (error instanceof AppError) {
            if (
              error.code === 'DRAW_NOT_ENOUGH_MEMBERS' ||
              error.code === 'DRAW_ALREADY_DONE'
            ) {
              // Expected; already notified / no-op
              continue;
            }
            this.logger.warn(
              `Scheduled draw skipped for ${gameId}: ${error.code}`,
            );
            continue;
          }
          this.logger.error(
            `Scheduled draw failed for ${gameId}`,
            error instanceof Error ? error.stack : String(error),
          );
        }
      }
    } finally {
      this.running = false;
    }
  }
}
