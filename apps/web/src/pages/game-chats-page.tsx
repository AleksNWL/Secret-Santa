import { GiftLoader } from '@/shared/ui/gift-loader';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { listConversations } from '@/features/chat/api';
import { formatDateTime } from '@/shared/lib/dates';
import { BrandIcon } from '@/shared/ui/brand-icons';

export function GameChatsPage() {
  const { id = '' } = useParams();

  const query = useQuery({
    queryKey: ['games', id, 'conversations'],
    queryFn: () => listConversations(id),
    enabled: Boolean(id),
    refetchInterval: 15_000,
  });

  if (query.isLoading) {
    return <GiftLoader label="Загружаем чаты…" />;
  }

  if (query.isError) {
    return (
      <section className="flow-page page-enter">
        <div className="empty-state">
          <BrandIcon name="mask" size={40} />
          <h1 className="empty-state-title">Чаты недоступны</h1>
          <p className="status-error">
            {query.error instanceof Error
              ? query.error.message
              : 'Не удалось загрузить чаты'}
          </p>
          <Link className="btn btn-secondary" to={`/games/${id}`}>
            К игре
          </Link>
        </div>
      </section>
    );
  }

  const items = query.data?.items ?? [];

  return (
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="mask" size={40} />
        <p className="eyebrow">Тихие переговоры</p>
        <h1 className="hub-title">Чаты</h1>
        <p className="hub-desc">
          До двух диалогов: с получателем (после открытия конверта) и с твоим
          Тайным Сантой. Личности Санты здесь нет.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <BrandIcon name="envelope" size={40} />
          <h2 className="empty-state-title">Пока тишина</h2>
          <p>
            Открой конверт, чтобы писать получателю. Чат с Сантой появится,
            когда он сможет отвечать по правилам игры.
          </p>
        </div>
      ) : (
        <ul className="chat-list">
          {items.map((item) => (
            <li key={item.id}>
              <Link className="chat-card" to={`/games/${id}/chats/${item.id}`}>
                <div className="chat-card-top">
                  <div className="chat-card-title-row">
                    <BrandIcon
                      name={item.direction === 'my_santa' ? 'mask' : 'gift'}
                      size={22}
                    />
                    <strong>{item.title}</strong>
                  </div>
                  {item.unreadCount > 0 ? (
                    <span className="badge badge-accent">
                      {item.unreadCount}
                    </span>
                  ) : (
                    <span className="badge">
                      {item.direction === 'my_santa' ? 'Санта' : 'Получатель'}
                    </span>
                  )}
                </div>
                <p className="chat-card-preview">
                  {item.lastMessagePreview
                    ? `${item.lastMessagePreview.fromMe ? 'Вы: ' : ''}${item.lastMessagePreview.body}`
                    : 'Нет сообщений'}
                </p>
                <p className="muted chat-card-time">
                  {formatDateTime(item.updatedAt, 'Europe/Moscow')}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="actions">
        <Link className="btn btn-tertiary" to={`/games/${id}`}>
          К игре
        </Link>
      </div>
    </section>
  );
}
