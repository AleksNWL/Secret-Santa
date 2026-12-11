export type NotificationItem = {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  gameId: string | null;
  gameTitle: string | null;
  gameStatus: string | null;
  readAt: string | null;
  createdAt: string;
};
