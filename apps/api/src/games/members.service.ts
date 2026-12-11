import { Injectable } from '@nestjs/common';
import { GameStatus, MemberRole, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { GameAccessService } from './game-access.service';
import { mapMemberPublic } from './game.mapper';
import type { UpdateGiftInput } from './gift.schemas';

const GIFT_STATUSES: GameStatus[] = [
  GameStatus.PREPARING,
  GameStatus.EXCHANGE,
];

const POST_DRAW_STATUSES: GameStatus[] = [
  GameStatus.PREPARING,
  GameStatus.EXCHANGE,
  GameStatus.COMPLETED,
];

@Injectable()
export class MembersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: GameAccessService,
  ) {}

  async list(gameId: string, userId: string) {
    await this.access.requireMember(gameId, userId);

    const members = await this.prisma.gameMember.findMany({
      where: { gameId, leftAt: null },
      include: {
        user: { select: { id: true, displayName: true, avatarUrl: true } },
      },
      orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
    });

    return {
      items: members.map(mapMemberPublic),
      count: members.length,
    };
  }

  async removeMember(gameId: string, actorUserId: string, memberId: string) {
    const { game } = await this.access.requireOrganizer(gameId, actorUserId);
    this.access.assertRecruiting(game);

    const target = await this.prisma.gameMember.findFirst({
      where: { id: memberId, gameId, leftAt: null },
    });
    if (!target) {
      throw new AppError('NOT_FOUND', 'Member not found', 404);
    }
    if (target.role === MemberRole.ORGANIZER || target.userId === game.organizerId) {
      throw new AppError('FORBIDDEN', 'Cannot remove the organizer', 403);
    }

    await this.prisma.$transaction([
      this.prisma.gameMember.update({
        where: { id: target.id },
        data: { leftAt: new Date() },
      }),
      this.prisma.gameEvent.create({
        data: {
          gameId,
          type: 'member_removed',
          actorUserId,
          payload: { memberId: target.id },
        },
      }),
    ]);

    return { ok: true };
  }

  async leave(gameId: string, userId: string) {
    const { game, membership } = await this.access.requireMember(gameId, userId);

    if (membership.role === MemberRole.ORGANIZER || game.organizerId === userId) {
      throw new AppError(
        'FORBIDDEN',
        'Organizer cannot leave; cancel the game instead',
        403,
      );
    }

    // OQ-06A: after draw → withdrawn flag, no reassignment
    if (POST_DRAW_STATUSES.includes(game.status)) {
      if (membership.withdrawnAt) {
        return { ok: true, withdrawn: true };
      }

      await this.prisma.$transaction([
        this.prisma.gameMember.update({
          where: { id: membership.id },
          data: { withdrawnAt: new Date() },
        }),
        this.prisma.gameEvent.create({
          data: {
            gameId,
            type: 'member_withdrawn',
            actorUserId: userId,
            payload: {},
          },
        }),
      ]);

      return { ok: true, withdrawn: true };
    }

    if (game.status !== GameStatus.RECRUITING) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Cannot leave in current game state',
        409,
      );
    }

    await this.prisma.$transaction([
      this.prisma.gameMember.update({
        where: { id: membership.id },
        data: { leftAt: new Date() },
      }),
      this.prisma.gameEvent.create({
        data: {
          gameId,
          type: 'member_left',
          actorUserId: userId,
          payload: {},
        },
      }),
    ]);

    return { ok: true, withdrawn: false };
  }

  /**
   * Independent gift timestamps (BR-GIFT-01).
   * OQ-07A: can clear selected/ready before given; given/received are sticky for member.
   */
  async updateGift(gameId: string, userId: string, input: UpdateGiftInput) {
    const { game, membership } = await this.access.requireMember(gameId, userId);

    if (!membership.isPlaying) {
      throw new AppError('FORBIDDEN', 'Only playing members track gifts', 403);
    }
    if (membership.withdrawnAt) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Withdrawn members cannot update gift progress',
        409,
      );
    }
    if (!GIFT_STATUSES.includes(game.status)) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Gift progress is available during preparation/exchange',
        409,
      );
    }

    const data: Prisma.GameMemberUpdateInput = {};
    const now = new Date();

    if (input.giftSelected !== undefined) {
      if (input.giftSelected) {
        data.giftSelectedAt = membership.giftSelectedAt ?? now;
      } else if (membership.giftGivenAt) {
        throw new AppError(
          'GAME_STATE_INVALID',
          'Cannot clear giftSelected after giftGiven',
          409,
        );
      } else {
        data.giftSelectedAt = null;
        data.giftReadyAt = null;
      }
    }

    if (input.giftReady !== undefined) {
      if (input.giftReady) {
        data.giftReadyAt = membership.giftReadyAt ?? now;
        // Ready implies selected (unless same request cleared selected)
        if (data.giftSelectedAt !== null) {
          data.giftSelectedAt =
            (data.giftSelectedAt as Date | undefined) ??
            membership.giftSelectedAt ??
            now;
        }
      } else if (membership.giftGivenAt) {
        throw new AppError(
          'GAME_STATE_INVALID',
          'Cannot clear giftReady after giftGiven',
          409,
        );
      } else {
        data.giftReadyAt = null;
      }
    }

    if (input.giftGiven !== undefined) {
      if (input.giftGiven) {
        data.giftGivenAt = membership.giftGivenAt ?? now;
        data.giftSelectedAt =
          (data.giftSelectedAt as Date | null | undefined) ??
          membership.giftSelectedAt ??
          now;
        data.giftReadyAt =
          (data.giftReadyAt as Date | null | undefined) ??
          membership.giftReadyAt ??
          now;
      } else {
        throw new AppError(
          'FORBIDDEN',
          'giftGiven cannot be cleared by member (OQ-07A)',
          403,
        );
      }
    }

    if (input.giftReceived !== undefined) {
      if (input.giftReceived) {
        data.giftReceivedAt = membership.giftReceivedAt ?? now;
      } else {
        throw new AppError(
          'FORBIDDEN',
          'giftReceived cannot be cleared by member (OQ-07A)',
          403,
        );
      }
    }

    const updated = await this.prisma.gameMember.update({
      where: { id: membership.id },
      data,
    });

    await this.prisma.gameEvent.create({
      data: {
        gameId,
        type: 'gift_progress_updated',
        actorUserId: userId,
        payload: {
          giftSelected: Boolean(updated.giftSelectedAt),
          giftReady: Boolean(updated.giftReadyAt),
          giftGiven: Boolean(updated.giftGivenAt),
          giftReceived: Boolean(updated.giftReceivedAt),
        },
      },
    });

    return {
      giftSelectedAt: updated.giftSelectedAt,
      giftReadyAt: updated.giftReadyAt,
      giftGivenAt: updated.giftGivenAt,
      giftReceivedAt: updated.giftReceivedAt,
    };
  }
}
