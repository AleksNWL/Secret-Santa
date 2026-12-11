import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { GamesModule } from '../games/games.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { LifecycleController } from './lifecycle.controller';
import { LifecycleService } from './lifecycle.service';
import { ReminderScheduler } from './reminder.scheduler';

@Module({
  imports: [AuthModule, GamesModule, NotificationsModule],
  controllers: [LifecycleController],
  providers: [LifecycleService, ReminderScheduler],
  exports: [LifecycleService],
})
export class LifecycleModule {}
