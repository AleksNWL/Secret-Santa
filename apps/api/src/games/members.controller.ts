import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import { AppError } from '../common/errors/app-error';
import { updateGiftSchema } from './gift.schemas';
import { MembersService } from './members.service';

@Controller('games/:id')
@UseGuards(SessionGuard, OnboardedGuard)
export class MembersController {
  constructor(private readonly members: MembersService) {}

  @Get('members')
  list(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.members.list(gameId, user.id);
  }

  @Delete('members/:memberId')
  remove(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
  ) {
    return this.members.removeMember(gameId, user.id, memberId);
  }

  @Post('leave')
  leave(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.members.leave(gameId, user.id);
  }

  @Patch('members/me/gift')
  updateGift(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
    @Body() body: unknown,
  ) {
    const parsed = updateGiftSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid gift payload',
        400,
        parsed.error.flatten(),
      );
    }
    return this.members.updateGift(gameId, user.id, parsed.data);
  }
}
