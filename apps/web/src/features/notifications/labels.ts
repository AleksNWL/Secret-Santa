const LABELS: Record<string, string> = {
  DRAW_APPROACHING: 'Скоро жеребьёвка',
  DRAW_COMPLETED: 'Жеребьёвка завершена',
  DRAW_FAILED_NOT_ENOUGH_MEMBERS: 'Жеребьёвка не состоялась',
  RECIPIENT_NOT_REVEALED_REMINDER: 'Откройте конверт получателя',
  CHAT_MESSAGE: 'Новое сообщение',
  NEW_MESSAGE: 'Новое сообщение',
  WISHES_UPDATED: 'Получатель обновил пожелания',
  GIFT_DEADLINE_APPROACHING: 'Близятся дедлайн подарка',
  EXCHANGE_STARTED: 'Началось вручение',
  ORG_REMINDER: 'Напоминание от организатора',
  GAME_COMPLETED: 'Игра завершена',
  GAME_CANCELLED: 'Игра отменена',
};

export function notificationTitle(type: string) {
  return LABELS[type] ?? type;
}

export function notificationHref(item: {
  type: string;
  gameId: string | null;
  payload: Record<string, unknown>;
}) {
  if (!item.gameId) return '/notifications';
  if (item.type === 'CHAT_MESSAGE' || item.type === 'NEW_MESSAGE') {
    const conversationId = item.payload.conversationId;
    if (typeof conversationId === 'string') {
      return `/games/${item.gameId}/chats/${conversationId}`;
    }
    return `/games/${item.gameId}/chats`;
  }
  if (
    item.type === 'RECIPIENT_NOT_REVEALED_REMINDER' ||
    item.type === 'DRAW_COMPLETED'
  ) {
    return `/games/${item.gameId}/recipient`;
  }
  if (item.type === 'WISHES_UPDATED') {
    return `/games/${item.gameId}/recipient`;
  }
  return `/games/${item.gameId}`;
}
