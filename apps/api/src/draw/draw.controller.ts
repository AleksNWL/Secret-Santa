import { Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import { DrawService } from './draw.service';

@Controller('games/:id/draw')
@UseGuards(SessionGuard, OnboardedGuard)
export class DrawController {
  constructor(private readonly draw: DrawService) {}

  @Post('start')
  start(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.draw.startManual(gameId, user.id);
  }

  @Get('status')
  status(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.draw.getStatus(gameId, user.id);
  }
}
