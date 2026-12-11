import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnboardedGuard } from '../auth/guards/onboarded.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { SessionUser } from '../auth/session.service';
import { RecipientService } from './recipient.service';

@Controller('games/:id/recipient')
@UseGuards(SessionGuard, OnboardedGuard)
export class RecipientController {
  constructor(private readonly recipient: RecipientService) {}

  @Get()
  get(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.recipient.getRecipient(gameId, user.id);
  }

  @Post('reveal')
  reveal(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.recipient.reveal(gameId, user.id);
  }
}
