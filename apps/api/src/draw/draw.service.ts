import { Injectable, Logger } from '@nestjs/common';
import { GameStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppError } from '../common/errors/app-error';
import { GameAccessService } from '../games/game-access.service';
import {
  assertValidAssignmentPairs,
  createDerangement,
  DerangementError,
} from './derangement';

@Injectable()
export class DrawService {
  private readonly logger = new Logger(DrawService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly access: GameAccessService,
  ) {}

  async startManual(gameId: string, actorUserId: string) {
    await this.access.requireOrganizer(gameId, actorUserId);
    return this.startDraw(gameId, { actorUserId, source: 'manual' });
  }

  async startScheduled(gameId: string) {
    return this.startDraw(gameId, { source: 'scheduler' });
  }

  async getStatus(gameId: string, userId: string) {
    const { game } = await this.access.requireOrganizer(gameId, userId);
    const assignmentCount = await this.prisma.drawAssignment.count({
      where: { gameId, version: 1 },
    });

    const lastFail = await this.prisma.notification.findFirst({
      where: {
        gameId,
        type: 'DRAW_FAILED_NOT_ENOUGH_MEMBERS',
        userId: game.organizerId,
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      status: game.status,
      drawAt: game.drawAt,
      drawStartedAt: game.drawStartedAt,
      drawCompletedAt: game.drawCompletedAt,
      hasAssignments: assignmentCount > 0,
      assignmentCount,
      // Never include pairs
      lastFailure:
        lastFail && !assignmentCount
          ? {
              type: lastFail.type,
              createdAt: lastFail.createdAt,
            }
          : null,
    };
  }

  private async startDraw(
    gameId: string,
    meta: { actorUserId?: string; source: 'manual' | 'scheduler' },
  ) {
    type TxResult =
      | { ok: true; playingCount: number; userIds: string[] }
      | { ok: false; reason: 'NOT_ENOUGH'; playingCount: number; organizerId: string; drawAt: Date };

    let result: TxResult;

    try {
      result = await this.prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT id FROM games WHERE id = CAST(${gameId} AS uuid) FOR UPDATE`;

        const game = await tx.game.findUniqueOrThrow({ where: { id: gameId } });

        const existing = await tx.drawAssignment.count({
          where: { gameId, version: 1 },
        });
        if (existing > 0 || game.status === GameStatus.PREPARING) {
          throw new AppError('DRAW_ALREADY_DONE', 'Draw already completed', 409);
        }

        // Allow RECRUITING and stuck DRAWING (no assignments) — OQ-04
        if (
          game.status !== GameStatus.RECRUITING &&
          game.status !== GameStatus.DRAWING
        ) {
          throw new AppError(
            'GAME_STATE_INVALID',
            'Game cannot be drawn in current state',
            409,
          );
        }

        const members = await tx.gameMember.findMany({
          where: {
            gameId,
            leftAt: null,
            isPlaying: true,
            withdrawnAt: null,
          },
          orderBy: { createdAt: 'asc' },
        });

        if (members.length < 3) {
          return {
            ok: false as const,
            reason: 'NOT_ENOUGH' as const,
            playingCount: members.length,
            organizerId: game.organizerId,
            drawAt: game.drawAt,
          };
        }

        await tx.game.update({
          where: { id: gameId },
          data: {
            status: GameStatus.DRAWING,
            drawStartedAt: new Date(),
          },
        });

        const memberIds = members.map((m) => m.id);
        let pairs;
        try {
          pairs = createDerangement(memberIds);
          assertValidAssignmentPairs(memberIds, pairs);
        } catch (error) {
          await tx.game.update({
            where: { id: gameId },
            data: { status: GameStatus.RECRUITING, drawStartedAt: null },
          });
          if (error instanceof DerangementError) {
            throw new AppError('INTERNAL_ERROR', error.message, 500);
          }
          throw error;
        }

        for (const pair of pairs) {
          const assignment = await tx.drawAssignment.create({
            data: {
              gameId,
              giverMemberId: pair.giverId,
              receiverMemberId: pair.receiverId,
              version: 1,
            },
          });
          await tx.conversation.create({
            data: {
              gameId,
              assignmentId: assignment.id,
            },
          });
        }

        await tx.gameInvitation.updateMany({
          where: { gameId, isActive: true },
          data: { isActive: false, deactivatedAt: new Date() },
        });

        await tx.game.update({
          where: { id: gameId },
          data: {
            status: GameStatus.PREPARING,
            drawCompletedAt: new Date(),
          },
        });

        await tx.gameEvent.create({
          data: {
            gameId,
            type: 'draw_completed',
            actorUserId: meta.actorUserId ?? null,
            payload: {
              source: meta.source,
              playingCount: members.length,
            },
          },
        });

        return {
          ok: true as const,
          playingCount: members.length,
          userIds: members.map((m) => m.userId),
        };
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      this.logger.error('Draw transaction failed', error as Error);
      throw error;
    }

    if (!result.ok) {
      await this.notifyNotEnoughMembers(
        gameId,
        result.organizerId,
        result.drawAt,
        result.playingCount,
        meta.source,
      );
      throw new AppError(
        'DRAW_NOT_ENOUGH_MEMBERS',
        'At least 3 playing members are required',
        409,
        { playingCount: result.playingCount },
      );
    }

    await this.notifyDrawCompleted(gameId, result.userIds);

    return {
      status: GameStatus.PREPARING,
      playingCount: result.playingCount,
      // Never return assignment pairs
    };
  }

  private async notifyNotEnoughMembers(
    gameId: string,
    organizerId: string,
    drawAt: Date,
    playingCount: number,
    source: string,
  ) {
    const dedupeKey = `DRAW_FAILED_NOT_ENOUGH_MEMBERS:${gameId}:${drawAt.toISOString()}`;
    const existing = await this.prisma.notification.findUnique({
      where: {
        userId_dedupeKey: { userId: organizerId, dedupeKey },
      },
    });
    if (existing) {
      return;
    }

    await this.prisma.notification.create({
      data: {
        userId: organizerId,
        gameId,
        type: 'DRAW_FAILED_NOT_ENOUGH_MEMBERS',
        dedupeKey,
        payload: { playingCount, source },
      },
    });

    await this.prisma.gameEvent.create({
      data: {
        gameId,
        type: 'draw_failed_not_enough_members',
        payload: { playingCount, source },
      },
    });
  }

  private async notifyDrawCompleted(gameId: string, userIds: string[]) {
    const uniqueUserIds = [...new Set(userIds)];
    await Promise.all(
      uniqueUserIds.map((userId) =>
        this.prisma.notification.upsert({
          where: {
            userId_dedupeKey: {
              userId,
              dedupeKey: `DRAW_COMPLETED:${gameId}`,
            },
          },
          create: {
            userId,
            gameId,
            type: 'DRAW_COMPLETED',
            dedupeKey: `DRAW_COMPLETED:${gameId}`,
            payload: { gameId },
          },
          update: {
            readAt: null,
          },
        }),
      ),
    );
  }

  /** Used by scheduler: games due for automatic draw. */
  async findDueGameIds(now = new Date()) {
    const games = await this.prisma.game.findMany({
      where: {
        status: GameStatus.RECRUITING,
        drawAt: { lte: now },
      },
      select: { id: true },
      take: 50,
    });
    return games.map((g) => g.id);
  }
}
