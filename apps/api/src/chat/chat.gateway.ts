import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { SessionService } from '../auth/session.service';
import { SESSION_COOKIE } from '../auth/auth.constants';
import { ChatService } from './chat.service';
import { AppConfigService } from '../config/app-config.service';

type AuthedSocket = Socket & { data: { userId?: string } };

@WebSocketGateway({
  namespace: '/chat',
  cors: { origin: true, credentials: true },
})
export class ChatGateway implements OnGatewayConnection {
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly sessions: SessionService,
    private readonly chat: ChatService,
    private readonly config: AppConfigService,
  ) {
    // config used so CORS origin stays aligned with HTTP
    void this.config.webOrigin;
  }

  async handleConnection(client: AuthedSocket) {
    try {
      const raw = this.readSessionCookie(client);
      const user = await this.sessions.resolveUser(raw);
      if (!user?.onboardingCompletedAt) {
        client.disconnect(true);
        return;
      }
      client.data.userId = user.id;
    } catch (error) {
      this.logger.warn(`WS auth failed: ${String(error)}`);
      client.disconnect(true);
    }
  }

  @SubscribeMessage('conversation:join')
  async join(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { conversationId?: string },
  ) {
    const userId = client.data.userId;
    const conversationId = body?.conversationId;
    if (!userId || !conversationId) {
      return { ok: false };
    }

    try {
      await this.chat.assertCanJoinConversation(conversationId, userId);
      await client.join(this.room(conversationId));
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }

  emitNewMessage(
    conversationId: string,
    payload: {
      id: string;
      conversationId: string;
      body: string;
      createdAt: Date | string;
    },
  ) {
    if (!this.server) {
      return;
    }
    this.server.to(this.room(conversationId)).emit('message:new', {
      id: payload.id,
      conversationId: payload.conversationId,
      body: payload.body,
      createdAt: payload.createdAt,
      // No sender identity — clients use REST fromMe when they sent it
    });
  }

  private room(conversationId: string) {
    return `conversation:${conversationId}`;
  }

  private readSessionCookie(client: Socket): string | undefined {
    const header = client.handshake.headers.cookie;
    if (!header) {
      return undefined;
    }
    const parts = header.split(';');
    for (const part of parts) {
      const [rawName, ...rest] = part.trim().split('=');
      if (rawName === SESSION_COOKIE) {
        return decodeURIComponent(rest.join('='));
      }
    }
    // Also allow explicit auth for non-browser clients
    const auth = client.handshake.auth as { token?: string } | undefined;
    return auth?.token;
  }
}
