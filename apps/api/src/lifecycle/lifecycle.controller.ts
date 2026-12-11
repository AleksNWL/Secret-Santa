import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import { AppError } from '../common/errors/app-error';
import { LifecycleService } from './lifecycle.service';

const reminderSchema = z.object({
  message: z.string().trim().max(500).optional(),
});

@Controller('games/:id')
@UseGuards(SessionGuard, OnboardedGuard)
export class LifecycleController {
  constructor(private readonly lifecycle: LifecycleService) {}

  @Post('exchange/start')
  startExchange(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.lifecycle.startExchange(gameId, user.id);
  }

  @Post('complete')
  complete(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.lifecycle.complete(gameId, user.id);
  }

  @Post('reminders')
  reminders(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
    @Body() body: unknown,
  ) {
    const parsed = reminderSchema.safeParse(body ?? {});
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid reminder payload',
        400,
        parsed.error.flatten(),
      );
    }
    return this.lifecycle.sendOrgReminder(
      gameId,
      user.id,
      parsed.data.message,
    );
  }
}
