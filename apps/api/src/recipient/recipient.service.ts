import { Injectable } from '@nestjs/common';
import { GameStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { GameAccessService } from '../games/game-access.service';

const REVEAL_STATUSES: GameStatus[] = [
  GameStatus.PREPARING,
  GameStatus.EXCHANGE,
  GameStatus.COMPLETED,
];

@Injectable()
export class RecipientService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: GameAccessService,
  ) {}

  /**
   * Pre-reveal: `{ revealed: false }` only — never identity fields.
   * Post-reveal: recipient profile without assignment graph.
   */
  async getRecipient(gameId: string, userId: string) {
    const { membership, game } = await this.requirePlayingGiver(gameId, userId);
    this.assertRevealableStatus(game.status);

    if (!membership.recipientViewedAt) {
      return { revealed: false as const };
    }

    const recipient = await this.loadRecipientProfile(gameId, membership.id);
    return {
      revealed: true as const,
      revealedAt: membership.recipientViewedAt,
      recipient,
    };
  }

  async reveal(gameId: string, userId: string) {
    const { membership, game } = await this.requirePlayingGiver(gameId, userId);
    this.assertRevealableStatus(game.status);

    if (membership.withdrawnAt) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Withdrawn members cannot reveal a recipient',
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

    let revealedAt = membership.recipientViewedAt;
    if (!revealedAt) {
      const updated = await this.prisma.gameMember.update({
        where: { id: membership.id },
        data: { recipientViewedAt: new Date() },
      });
      revealedAt = updated.recipientViewedAt;

      await this.prisma.gameEvent.create({
        data: {
          gameId,
          type: 'recipient_revealed',
          actorUserId: userId,
          payload: {},
        },
      });
    }

    const recipient = await this.loadRecipientProfile(
      gameId,
      membership.id,
      assignment.receiverMemberId,
    );

    return {
      revealed: true as const,
      revealedAt,
      recipient,
    };
  }

  private async requirePlayingGiver(gameId: string, userId: string) {
    const { game, membership } = await this.access.requireMember(gameId, userId);
    if (!membership.isPlaying || membership.leftAt) {
      throw new AppError(
        'FORBIDDEN',
        'Only playing members have a recipient',
        403,
      );
    }
    return { game, membership };
  }

  private assertRevealableStatus(status: GameStatus) {
    if (!REVEAL_STATUSES.includes(status)) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Recipient is available after the draw',
        409,
      );
    }
  }

  private async loadRecipientProfile(
    gameId: string,
    giverMemberId: string,
    knownReceiverId?: string,
  ) {
    let receiverMemberId = knownReceiverId;
    if (!receiverMemberId) {
      const assignment = await this.prisma.drawAssignment.findFirst({
        where: { gameId, giverMemberId, version: 1 },
      });
      if (!assignment) {
        throw new AppError(
          'GAME_STATE_INVALID',
          'Draw assignment not found',
          409,
        );
      }
      receiverMemberId = assignment.receiverMemberId;
    }

    const receiver = await this.prisma.gameMember.findFirst({
      where: { id: receiverMemberId, gameId },
      include: {
        user: { select: { avatarUrl: true } },
      },
    });

    if (!receiver) {
      throw new AppError('NOT_FOUND', 'Recipient not found', 404);
    }

    return {
      displayName: receiver.displayName,
      avatarUrl: receiver.user.avatarUrl,
      wishes: receiver.wishes,
      antiWishes: receiver.antiWishes,
      profileCompleted: Boolean(receiver.profileCompletedAt),
      withdrawn: Boolean(receiver.withdrawnAt),
    };
  }
}
