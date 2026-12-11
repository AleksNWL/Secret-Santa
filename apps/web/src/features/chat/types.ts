export type ConversationDirection = 'my_recipient' | 'my_santa';

export type ConversationListItem = {
  id: string;
  direction: ConversationDirection;
  title: string;
  unreadCount: number;
  lastMessagePreview: {
    body: string;
    createdAt: string;
    fromMe: boolean;
  } | null;
  updatedAt: string;
};

export type ChatMessage = {
  id: string;
  body: string;
  createdAt: string;
  fromMe: boolean;
  conversationId?: string;
};
