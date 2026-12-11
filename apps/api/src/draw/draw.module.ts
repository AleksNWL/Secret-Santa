import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from '../auth/auth.module';
import { GamesModule } from '../games/games.module';
import { DrawController } from './draw.controller';
import { DrawScheduler } from './draw.scheduler';
import { DrawService } from './draw.service';

@Module({
  imports: [ScheduleModule.forRoot(), AuthModule, GamesModule],
  controllers: [DrawController],
  providers: [DrawService, DrawScheduler],
  exports: [DrawService],
})
export class DrawModule {}
