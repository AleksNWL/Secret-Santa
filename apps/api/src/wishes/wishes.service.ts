import { Injectable } from '@nestjs/common';
import { GameStatus, WishlistItem } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { GameAccessService } from '../games/game-access.service';
import { rublesToKopecks, kopecksToRubles } from '../games/money.util';

const POST_DRAW_STATUSES: GameStatus[] = [
  GameStatus.PREPARING,
  GameStatus.EXCHANGE,
  GameStatus.COMPLETED,
];

@Injectable()
export class WishesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: GameAccessService,
  ) {}

  async getMyWishes(gameId: string, userId: string) {
    const { membership, game } = await this.requirePlayingMember(gameId, userId);
    const items = await this.prisma.wishlistItem.findMany({
      where: { memberId: membership.id },
      orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
    });

    return this.mapWishesPayload(membership, items, {
      editable: game.status !== GameStatus.CANCELLED,
      notifySantaOnEdit: POST_DRAW_STATUSES.includes(game.status),
    });
  }

  async upsertMyWishes(
    gameId: string,
    userId: string,
    input: {
      displayName: string;
      wishes?: string | null;
      antiWishes?: string | null;
    },
  ) {
    const { membership, game } = await this.requirePlayingMember(gameId, userId);
    if (game.status === GameStatus.CANCELLED) {
      throw new AppError('GAME_STATE_INVALID', 'Game is cancelled', 409);
    }

    const updated = await this.prisma.gameMember.update({
      where: { id: membership.id },
      data: {
        displayName: input.displayName.trim(),
        ...(input.wishes !== undefined
          ? { wishes: emptyToNull(input.wishes) }
          : {}),
        ...(input.antiWishes !== undefined
          ? { antiWishes: emptyToNull(input.antiWishes) }
          : {}),
        profileCompletedAt: membership.profileCompletedAt ?? new Date(),
      },
    });

    await this.prisma.gameEvent.create({
      data: {
        gameId,
        type: 'wishes_updated',
        actorUserId: userId,
        payload: { memberId: membership.id },
      },
    });

    if (POST_DRAW_STATUSES.includes(game.status)) {
      await this.notifySantaAboutWishesChange(gameId, membership.id);
    }

    const items = await this.prisma.wishlistItem.findMany({
      where: { memberId: membership.id },
      orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
    });

    return this.mapWishesPayload(updated, items, {
      editable: true,
      notifySantaOnEdit: POST_DRAW_STATUSES.includes(game.status),
    });
  }

  async addWishlistItem(
    gameId: string,
    userId: string,
    input: {
      title: string;
      url?: string | null;
      approximatePrice?: number | null;
      comment?: string | null;
      priority?: number;
    },
  ) {
    const { membership, game } = await this.requirePlayingMember(gameId, userId);
    this.assertEditable(game.status);

    const item = await this.prisma.wishlistItem.create({
      data: {
        memberId: membership.id,
        title: input.title.trim(),
        url: emptyToNull(input.url ?? null),
        approximatePrice:
          input.approximatePrice === undefined || input.approximatePrice === null
            ? null
            : rublesToKopecks(input.approximatePrice),
        comment: emptyToNull(input.comment ?? null),
        priority: input.priority ?? 0,
      },
    });

    await this.touchProfileAndMaybeNotify(gameId, userId, membership.id, game.status);
    return this.mapWishlistItem(item);
  }

  async updateWishlistItem(
    gameId: string,
    userId: string,
    itemId: string,
    input: {
      title?: string;
      url?: string | null;
      approximatePrice?: number | null;
      comment?: string | null;
      priority?: number;
    },
  ) {
    const { membership, game } = await this.requirePlayingMember(gameId, userId);
    this.assertEditable(game.status);

    const existing = await this.prisma.wishlistItem.findFirst({
      where: { id: itemId, memberId: membership.id },
    });
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Wishlist item not found', 404);
    }

    const item = await this.prisma.wishlistItem.update({
      where: { id: existing.id },
      data: {
        title: input.title?.trim(),
        url: input.url === undefined ? undefined : emptyToNull(input.url),
        approximatePrice:
          input.approximatePrice === undefined
            ? undefined
            : input.approximatePrice === null
              ? null
              : rublesToKopecks(input.approximatePrice),
        comment:
          input.comment === undefined ? undefined : emptyToNull(input.comment),
        priority: input.priority,
      },
    });

    await this.touchProfileAndMaybeNotify(gameId, userId, membership.id, game.status);
    return this.mapWishlistItem(item);
  }

  async deleteWishlistItem(gameId: string, userId: string, itemId: string) {
    const { membership, game } = await this.requirePlayingMember(gameId, userId);
    this.assertEditable(game.status);

    const existing = await this.prisma.wishlistItem.findFirst({
      where: { id: itemId, memberId: membership.id },
    });
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Wishlist item not found', 404);
    }

    await this.prisma.wishlistItem.delete({ where: { id: existing.id } });
    await this.touchProfileAndMaybeNotify(gameId, userId, membership.id, game.status);
    return { ok: true };
  }

  /**
   * Gated recipient wishes. Requires reveal + assignment (Phase 5/6).
   * Until draw/reveal exist, returns typed 409 errors.
   */
  async getRecipientWishes(gameId: string, userId: string) {
    const { membership, game } = await this.requirePlayingMember(gameId, userId);

    if (!POST_DRAW_STATUSES.includes(game.status)) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Recipient wishes are available after the draw',
        409,
      );
    }

    if (!membership.recipientViewedAt) {
      throw new AppError(
        'RECIPIENT_NOT_REVEALED',
        'Reveal your recipient first',
        409,
      );
    }

    const assignment = await this.prisma.drawAssignment.findFirst({
      where: {
        gameId,
        giverMemberId: membership.id,
        version: 1,
      },
    });

    if (!assignment) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Draw assignment not found',
        409,
      );
    }

    const receiver = await this.prisma.gameMember.findFirst({
      where: { id: assignment.receiverMemberId, leftAt: null },
      include: {
        user: { select: { avatarUrl: true } },
        wishlistItems: {
          orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
        },
      },
    });

    if (!receiver) {
      throw new AppError('NOT_FOUND', 'Recipient not found', 404);
    }

    return {
      recipient: {
        displayName: receiver.displayName,
        avatarUrl: receiver.user.avatarUrl,
      },
      wishes: receiver.wishes,
      antiWishes: receiver.antiWishes,
      wishlist: receiver.wishlistItems.map((item) => this.mapWishlistItem(item)),
    };
  }

  private async requirePlayingMember(gameId: string, userId: string) {
    const { game, membership } = await this.access.requireMember(gameId, userId);
    if (!membership.isPlaying) {
      throw new AppError(
        'FORBIDDEN',
        'Only playing members have wishes',
        403,
      );
    }
    return { game, membership };
  }

  private assertEditable(status: GameStatus) {
    if (status === GameStatus.CANCELLED) {
      throw new AppError('GAME_STATE_INVALID', 'Game is cancelled', 409);
    }
  }

  private async touchProfileAndMaybeNotify(
    gameId: string,
    userId: string,
    memberId: string,
    status: GameStatus,
  ) {
    await this.prisma.gameMember.update({
      where: { id: memberId },
      data: {
        profileCompletedAt: new Date(),
      },
    });

    await this.prisma.gameEvent.create({
      data: {
        gameId,
        type: 'wishlist_updated',
        actorUserId: userId,
        payload: { memberId },
      },
    });

    if (POST_DRAW_STATUSES.includes(status)) {
      await this.notifySantaAboutWishesChange(gameId, memberId);
    }
  }

  private async notifySantaAboutWishesChange(
    gameId: string,
    receiverMemberId: string,
  ) {
    const assignment = await this.prisma.drawAssignment.findFirst({
      where: {
        gameId,
        receiverMemberId,
        version: 1,
      },
      include: {
        giver: true,
      },
    });

    if (!assignment || assignment.giver.leftAt) {
      return;
    }

    const dedupeKey = `WISHES_UPDATED:${gameId}:${receiverMemberId}:${Date.now()}`;
    // Use minute-bucket dedupe to avoid spam bursts while still delivering updates
    const bucket = Math.floor(Date.now() / 60_000);
    const stableKey = `WISHES_UPDATED:${gameId}:${receiverMemberId}:${bucket}`;

    await this.prisma.notification.upsert({
      where: {
        userId_dedupeKey: {
          userId: assignment.giver.userId,
          dedupeKey: stableKey,
        },
      },
      create: {
        userId: assignment.giver.userId,
        gameId,
        type: 'WISHES_UPDATED',
        dedupeKey: stableKey,
        payload: {
          gameId,
          receiverMemberId,
        },
      },
      update: {
        readAt: null,
        payload: {
          gameId,
          receiverMemberId,
        },
      },
    });

    void dedupeKey;
  }

  private mapWishesPayload(
    membership: {
      id: string;
      displayName: string;
      wishes: string | null;
      antiWishes: string | null;
      profileCompletedAt: Date | null;
    },
    items: WishlistItem[],
    meta: { editable: boolean; notifySantaOnEdit: boolean },
  ) {
    return {
      memberId: membership.id,
      displayName: membership.displayName,
      wishes: membership.wishes,
      antiWishes: membership.antiWishes,
      profileCompleted: Boolean(membership.profileCompletedAt),
      profileCompletedAt: membership.profileCompletedAt,
      wishlist: items.map((item) => this.mapWishlistItem(item)),
      meta,
    };
  }

  private mapWishlistItem(item: WishlistItem) {
    return {
      id: item.id,
      title: item.title,
      url: item.url,
      approximatePrice: kopecksToRubles(item.approximatePrice),
      comment: item.comment,
      priority: item.priority,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}

function emptyToNull(value: string | null) {
  if (value === null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}
