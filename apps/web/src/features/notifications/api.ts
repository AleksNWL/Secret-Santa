import { api } from '@/shared/api/client';
import type { NotificationItem } from './types';

export function listNotifications(params?: {
  limit?: number;
  unreadOnly?: boolean;
}) {
  const search = new URLSearchParams();
  if (params?.limit) search.set('limit', String(params.limit));
  if (params?.unreadOnly) search.set('unreadOnly', '1');
  const qs = search.toString();
  return api.get<{ items: NotificationItem[] }>(
    `/notifications${qs ? `?${qs}` : ''}`,
  );
}

export function getUnreadCount() {
  return api.get<{ count: number }>('/notifications/unread-count');
}

export function markNotificationRead(id: string) {
  return api.post<{ ok: boolean }>(`/notifications/${id}/read`);
}

export function markAllNotificationsRead() {
  return api.post<{ ok: boolean }>('/notifications/read-all');
}
