import { Module } from '@nestjs/common';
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

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    HealthModule,
    AuthModule,
    UsersModule,
    GamesModule,
    WishesModule,
    DrawModule,
    RecipientModule,
    ChatModule,
  ],
})
export class AppModule {}
