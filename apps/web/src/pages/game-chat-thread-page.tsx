import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  listMessages,
  markConversationRead,
  reportMessage,
  sendMessage,
} from '@/features/chat/api';
import type { ChatMessage } from '@/features/chat/types';
import { joinConversationRoom } from '@/features/chat/socket';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { useToast } from '@/shared/ui/toast-context';

function newIdempotencyKey() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function GameChatThreadPage() {
  const { id = '', conversationId = '' } = useParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const messagesQuery = useQuery({
    queryKey: ['conversations', conversationId, 'messages'],
    queryFn: () => listMessages(conversationId),
    enabled: Boolean(conversationId),
  });

  const messageCount = messagesQuery.data?.items.length ?? 0;

  useEffect(() => {
    if (!conversationId) return;
    const socket = joinConversationRoom(conversationId);
    const onNew = (payload: {
      id: string;
      conversationId: string;
      body: string;
      createdAt: string;
    }) => {
      if (payload.conversationId !== conversationId) return;
      queryClient.setQueryData(
        ['conversations', conversationId, 'messages'],
        (
          prev:
            | {
                conversationId: string;
                direction: 'my_recipient' | 'my_santa';
                title: string;
                items: ChatMessage[];
                nextCursor: string | null;
              }
            | undefined,
        ) => {
          if (!prev) return prev;
          if (prev.items.some((m) => m.id === payload.id)) return prev;
          const next: ChatMessage = {
            id: payload.id,
            body: payload.body,
            createdAt: payload.createdAt,
            fromMe: false,
          };
          return { ...prev, items: [...prev.items, next] };
        },
      );
      void markConversationRead(conversationId);
    };
    socket.on('message:new', onNew);
    return () => {
      socket.off('message:new', onNew);
    };
  }, [conversationId, queryClient]);

  useEffect(() => {
    if (!conversationId || messageCount < 0) return;
    if (!messagesQuery.isSuccess) return;
    void markConversationRead(conversationId).then(() => {
      void queryClient.invalidateQueries({
        queryKey: ['games', id, 'conversations'],
      });
    });
  }, [
    conversationId,
    messageCount,
    messagesQuery.isSuccess,
    id,
    queryClient,
  ]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messageCount]);

  const sendMutation = useMutation({
    mutationFn: (body: string) =>
      sendMessage(conversationId, body, newIdempotencyKey()),
    onSuccess: async (message) => {
      setDraft('');
      queryClient.setQueryData(
        ['conversations', conversationId, 'messages'],
        (prev: typeof messagesQuery.data) => {
          if (!prev) return prev;
          if (prev.items.some((m) => m.id === message.id)) return prev;
          return {
            ...prev,
            items: [
              ...prev.items,
              { ...message, fromMe: true },
            ],
          };
        },
      );
      await queryClient.invalidateQueries({
        queryKey: ['games', id, 'conversations'],
      });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не отправилось',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const reportMutation = useMutation({
    mutationFn: (messageId: string) => reportMessage(messageId, 'abuse'),
    onSuccess: () => pushToast({ title: 'Жалоба отправлена' }),
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось пожаловаться',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sendMutation.isPending) return;
    sendMutation.mutate(body);
  };

  if (messagesQuery.isLoading) {
    return <p className="lede">Загружаем переписку…</p>;
  }

  if (messagesQuery.isError || !messagesQuery.data) {
    return (
      <section className="flow-page page-enter">
        <div className="empty-state">
          <BrandIcon name="mask" size={40} />
          <h1 className="empty-state-title">Чат недоступен</h1>
          <p className="status-error">
            {messagesQuery.error instanceof Error
              ? messagesQuery.error.message
              : 'Не удалось открыть переписку'}
          </p>
          <Link className="btn btn-secondary" to={`/games/${id}/chats`}>
            К списку
          </Link>
        </div>
      </section>
    );
  }

  const thread = messagesQuery.data;
  const anonymous = thread.direction === 'my_santa';

  return (
    <section className="flow-page page-enter chat-thread">
      <div className="chat-thread-head">
        <BrandIcon name={anonymous ? 'mask' : 'gift'} size={28} />
        <div>
          <p className="eyebrow">
            {anonymous ? 'Анонимный чат' : 'Чат с получателем'}
          </p>
          <h1 className="hub-title">{thread.title}</h1>
          {anonymous ? (
            <p className="muted">Имя Санты скрыто — так и должно быть.</p>
          ) : null}
        </div>
      </div>

      <div className="chat-log">
        {thread.items.length === 0 ? (
          <div className="empty-state empty-state-inline">
            <p>Напиши первое сообщение. Без вложений — только текст.</p>
          </div>
        ) : (
          thread.items.map((message) => (
            <div
              key={message.id}
              className={`chat-bubble ${message.fromMe ? 'chat-bubble-mine' : ''}`}
            >
              <p>{message.body}</p>
              <div className="chat-meta">
                <span className="muted">
                  {new Date(message.createdAt).toLocaleString('ru-RU')}
                </span>
                {!message.fromMe ? (
                  <button
                    type="button"
                    className="linkish"
                    disabled={reportMutation.isPending}
                    onClick={() => {
                      if (window.confirm('Пожаловаться на сообщение?')) {
                        reportMutation.mutate(message.id);
                      }
                    }}
                  >
                    Пожаловаться
                  </button>
                ) : null}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <form className="chat-composer" onSubmit={onSubmit}>
        <label className="field">
          <span className="muted">Сообщение</span>
          <textarea
            rows={3}
            value={draft}
            maxLength={4000}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Текст без вложений…"
          />
        </label>
        <div className="actions">
          <button
            type="submit"
            className="btn btn-hero"
            disabled={sendMutation.isPending || !draft.trim()}
          >
            {sendMutation.isPending ? 'Отправка…' : 'Отправить'}
          </button>
          <Link className="btn btn-tertiary" to={`/games/${id}/chats`}>
            К списку
          </Link>
        </div>
      </form>
    </section>
  );
}
