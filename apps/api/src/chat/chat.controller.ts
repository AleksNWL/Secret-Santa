import {
  Body,
  Controller,
  Get,
  Headers,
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
import { AppError } from '../common/errors/app-error';
import { ChatService } from './chat.service';
import { reportMessageSchema, sendMessageSchema } from './chat.schemas';
import { ChatGateway } from './chat.gateway';

@Controller()
@UseGuards(SessionGuard, OnboardedGuard)
export class ChatController {
  constructor(
    private readonly chat: ChatService,
    private readonly gateway: ChatGateway,
  ) {}

  @Get('games/:id/conversations')
  list(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) gameId: string,
  ) {
    return this.chat.listConversations(gameId, user.id);
  }

  @Get('conversations/:id/messages')
  messages(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limitRaw?: string,
  ) {
    const limit = limitRaw ? Number(limitRaw) : undefined;
    return this.chat.listMessages(conversationId, user.id, {
      cursor,
      limit: Number.isFinite(limit) ? limit : undefined,
    });
  }

  @Post('conversations/:id/messages')
  async send(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Body() body: unknown,
    @Headers('idempotency-key') idempotencyHeader?: string,
  ) {
    const parsed = sendMessageSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid message payload',
        400,
        parsed.error.flatten(),
      );
    }

    const clientIdempotencyKey =
      parsed.data.clientIdempotencyKey ??
      (idempotencyHeader?.trim() || undefined);

    const message = await this.chat.sendMessage(conversationId, user.id, {
      body: parsed.data.body,
      clientIdempotencyKey,
    });

    this.gateway.emitNewMessage(conversationId, {
      id: message.id,
      conversationId,
      body: message.body,
      createdAt: message.createdAt,
      // fromMe is viewer-relative; WS clients recompute locally
    });

    return message;
  }

  @Post('conversations/:id/read')
  markRead(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ) {
    return this.chat.markRead(conversationId, user.id);
  }

  @Post('messages/:id/report')
  report(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) messageId: string,
    @Body() body: unknown,
  ) {
    const parsed = reportMessageSchema.safeParse(body ?? {});
    if (!parsed.success) {
      throw new AppError(
        'VALIDATION_ERROR',
        'Invalid report payload',
        400,
        parsed.error.flatten(),
      );
    }
    return this.chat.reportMessage(messageId, user.id, parsed.data);
  }
}
