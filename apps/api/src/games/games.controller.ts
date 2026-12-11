import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AppError } from '../common/errors/app-error';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import { createGameSchema, updateGameSchema } from './games.schemas';
import { GamesService } from './games.service';

@Controller('games')
@UseGuards(SessionGuard, OnboardedGuard)
export class GamesController {
  constructor(private readonly games: GamesService) {}

  @Get()
  list(
    @CurrentUser() user: SessionUser,
    @Query('filter') filter?: string,
  ) {
    const normalized =
      filter === 'archived' ? 'archived' : ('active' as const);
    return this.games.listForUser(user.id, normalized);
  }

  @Post()
  create(@CurrentUser() user: SessionUser, @Body() body: unknown) {
    const parsed = createGameSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid create game payload',
        400,
        parsed.error.flatten(),
      );
    }
    return this.games.create(user.id, user.displayName, parsed.data);
  }

  @Get(':id')
  getHub(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.games.getHub(id, user.id);
  }

  @Get(':id/manage/overview')
  manageOverview(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.games.getManageOverview(id, user.id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    const parsed = updateGameSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid update game payload',
        400,
        parsed.error.flatten(),
      );
    }
    return this.games.updateSettings(id, user.id, parsed.data);
  }

  @Post(':id/cancel')
  cancel(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.games.cancel(id, user.id);
  }
}
