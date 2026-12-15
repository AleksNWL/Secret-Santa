import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import {
  AUTH_PROVIDER_DEV,
  AUTH_PROVIDER_YANDEX,
} from '../auth/auth.constants';
import {
  YandexProfile,
  YandexOAuthService,
} from '../auth/yandex-oauth.service';
import { AvatarStorageService } from './avatar-storage.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly yandex: YandexOAuthService,
    private readonly avatars: AvatarStorageService,
  ) {}

  async findOrCreateFromYandex(profile: YandexProfile) {
    const existing = await this.prisma.authIdentity.findUnique({
      where: {
        provider_providerUserId: {
          provider: AUTH_PROVIDER_YANDEX,
          providerUserId: profile.id,
        },
      },
      include: { user: true },
    });

    if (existing) {
      if (existing.user.deletedAt) {
        throw new AppError('FORBIDDEN', 'Аккаунт удалён', 403, 'deleted');
      }
      return existing.user;
    }

    const displayName =
      profile.displayName?.trim() ||
      profile.realName?.trim() ||
      profile.firstName?.trim() ||
      profile.login?.trim() ||
      'Участник';

    const avatarUrl = this.yandex.avatarUrlFromProfile(profile);

    return this.prisma.user.create({
      data: {
        displayName,
        avatarUrl,
        identities: {
          create: {
            provider: AUTH_PROVIDER_YANDEX,
            providerUserId: profile.id,
          },
        },
      },
    });
  }

  async findOrCreateDevUser(input: { displayName: string; loginKey?: string }) {
    const providerUserId = `local-dev:${input.loginKey?.trim() || 'default'}`;
    const existing = await this.prisma.authIdentity.findUnique({
      where: {
        provider_providerUserId: {
          provider: AUTH_PROVIDER_DEV,
          providerUserId,
        },
      },
      include: { user: true },
    });

    if (existing && !existing.user.deletedAt) {
      return existing.user;
    }

    if (existing?.user.deletedAt) {
      return this.prisma.user.update({
        where: { id: existing.user.id },
        data: {
          deletedAt: null,
          displayName: input.displayName,
          onboardingCompletedAt: null,
        },
      });
    }

    return this.prisma.user.create({
      data: {
        displayName: input.displayName,
        identities: {
          create: {
            provider: AUTH_PROVIDER_DEV,
            providerUserId,
          },
        },
      },
    });
  }

  async getById(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
    });
    if (!user) {
      throw new AppError('NOT_FOUND', 'User not found', 404);
    }
    return user;
  }

  async completeOnboarding(
    userId: string,
    input: { displayName: string; avatarUrl?: string | null },
  ) {
    const displayName = input.displayName.trim();
    if (displayName.length < 1 || displayName.length > 80) {
      throw new AppError('VALIDATION_ERROR', 'Invalid display name', 400);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        displayName,
        avatarUrl:
          input.avatarUrl === undefined
            ? undefined
            : input.avatarUrl?.trim() || null,
        onboardingCompletedAt: new Date(),
      },
    });
  }

  async updateProfile(
    userId: string,
    input: { displayName?: string; avatarUrl?: string | null },
  ) {
    const data: { displayName?: string; avatarUrl?: string | null } = {};

    if (input.displayName !== undefined) {
      const displayName = input.displayName.trim();
      if (displayName.length < 1 || displayName.length > 80) {
        throw new AppError('VALIDATION_ERROR', 'Invalid display name', 400);
      }
      data.displayName = displayName;
    }

    if (input.avatarUrl !== undefined) {
      data.avatarUrl = input.avatarUrl?.trim() || null;
    }

    if (data.avatarUrl !== undefined) {
      const current = await this.getById(userId);
      if (current.avatarUrl && current.avatarUrl !== data.avatarUrl) {
        await this.avatars.deleteManagedAvatar(current.avatarUrl);
      }
    }

    return this.prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  async uploadAvatar(userId: string, file: Express.Multer.File) {
    const current = await this.getById(userId);
    const saved = await this.avatars.saveUserAvatar(userId, file);
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: saved.publicUrl },
    });
    if (current.avatarUrl && current.avatarUrl !== saved.publicUrl) {
      await this.avatars.deleteManagedAvatar(current.avatarUrl);
    }
    return updated;
  }

  async clearAvatar(userId: string) {
    const current = await this.getById(userId);
    await this.avatars.deleteManagedAvatar(current.avatarUrl);
    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
    });
  }

  /**
   * Account deletion skeleton (OQ-13):
   * - revoke sessions
   * - anonymize PII
   * - soft-delete user
   * Limitation: does not yet block/transfer organized active games.
   */
  async deleteAccount(userId: string) {
    const current = await this.getById(userId);
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          displayName: 'Удалённый пользователь',
          avatarUrl: null,
          deletedAt: now,
          onboardingCompletedAt: null,
        },
      }),
    ]);
    await this.avatars.deleteManagedAvatar(current.avatarUrl);
  }

  toPublicUser(user: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
    onboardingCompletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: user.id,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      onboardingCompleted: Boolean(user.onboardingCompletedAt),
      onboardingCompletedAt: user.onboardingCompletedAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
