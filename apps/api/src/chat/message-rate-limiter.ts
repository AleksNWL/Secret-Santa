import { Injectable } from '@nestjs/common';
import { AppError } from '../common/errors/app-error';

/** In-memory sliding window; enough for single-node MVP. */
@Injectable()
export class MessageRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly limit = 30;
  private readonly windowMs = 60_000;

  assertAllowed(userId: string) {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(userId) ?? []).filter((t) => t > cutoff);
    if (recent.length >= this.limit) {
      throw new AppError(
        'RATE_LIMITED',
        'Too many messages; try again shortly',
        429,
      );
    }
    recent.push(now);
    this.hits.set(userId, recent);
  }
}
