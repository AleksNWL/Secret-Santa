import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  getRecipient,
  getRecipientWishes,
  revealRecipient,
  updateGift,
} from '@/features/games/api';
import { useToast } from '@/shared/ui/toast-context';

export function GameRecipientPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const recipientQuery = useQuery({
    queryKey: ['games', id, 'recipient'],
    queryFn: () => getRecipient(id),
    enabled: Boolean(id),
  });

  const wishesQuery = useQuery({
    queryKey: ['games', id, 'recipient', 'wishes'],
    queryFn: () => getRecipientWishes(id),
    enabled: Boolean(id) && Boolean(recipientQuery.data?.revealed),
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['games', id] }),
      queryClient.invalidateQueries({ queryKey: ['games', id, 'recipient'] }),
    ]);
  };

  const revealMutation = useMutation({
    mutationFn: () => revealRecipient(id),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Конверт открыт' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось открыть',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const giftMutation = useMutation({
    mutationFn: (payload: {
      giftSelected?: boolean;
      giftReady?: boolean;
      giftGiven?: boolean;
      giftReceived?: boolean;
    }) => updateGift(id, payload),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Прогресс подарка обновлён' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось обновить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (recipientQuery.isLoading) {
    return <p className="lede">Загружаем конверт…</p>;
  }

  if (recipientQuery.isError || !recipientQuery.data) {
    return (
      <p className="status-error">
        {recipientQuery.error?.message ?? 'Получатель недоступен'}
      </p>
    );
  }

  const state = recipientQuery.data;

  if (!state.revealed) {
    return (
      <section className="hero envelope-scene">
        <p className="eyebrow">Ваш получатель</p>
        <h1>Закрытый конверт</h1>
        <p className="lede">
          Имя и пожелания появятся только после того, как вы откроете конверт.
        </p>

        <div
          className={`envelope ${revealMutation.isPending ? 'envelope-opening' : ''}`}
          aria-hidden
        >
          <div className="envelope-flap" />
          <div className="envelope-body">
            <span>Тайный Санта</span>
          </div>
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            disabled={revealMutation.isPending}
            onClick={() => revealMutation.mutate()}
          >
            {revealMutation.isPending ? 'Открываем…' : 'Узнать, кому я дарю'}
          </button>
          <Link className="btn btn-secondary" to={`/games/${id}`}>
            К игре
          </Link>
        </div>
      </section>
    );
  }

  const { recipient } = state;
  const wishes = wishesQuery.data;

  return (
    <section className="hero">
      <p className="eyebrow">Ваш получатель</p>
      <h1 className="recipient-name">{recipient.displayName}</h1>
      {recipient.withdrawn ? (
        <p className="status-error">
          Участник вышел из игры после жеребьёвки — назначение сохранено.
        </p>
      ) : null}

      <div className="status-block stack-gap">
        <p>
          <strong>Пожелания</strong>
        </p>
        <p>{wishes?.wishes || recipient.wishes || 'Пока не указаны'}</p>
        <p>
          <strong>Анти-пожелания</strong>
        </p>
        <p>{wishes?.antiWishes || recipient.antiWishes || 'Не указаны'}</p>
      </div>

      {wishes?.wishlist?.length ? (
        <div className="status-block stack-gap">
          <p>
            <strong>Wishlist</strong>
          </p>
          <ul className="member-list">
            {wishes.wishlist.map((item) => (
              <li key={item.id} className="member-row">
                <div>
                  <strong>{item.title}</strong>
                  {item.approximatePrice != null ? (
                    <p className="muted">{item.approximatePrice} ₽</p>
                  ) : null}
                  {item.comment ? <p className="muted">{item.comment}</p> : null}
                </div>
                {item.url ? (
                  <a className="btn btn-secondary" href={item.url} target="_blank" rel="noreferrer">
                    Ссылка
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="status-block stack-gap">
        <p>
          <strong>Прогресс подарка</strong>
        </p>
        <div className="actions" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={giftMutation.isPending}
            onClick={() => giftMutation.mutate({ giftSelected: true })}
          >
            Выбрал подарок
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={giftMutation.isPending}
            onClick={() => giftMutation.mutate({ giftReady: true })}
          >
            Подарок готов
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={giftMutation.isPending}
            onClick={() => giftMutation.mutate({ giftGiven: true })}
          >
            Подарил
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={giftMutation.isPending}
            onClick={() => giftMutation.mutate({ giftReceived: true })}
          >
            Получил свой
          </button>
        </div>
      </div>

      <div className="actions">
        <Link className="btn btn-secondary" to={`/games/${id}`}>
          К игре
        </Link>
      </div>
    </section>
  );
}
