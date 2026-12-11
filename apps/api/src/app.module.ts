import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from './config/config.module';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { GamesModule } from './games/games.module';
import { WishesModule } from './wishes/wishes.module';
import { DrawModule } from './draw/draw.module';
import { RecipientModule } from './recipient/recipient.module';
import { ChatModule } from './chat/chat.module';
import { NotificationsModule } from './notifications/notifications.module';
import { LifecycleModule } from './lifecycle/lifecycle.module';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    ScheduleModule.forRoot(),
    HealthModule,
    AuthModule,
    UsersModule,
    GamesModule,
    WishesModule,
    DrawModule,
    RecipientModule,
    ChatModule,
    NotificationsModule,
    LifecycleModule,
  ],
})
export class AppModule {}
