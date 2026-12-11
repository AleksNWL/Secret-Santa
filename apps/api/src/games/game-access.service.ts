import { Injectable } from '@nestjs/common';
import { Game, GameMember, GameStatus, MemberRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';

@Injectable()
export class GameAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async getActiveMembership(gameId: string, userId: string) {
    const membership = await this.prisma.gameMember.findUnique({
      where: { gameId_userId: { gameId, userId } },
    });

    if (!membership || membership.leftAt) {
      throw new AppError('NOT_FOUND', 'Game not found', 404);
    }

    return membership;
  }

  async getGameOrThrow(gameId: string) {
    const game = await this.prisma.game.findUnique({ where: { id: gameId } });
    if (!game) {
      throw new AppError('NOT_FOUND', 'Game not found', 404);
    }
    return game;
  }

  async requireMember(gameId: string, userId: string): Promise<{
    game: Game;
    membership: GameMember;
  }> {
    const game = await this.getGameOrThrow(gameId);
    const membership = await this.getActiveMembership(gameId, userId);
    return { game, membership };
  }

  async requireOrganizer(gameId: string, userId: string) {
    const { game, membership } = await this.requireMember(gameId, userId);
    if (
      membership.role !== MemberRole.ORGANIZER ||
      game.organizerId !== userId
    ) {
      throw new AppError('FORBIDDEN', 'Organizer access required', 403);
    }
    return { game, membership };
  }

  assertRecruiting(game: Game) {
    if (game.status !== GameStatus.RECRUITING) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Game is not in recruiting state',
        409,
      );
    }
  }
}
