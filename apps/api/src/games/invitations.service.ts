import { Injectable } from '@nestjs/common';
import { GameStatus, MemberRole, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { AppConfigService } from '../config/app-config.service';
import { GameAccessService } from './game-access.service';
import {
  generateInviteCode,
  generateInviteToken,
} from './invite-code.util';
import { mapInvitePreview } from './game.mapper';

@Injectable()
export class InvitationsService {
  private readonly codeAttempts = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly access: GameAccessService,
    private readonly config: AppConfigService,
  ) {}

  async getForOrganizer(gameId: string, userId: string) {
    await this.access.requireOrganizer(gameId, userId);
    const invitation = await this.prisma.gameInvitation.findFirst({
      where: { gameId },
      orderBy: { createdAt: 'desc' },
    });
    if (!invitation) {
      throw new AppError('NOT_FOUND', 'Invitation not found', 404);
    }
    return {
      code: invitation.code,
      token: invitation.token,
      isActive: invitation.isActive,
      url: `${this.config.webOrigin}/join/${invitation.token}`,
    };
  }

  async rotate(gameId: string, userId: string) {
    const { game } = await this.access.requireOrganizer(gameId, userId);
    this.access.assertRecruiting(game);

    const next = await this.createUniqueInvitationData();

    await this.prisma.$transaction([
      this.prisma.gameInvitation.updateMany({
        where: { gameId, isActive: true },
        data: { isActive: false, deactivatedAt: new Date() },
      }),
      this.prisma.gameInvitation.create({
        data: { gameId, ...next },
      }),
    ]);

    return this.getForOrganizer(gameId, userId);
  }

  async previewByToken(token: string) {
    const invitation = await this.prisma.gameInvitation.findUnique({
      where: { token },
      include: {
        game: {
          include: {
            organizer: { select: { displayName: true } },
          },
        },
      },
    });

    if (!invitation) {
      throw new AppError('NOT_FOUND', 'Invitation not found', 404);
    }

    const memberCount = await this.prisma.gameMember.count({
      where: { gameId: invitation.gameId, leftAt: null },
    });

    return {
      token: invitation.token,
      code: invitation.code,
      ...mapInvitePreview({
        game: invitation.game,
        organizerName: invitation.game.organizer.displayName,
        memberCount,
        invitationActive: invitation.isActive,
      }),
    };
  }

  async previewByCode(code: string, clientKey: string) {
    this.assertCodeRateLimit(clientKey);
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      throw new AppError('VALIDATION_ERROR', 'Code is required', 400);
    }

    const invitation = await this.prisma.gameInvitation.findUnique({
      where: { code: normalized },
      include: {
        game: {
          include: {
            organizer: { select: { displayName: true } },
          },
        },
      },
    });

    // Generic error to reduce enumeration
    if (!invitation) {
      throw new AppError('NOT_FOUND', 'Invitation not found', 404);
    }

    const memberCount = await this.prisma.gameMember.count({
      where: { gameId: invitation.gameId, leftAt: null },
    });

    return {
      token: invitation.token,
      code: invitation.code,
      ...mapInvitePreview({
        game: invitation.game,
        organizerName: invitation.game.organizer.displayName,
        memberCount,
        invitationActive: invitation.isActive,
      }),
    };
  }

  async joinByToken(
    token: string,
    userId: string,
    displayName: string,
  ) {
    return this.joinInternal({ token }, userId, displayName);
  }

  async joinByCode(code: string, userId: string, displayName: string, clientKey: string) {
    this.assertCodeRateLimit(clientKey);
    return this.joinInternal({ code: code.trim().toUpperCase() }, userId, displayName);
  }

  private async joinInternal(
    lookup: { token?: string; code?: string },
    userId: string,
    displayName: string,
  ) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const invitation = await tx.gameInvitation.findFirst({
          where: lookup.token
            ? { token: lookup.token }
            : { code: lookup.code },
          include: { game: true },
        });

        if (!invitation) {
          throw new AppError('NOT_FOUND', 'Invitation not found', 404);
        }

        // Lock game row to avoid race with draw/status changes
        await tx.$executeRaw`SELECT id FROM games WHERE id = ${invitation.gameId}::uuid FOR UPDATE`;

        const game = await tx.game.findUniqueOrThrow({
          where: { id: invitation.gameId },
        });

        if (
          !invitation.isActive ||
          game.status !== GameStatus.RECRUITING
        ) {
          throw new AppError(
            'INVITE_INACTIVE',
            'Invitation is no longer active',
            410,
          );
        }

        const existing = await tx.gameMember.findUnique({
          where: {
            gameId_userId: { gameId: game.id, userId },
          },
        });

        if (existing && !existing.leftAt) {
          return { gameId: game.id, alreadyMember: true as const };
        }

        if (existing?.leftAt) {
          await tx.gameMember.update({
            where: { id: existing.id },
            data: {
              leftAt: null,
              displayName,
              isPlaying: true,
              role:
                existing.role === MemberRole.ORGANIZER
                  ? MemberRole.ORGANIZER
                  : MemberRole.PARTICIPANT,
            },
          });
        } else {
          await tx.gameMember.create({
            data: {
              gameId: game.id,
              userId,
              role: MemberRole.PARTICIPANT,
              isPlaying: true,
              displayName,
            },
          });
        }

        await tx.gameEvent.create({
          data: {
            gameId: game.id,
            type: 'member_joined',
            actorUserId: userId,
            payload: {},
          },
        });

        return { gameId: game.id, alreadyMember: false as const };
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        // Unique race: treat as already member
        const invitation = await this.prisma.gameInvitation.findFirst({
          where: lookup.token
            ? { token: lookup.token }
            : { code: lookup.code },
        });
        if (invitation) {
          return { gameId: invitation.gameId, alreadyMember: true as const };
        }
      }
      throw error;
    }
  }

  private assertCodeRateLimit(clientKey: string) {
    const now = Date.now();
    const windowMs = 60_000;
    const max = 20;
    const current = this.codeAttempts.get(clientKey);
    if (!current || current.resetAt < now) {
      this.codeAttempts.set(clientKey, { count: 1, resetAt: now + windowMs });
      return;
    }
    current.count += 1;
    if (current.count > max) {
      throw new AppError('RATE_LIMITED', 'Too many invite lookups', 429);
    }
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
