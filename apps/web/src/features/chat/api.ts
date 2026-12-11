import { api } from '@/shared/api/client';
import type { ChatMessage, ConversationListItem } from './types';

export function listConversations(gameId: string) {
  return api.get<{ items: ConversationListItem[] }>(
    `/games/${gameId}/conversations`,
  );
}

export function listMessages(
  conversationId: string,
  params?: { cursor?: string; limit?: number },
) {
  const search = new URLSearchParams();
  if (params?.cursor) search.set('cursor', params.cursor);
  if (params?.limit) search.set('limit', String(params.limit));
  const qs = search.toString();
  return api.get<{
    conversationId: string;
    direction: 'my_recipient' | 'my_santa';
    title: string;
    items: ChatMessage[];
    nextCursor: string | null;
  }>(`/conversations/${conversationId}/messages${qs ? `?${qs}` : ''}`);
}

export function sendMessage(
  conversationId: string,
  body: string,
  clientIdempotencyKey: string,
) {
  return api.post<ChatMessage>(`/conversations/${conversationId}/messages`, {
    body,
    clientIdempotencyKey,
  });
}

export function markConversationRead(conversationId: string) {
  return api.post<{ ok: boolean; lastReadAt: string }>(
    `/conversations/${conversationId}/read`,
  );
}

export function reportMessage(messageId: string, reason?: string) {
  return api.post<{ ok: boolean }>(`/messages/${messageId}/report`, {
    reason,
  });
}
