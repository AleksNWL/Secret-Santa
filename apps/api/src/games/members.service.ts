import { Injectable } from '@nestjs/common';
import { GameStatus, MemberRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { GameAccessService } from './game-access.service';
import { mapMemberPublic } from './game.mapper';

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

    if (game.status !== GameStatus.RECRUITING) {
      throw new AppError(
        'GAME_STATE_INVALID',
        'Leaving after draw is not available yet without withdraw flow',
        409,
      );
    }

    if (membership.role === MemberRole.ORGANIZER || game.organizerId === userId) {
      throw new AppError(
        'FORBIDDEN',
        'Organizer cannot leave; cancel the game instead',
        403,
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

    return { ok: true };
  }
}
