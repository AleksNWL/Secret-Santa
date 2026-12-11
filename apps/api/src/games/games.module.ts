import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { GameAccessService } from './game-access.service';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { InvitationsController } from './invitations.controller';
import { InvitationsService } from './invitations.service';
import { MembersController } from './members.controller';
import { MembersService } from './members.service';

@Module({
  imports: [AuthModule],
  controllers: [GamesController, InvitationsController, MembersController],
  providers: [
    GamesService,
    InvitationsService,
    MembersService,
    GameAccessService,
  ],
  exports: [GamesService, GameAccessService],
})
export class GamesModule {}
