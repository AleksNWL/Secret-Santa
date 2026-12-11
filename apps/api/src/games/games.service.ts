import { Injectable } from '@nestjs/common';
import {
  BudgetType,
  GameStatus,
  MemberRole,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { AppConfigService } from '../config/app-config.service';
import { assertGameDateOrder } from './game-dates.util';
import { GameAccessService } from './game-access.service';
import {
  generateInviteCode,
  generateInviteToken,
} from './invite-code.util';
import { mapGameHub, mapGameListItem } from './game.mapper';
import { rublesToKopecks } from './money.util';

export type CreateGameInput = {
  title: string;
  description?: string | null;
  timezone?: string;
  drawAt: string;
  giftDeadlineAt: string;
  exchangeAt: string;
  budgetType: 'FIXED' | 'RANGE';
  /** For FIXED: required. For RANGE: min. Values in rubles. */
  budgetMin?: number;
  budgetMax?: number;
  rulesText?: string | null;
  /** OQ-01A: default true */
  organizerPlays?: boolean;
};

export type UpdateGameInput = Partial<{
  title: string;
  description: string | null;
  timezone: string;
  drawAt: string;
  giftDeadlineAt: string;
  exchangeAt: string;
  budgetType: 'FIXED' | 'RANGE';
  budgetMin: number;
  budgetMax: number;
  rulesText: string | null;
}>;

@Injectable()
export class GamesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: GameAccessService,
    private readonly config: AppConfigService,
  ) {}

  async create(userId: string, displayName: string, input: CreateGameInput) {
    const drawAt = new Date(input.drawAt);
    const giftDeadlineAt = new Date(input.giftDeadlineAt);
    const exchangeAt = new Date(input.exchangeAt);
    this.assertValidDates(drawAt, giftDeadlineAt, exchangeAt);
    const budget = this.resolveBudget(input);

    const organizerPlays = input.organizerPlays ?? true;
    const title = input.title.trim();
    if (title.length < 1 || title.length > 120) {
      throw new AppError('VALIDATION_ERROR', 'Invalid title', 400);
    }

    const invitation = await this.createUniqueInvitationData();

    const game = await this.prisma.$transaction(async (tx) => {
      const created = await tx.game.create({
        data: {
          organizerId: userId,
          title,
          description: input.description?.trim() || null,
          timezone: input.timezone?.trim() || 'Europe/Moscow',
          drawAt,
          giftDeadlineAt,
          exchangeAt,
          budgetType: budget.type,
          budgetMin: budget.min,
          budgetMax: budget.max,
          currency: 'RUB',
          rulesText: input.rulesText?.trim() || null,
          members: {
            create: {
              userId,
              role: MemberRole.ORGANIZER,
              isPlaying: organizerPlays,
              displayName,
            },
          },
          invitations: {
            create: invitation,
          },
          events: {
            create: {
              type: 'game_created',
              actorUserId: userId,
              payload: { organizerPlays },
            },
          },
        },
        include: {
          invitations: true,
          members: true,
        },
      });
      return created;
    });

    const membership = game.members[0];
    return {
      ...mapGameHub({
        game,
        membership,
        memberCount: 1,
        playingCount: organizerPlays ? 1 : 0,
        wishesFilledCount: 0,
        invitation: game.invitations[0] ?? null,
        isOrganizer: true,
      }),
      inviteUrl: this.buildInviteUrl(game.invitations[0].token),
    };
  }

  async listForUser(userId: string, filter: 'active' | 'archived' = 'active') {
    const archivedStatuses: GameStatus[] = [
      GameStatus.COMPLETED,
      GameStatus.CANCELLED,
    ];

    const memberships = await this.prisma.gameMember.findMany({
      where: {
        userId,
        leftAt: null,
        game: {
          status:
            filter === 'archived'
              ? { in: archivedStatuses }
              : { notIn: archivedStatuses },
        },
      },
      include: {
        game: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const gameIds = memberships.map((m) => m.gameId);
    const counts = await this.prisma.gameMember.groupBy({
      by: ['gameId'],
      where: { gameId: { in: gameIds }, leftAt: null },
      _count: { _all: true },
    });
    const countMap = new Map(counts.map((c) => [c.gameId, c._count._all]));

    return memberships.map((m) =>
      mapGameListItem(m.game, m, countMap.get(m.gameId) ?? 0),
    );
  }

  async getHub(gameId: string, userId: string) {
    const { game, membership } = await this.access.requireMember(gameId, userId);

    const [memberCount, playingCount, wishesFilledCount, invitation] =
      await Promise.all([
        this.prisma.gameMember.count({
          where: { gameId, leftAt: null },
        }),
        this.prisma.gameMember.count({
          where: { gameId, leftAt: null, isPlaying: true },
        }),
        this.prisma.gameMember.count({
          where: {
            gameId,
            leftAt: null,
            isPlaying: true,
            profileCompletedAt: { not: null },
          },
        }),
        this.prisma.gameInvitation.findFirst({
          where: { gameId },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    const isOrganizer =
      membership.role === MemberRole.ORGANIZER && game.organizerId === userId;

    return mapGameHub({
      game,
      membership,
      memberCount,
      playingCount,
      wishesFilledCount,
      invitation,
      isOrganizer,
    });
  }

  async updateSettings(gameId: string, userId: string, input: UpdateGameInput) {
    const { game } = await this.access.requireOrganizer(gameId, userId);
    this.access.assertRecruiting(game);

    const drawAt = input.drawAt ? new Date(input.drawAt) : game.drawAt;
    const giftDeadlineAt = input.giftDeadlineAt
      ? new Date(input.giftDeadlineAt)
      : game.giftDeadlineAt;
    const exchangeAt = input.exchangeAt
      ? new Date(input.exchangeAt)
      : game.exchangeAt;
    this.assertValidDates(drawAt, giftDeadlineAt, exchangeAt);

    let budgetType = game.budgetType;
    let budgetMin = game.budgetMin;
    let budgetMax = game.budgetMax;

    if (
      input.budgetType !== undefined ||
      input.budgetMin !== undefined ||
      input.budgetMax !== undefined
    ) {
      const resolved = this.resolveBudget({
        budgetType: input.budgetType ?? game.budgetType,
        budgetMin:
          input.budgetMin ??
          (game.budgetMin !== null ? game.budgetMin / 100 : undefined),
        budgetMax:
          input.budgetMax ??
          (game.budgetMax !== null ? game.budgetMax / 100 : undefined),
      });
      budgetType = resolved.type;
      budgetMin = resolved.min;
      budgetMax = resolved.max;
    }

    const data: Prisma.GameUpdateInput = {
      drawAt,
      giftDeadlineAt,
      exchangeAt,
      budgetType,
      budgetMin,
      budgetMax,
    };

    if (input.title !== undefined) {
      const title = input.title.trim();
      if (title.length < 1 || title.length > 120) {
        throw new AppError('VALIDATION_ERROR', 'Invalid title', 400);
      }
      data.title = title;
    }
    if (input.description !== undefined) {
      data.description = input.description?.trim() || null;
    }
    if (input.timezone !== undefined) {
      data.timezone = input.timezone.trim() || 'Europe/Moscow';
    }
    if (input.rulesText !== undefined) {
      data.rulesText = input.rulesText?.trim() || null;
    }

    await this.prisma.game.update({ where: { id: gameId }, data });
    return this.getHub(gameId, userId);
  }

  /** Org progress aggregates — never assignment pairs (BR-ORG-01). */
  async getManageOverview(gameId: string, userId: string) {
    await this.access.requireOrganizer(gameId, userId);

    const members = await this.prisma.gameMember.findMany({
      where: { gameId, leftAt: null },
      orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        displayName: true,
        role: true,
        isPlaying: true,
        profileCompletedAt: true,
        recipientViewedAt: true,
        giftSelectedAt: true,
        giftReadyAt: true,
        giftGivenAt: true,
        giftReceivedAt: true,
        withdrawnAt: true,
      },
    });

    const playing = members.filter((m) => m.isPlaying);
    const aggregate = {
      members: members.length,
      playing: playing.length,
      wishesFilled: playing.filter((m) => m.profileCompletedAt).length,
      revealed: playing.filter((m) => m.recipientViewedAt).length,
      giftSelected: playing.filter((m) => m.giftSelectedAt).length,
      giftReady: playing.filter((m) => m.giftReadyAt).length,
      giftGiven: playing.filter((m) => m.giftGivenAt).length,
      giftReceived: playing.filter((m) => m.giftReceivedAt).length,
      withdrawn: playing.filter((m) => m.withdrawnAt).length,
    };

    return {
      aggregate,
      members: members.map((m) => ({
        id: m.id,
        displayName: m.displayName,
        role: m.role,
        isPlaying: m.isPlaying,
        profileCompleted: Boolean(m.profileCompletedAt),
        hasRevealedRecipient: Boolean(m.recipientViewedAt),
        giftSelected: Boolean(m.giftSelectedAt),
        giftReady: Boolean(m.giftReadyAt),
        giftGiven: Boolean(m.giftGivenAt),
        giftReceived: Boolean(m.giftReceivedAt),
        withdrawn: Boolean(m.withdrawnAt),
      })),
    };
  }

  /** OQ-09A: cancel in RECRUITING or PREPARING. */
  async cancel(gameId: string, userId: string) {
    const { game } = await this.access.requireOrganizer(gameId, userId);
    if (
      game.status !== GameStatus.RECRUITING &&
      game.status !== GameStatus.PREPARING
    ) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Cancel is allowed only in RECRUITING or PREPARING',
        409,
      );
    }

    const members = await this.prisma.gameMember.findMany({
      where: { gameId, leftAt: null, isPlaying: true },
      select: { userId: true },
    });

    await this.prisma.$transaction([
      this.prisma.game.update({
        where: { id: gameId },
        data: {
          status: GameStatus.CANCELLED,
          cancelledAt: new Date(),
        },
      }),
      this.prisma.gameInvitation.updateMany({
        where: { gameId, isActive: true },
        data: { isActive: false, deactivatedAt: new Date() },
      }),
      this.prisma.gameEvent.create({
        data: {
          gameId,
          type: 'game_cancelled',
          actorUserId: userId,
          payload: { fromStatus: game.status },
        },
      }),
    ]);

    const dedupeKey = `GAME_CANCELLED:${gameId}`;
    await Promise.all(
      [...new Set(members.map((m) => m.userId))].map((uid) =>
        this.prisma.notification.upsert({
          where: { userId_dedupeKey: { userId: uid, dedupeKey } },
          create: {
            userId: uid,
            gameId,
            type: 'GAME_CANCELLED',
            dedupeKey,
            payload: { gameId },
          },
          update: { readAt: null, payload: { gameId } },
        }),
      ),
    );

    return this.getHub(gameId, userId);
  }

  buildInviteUrl(token: string) {
    return `${this.config.webOrigin}/join/${token}`;
  }

  private assertValidDates(
    drawAt: Date,
    giftDeadlineAt: Date,
    exchangeAt: Date,
  ) {
    if (
      Number.isNaN(drawAt.getTime()) ||
      Number.isNaN(giftDeadlineAt.getTime()) ||
      Number.isNaN(exchangeAt.getTime())
    ) {
      throw new AppError('VALIDATION_ERROR', 'Invalid date values', 400);
    }
    assertGameDateOrder({ drawAt, giftDeadlineAt, exchangeAt });
  }

  private resolveBudget(input: {
    budgetType: 'FIXED' | 'RANGE' | BudgetType;
    budgetMin?: number;
    budgetMax?: number;
  }) {
    if (input.budgetType === 'FIXED') {
      if (input.budgetMin === undefined || input.budgetMin < 0) {
        throw new AppError(
          'VALIDATION_ERROR',
          'FIXED budget requires budgetMin (rubles)',
          400,
        );
      }
      const amount = rublesToKopecks(input.budgetMin);
      return { type: BudgetType.FIXED, min: amount, max: amount };
    }

    if (
      input.budgetMin === undefined ||
      input.budgetMax === undefined ||
      input.budgetMin < 0 ||
      input.budgetMax < 0 ||
      input.budgetMin > input.budgetMax
    ) {
      throw new AppError(
        'VALIDATION_ERROR',
        'RANGE budget requires budgetMin <= budgetMax',
        400,
      );
    }

    return {
      type: BudgetType.RANGE,
      min: rublesToKopecks(input.budgetMin),
      max: rublesToKopecks(input.budgetMax),
    };
  }

  private async createUniqueInvitationData() {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const code = generateInviteCode();
      const token = generateInviteToken();
      const clash = await this.prisma.gameInvitation.findFirst({
        where: { OR: [{ code }, { token }] },
        select: { id: true },
      });
      if (!clash) {
        return { code, token, isActive: true };
      }
    }
    throw new AppError('INTERNAL_ERROR', 'Failed to generate invite codes', 500);
  }
}
