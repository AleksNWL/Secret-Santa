import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { listConversations } from '@/features/chat/api';
import { formatDateTime } from '@/shared/lib/dates';

export function GameChatsPage() {
  const { id = '' } = useParams();

  const query = useQuery({
    queryKey: ['games', id, 'conversations'],
    queryFn: () => listConversations(id),
    enabled: Boolean(id),
    refetchInterval: 15_000,
  });

  if (query.isLoading) {
    return <p className="lede">Загружаем чаты…</p>;
  }

  if (query.isError) {
    return (
      <p className="status-error">
        {query.error instanceof Error
          ? query.error.message
          : 'Не удалось загрузить чаты'}
      </p>
    );
  }

  const items = query.data?.items ?? [];

  return (
    <section className="hero">
      <p className="eyebrow">Сообщения</p>
      <h1>Чаты</h1>
      <p className="lede">
        До двух диалогов: с получателем (после открытия конверта) и с вашим
        Тайным Сантой.
      </p>

      {items.length === 0 ? (
        <p className="muted">
          Пока нет доступных чатов. Откройте конверт, чтобы писать получателю.
        </p>
      ) : (
        <ul className="member-list">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                className="game-card"
                to={`/games/${id}/chats/${item.id}`}
              >
                <div className="game-card-top">
                  <strong>{item.title}</strong>
                  {item.unreadCount > 0 ? (
                    <span className="badge">{item.unreadCount}</span>
                  ) : (
                    <span className="badge">
                      {item.direction === 'my_santa' ? 'Санта' : 'Получатель'}
                    </span>
                  )}
                </div>
                <p className="muted">
                  {item.lastMessagePreview
                    ? `${item.lastMessagePreview.fromMe ? 'Вы: ' : ''}${item.lastMessagePreview.body}`
                    : 'Нет сообщений'}
                </p>
                <p className="muted">
                  {formatDateTime(item.updatedAt, 'Europe/Moscow')}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="actions">
        <Link className="btn btn-secondary" to={`/games/${id}`}>
          К игре
        </Link>
      </div>
    </section>
  );
}
