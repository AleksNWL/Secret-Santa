import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AppError } from '../common/errors/app-error';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import { joinByCodeSchema } from './games.schemas';
import { InvitationsService } from './invitations.service';

@Controller()
export class InvitationsController {
  constructor(private readonly invitations: InvitationsService) {}

  @Get('games/:id/invitation')
  @UseGuards(SessionGuard, OnboardedGuard)
  getInvitation(
    @CurrentUser() user: SessionUser,
    @Param('id') gameId: string,
  ) {
    return this.invitations.getForOrganizer(gameId, user.id);
  }

  @Post('games/:id/invitation/rotate')
  @UseGuards(SessionGuard, OnboardedGuard)
  rotate(
    @CurrentUser() user: SessionUser,
    @Param('id') gameId: string,
  ) {
    return this.invitations.rotate(gameId, user.id);
  }

  @Get('invitations/:token')
  previewByToken(@Param('token') token: string) {
    return this.invitations.previewByToken(token);
  }

  @Post('invitations/preview-by-code')
  previewByCode(@Body() body: unknown, @Req() req: Request) {
    const parsed = joinByCodeSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', 'Invalid code', 400);
    }
    return this.invitations.previewByCode(
      parsed.data.code,
      req.ip ?? 'unknown',
    );
  }

  @Post('invitations/:token/join')
  @UseGuards(SessionGuard, OnboardedGuard)
  joinByToken(
    @CurrentUser() user: SessionUser,
    @Param('token') token: string,
  ) {
    return this.invitations.joinByToken(token, user.id, user.displayName);
  }

  @Post('invitations/join-by-code')
  @UseGuards(SessionGuard, OnboardedGuard)
  joinByCode(
    @CurrentUser() user: SessionUser,
    @Body() body: unknown,
    @Req() req: Request,
  ) {
    const parsed = joinByCodeSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', 'Invalid code', 400);
    }
    return this.invitations.joinByCode(
      parsed.data.code,
      user.id,
      user.displayName,
      req.ip ?? 'unknown',
    );
  }
}
