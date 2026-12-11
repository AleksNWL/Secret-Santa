import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(SessionGuard, OnboardedGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(
    @CurrentUser() user: SessionUser,
    @Query('limit') limitRaw?: string,
    @Query('unreadOnly') unreadOnly?: string,
  ) {
    const limit = limitRaw ? Number(limitRaw) : undefined;
    return this.notifications.list(user.id, {
      limit: Number.isFinite(limit) ? limit : undefined,
      unreadOnly: unreadOnly === '1' || unreadOnly === 'true',
    });
  }

  @Get('unread-count')
  unreadCount(@CurrentUser() user: SessionUser) {
    return this.notifications.unreadCount(user.id);
  }

  @Post('read-all')
  markAll(@CurrentUser() user: SessionUser) {
    return this.notifications.markAllRead(user.id);
  }

  @Post(':id/read')
  markOne(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.notifications.markRead(user.id, id);
  }
}
