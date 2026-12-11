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
    return <p className="lede">Загружаем уведомления…</p>;
  }

  if (listQuery.isError) {
    return (
      <p className="status-error">
        {listQuery.error instanceof Error
          ? listQuery.error.message
          : 'Не удалось загрузить'}
      </p>
    );
  }

  const items = listQuery.data?.items ?? [];

  return (
    <section className="hero">
      <p className="eyebrow">Центр</p>
      <h1>Уведомления</h1>
      <p className="lede">
        События по вашим играм. Чтобы не пропустить важное, заглядывайте сюда периодически —
        отдельных push и писем пока нет.
      </p>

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

      {items.length === 0 ? (
        <p className="muted">Пока пусто.</p>
      ) : (
        <ul className="member-list">
          {items.map((item) => (
            <li key={item.id} className="member-row">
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
              <div className="actions" style={{ marginTop: 0 }}>
                <Link
                  className="btn btn-secondary"
                  to={notificationHref(item)}
                  onClick={() => {
                    if (!item.readAt) readOne.mutate(item.id);
                  }}
                >
                  Открыть
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
