import { Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppConfigService } from '../config/app-config.service';

export type SessionUser = Pick<
  User,
  | 'id'
  | 'displayName'
  | 'avatarUrl'
  | 'onboardingCompletedAt'
  | 'createdAt'
  | 'updatedAt'
>;

@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfigService,
  ) {}

  hashToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }

  async createSession(input: {
    userId: string;
    userAgent?: string;
    ip?: string;
  }): Promise<{ rawToken: string; expiresAt: Date }> {
    const rawToken = randomBytes(32).toString('base64url');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.config.sessionTtlDays);

    await this.prisma.session.create({
      data: {
        userId: input.userId,
        tokenHash: this.hashToken(rawToken),
        expiresAt,
        userAgent: input.userAgent?.slice(0, 512),
        ip: input.ip?.slice(0, 64),
      },
    });

    return { rawToken, expiresAt };
  }

  async resolveUser(rawToken: string | undefined): Promise<SessionUser | null> {
    if (!rawToken) {
      return null;
    }

    const session = await this.prisma.session.findUnique({
      where: { tokenHash: this.hashToken(rawToken) },
      include: { user: true },
    });

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      return null;
    }

    if (session.user.deletedAt) {
      return null;
    }

    return {
      id: session.user.id,
      displayName: session.user.displayName,
      avatarUrl: session.user.avatarUrl,
      onboardingCompletedAt: session.user.onboardingCompletedAt,
      createdAt: session.user.createdAt,
      updatedAt: session.user.updatedAt,
    };
  }

  async revokeByRawToken(rawToken: string | undefined): Promise<void> {
    if (!rawToken) {
      return;
    }

    await this.prisma.session.updateMany({
      where: {
        tokenHash: this.hashToken(rawToken),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<number> {
    const result = await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return result.count;
  }
}
