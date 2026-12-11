import { GiftLoader } from '@/shared/ui/gift-loader';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/features/notifications/api';
import {
  notificationHref,
  notificationTitle,
} from '@/features/notifications/labels';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { useToast } from '@/shared/ui/toast-context';

export function NotificationsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const listQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: () => listNotifications({ limit: 50 }),
    refetchInterval: 30_000,
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread'] }),
    ]);
  };

  const readOne = useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => void invalidate(),
  });

  const readAll = useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Все уведомления прочитаны' });
    },
  });

  if (listQuery.isLoading) {
    return <GiftLoader label="Загружаем уведомления…" />;
  }

  if (listQuery.isError) {
    return (
      <section className="flow-page page-enter">
        <div className="empty-state">
          <BrandIcon name="star" size={40} />
          <h1 className="empty-state-title">Не удалось загрузить</h1>
          <p className="status-error">
            {listQuery.error instanceof Error
              ? listQuery.error.message
              : 'Ошибка загрузки'}
          </p>
        </div>
      </section>
    );
  }

  const items = listQuery.data?.items ?? [];

  return (
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="star" size={40} />
        <p className="eyebrow">Сигналы с поля</p>
        <h1 className="hub-title">Уведомления</h1>
        <p className="hub-desc">
          События по твоим играм. Push и писем пока нет — заглядывай сюда сам.
        </p>
      </div>

      {items.length > 0 ? (
        <div className="actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={readAll.isPending || items.every((i) => i.readAt)}
            onClick={() => readAll.mutate()}
          >
            Прочитать все
          </button>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="empty-state">
          <BrandIcon name="flake" size={40} />
          <h2 className="empty-state-title">Пока тихо</h2>
          <p>Когда что-то случится в игре — сигнал появится здесь.</p>
          <Link className="btn btn-secondary" to="/games">
            К играм
          </Link>
        </div>
      ) : (
        <ul className="notif-list">
          {items.map((item) => (
            <li
              key={item.id}
              className={`notif-item${!item.readAt ? ' is-unread' : ''}`}
            >
              <div>
                <strong>
                  {notificationTitle(item.type)}
                  {!item.readAt ? ' · новое' : ''}
                </strong>
                <p className="muted">
                  {item.gameTitle ?? 'Без игры'} ·{' '}
                  {new Date(item.createdAt).toLocaleString('ru-RU')}
                </p>
                {item.type === 'ORG_REMINDER' &&
                typeof item.payload.message === 'string' ? (
                  <p>{item.payload.message}</p>
                ) : null}
              </div>
              <Link
                className="btn btn-secondary"
                to={notificationHref(item)}
                onClick={() => {
                  if (!item.readAt) readOne.mutate(item.id);
                }}
              >
                Открыть
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
