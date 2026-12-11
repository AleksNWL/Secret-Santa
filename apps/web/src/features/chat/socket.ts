import { io, type Socket } from 'socket.io-client';
import { API_BASE_URL } from '@/shared/api/client';

let socket: Socket | null = null;

export function getChatSocket() {
  if (!socket) {
    socket = io(`${API_BASE_URL}/chat`, {
      withCredentials: true,
      autoConnect: false,
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
}

export function joinConversationRoom(conversationId: string) {
  const s = getChatSocket();
  if (!s.connected) {
    s.connect();
  }
  s.emit('conversation:join', { conversationId });
  return s;
}
