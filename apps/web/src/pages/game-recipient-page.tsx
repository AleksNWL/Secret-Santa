import { GiftLoader } from '@/shared/ui/gift-loader';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  getRecipient,
  getRecipientWishes,
  revealRecipient,
  updateGift,
} from '@/features/games/api';
import type { RecipientOpen } from '@/features/games/types';
import { resolveAvatarUrl } from '@/shared/lib/avatar';
import { usePrefersReducedMotion } from '@/shared/lib/motion';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { useToast } from '@/shared/ui/toast-context';

type CeremonyStep = 'idle' | 'loading' | 'seal' | 'ribbon' | 'flap' | 'card';

const STEP_MS = 320;

export function GameRecipientPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const reducedMotion = usePrefersReducedMotion();

  const [ceremony, setCeremony] = useState<CeremonyStep>('idle');
  const [freshReveal, setFreshReveal] = useState<RecipientOpen | null>(null);

  const recipientQuery = useQuery({
    queryKey: ['games', id, 'recipient'],
    queryFn: () => getRecipient(id),
    enabled: Boolean(id),
  });

  const revealedFromServer =
    recipientQuery.data?.revealed === true ? recipientQuery.data : null;
  const openState = freshReveal ?? revealedFromServer;
  const ceremonyRunning =
    ceremony === 'loading' ||
    ceremony === 'seal' ||
    ceremony === 'ribbon' ||
    ceremony === 'flap';
  const showDossier = Boolean(openState) && !ceremonyRunning;

  const wishesQuery = useQuery({
    queryKey: ['games', id, 'recipient', 'wishes'],
    queryFn: () => getRecipientWishes(id),
    enabled: Boolean(id) && Boolean(showDossier && openState),
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['games', id] }),
      queryClient.invalidateQueries({ queryKey: ['games', id, 'recipient'] }),
    ]);
  };

  const revealMutation = useMutation({
    mutationFn: () => revealRecipient(id),
    onMutate: () => {
      setCeremony('loading');
    },
    onSuccess: (data) => {
      // Name stays out of the sealed UI until ceremony reaches `card`.
      setFreshReveal(data);
      if (reducedMotion) {
        setCeremony('card');
        void invalidate();
        pushToast({ tone: 'success', title: 'Конверт открыт' });
        return;
      }
      setCeremony('seal');
    },
    onError: (error) => {
      setCeremony('idle');
      setFreshReveal(null);
      pushToast({
        tone: 'error',
        title: 'Не вышло открыть конверт',
        description:
          error instanceof Error ? error.message : 'Попробуй ещё раз.',
      });
    },
  });

  useEffect(() => {
    if (ceremony !== 'seal' && ceremony !== 'ribbon' && ceremony !== 'flap') {
      return;
    }
    const next: Record<'seal' | 'ribbon' | 'flap', CeremonyStep> = {
      seal: 'ribbon',
      ribbon: 'flap',
      flap: 'card',
    };
    const timer = window.setTimeout(() => {
      const following = next[ceremony];
      setCeremony(following);
      if (following === 'card') {
        void invalidate();
        pushToast({ tone: 'success', title: 'Псс… всё готово' });
      }
    }, STEP_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only advance on step change
  }, [ceremony]);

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
    return <GiftLoader label="Загружаем конверт…" />;
  }

  if (recipientQuery.isError || !recipientQuery.data) {
    return (
      <div className="empty-state">
        <BrandIcon name="envelope" size={48} tone="muted" />
        <p className="empty-state-title">Конверт недоступен</p>
        <p className="status-error">
          {recipientQuery.error?.message ?? 'Получатель недоступен'}
        </p>
        <Link className="btn btn-secondary" to={`/games/${id}`}>
          К игре
        </Link>
      </div>
    );
  }

  const sealedView = !showDossier;

  if (sealedView) {
    const busy = ceremony === 'loading' || revealMutation.isPending;
    return (
      <section className="reveal-page page-enter">
        <p className="eyebrow">Секретное письмо</p>
        <h1 className="hub-title">Закрытый конверт</h1>
        <p className="hub-desc">
          Имя и пожелания появятся только после открытия — сервер подтвердит,
          потом праздник.
        </p>

        <button
          type="button"
          className={`reveal-letter reveal-letter-${ceremony === 'idle' ? 'sealed' : ceremony}${busy ? ' is-busy' : ''}`}
          disabled={
            busy ||
            ceremony === 'seal' ||
            ceremony === 'ribbon' ||
            ceremony === 'flap'
          }
          onClick={() => {
            if (ceremony === 'idle') revealMutation.mutate();
          }}
          aria-label={busy ? 'Открываем конверт' : 'Открыть секретное письмо'}
        >
          <span className="reveal-ribbon" aria-hidden />
          <span className="reveal-seal" aria-hidden>
            <BrandIcon name="tree" size={56} />
          </span>
          <span className="reveal-flap" aria-hidden />
          <span className="reveal-body" aria-hidden>
            <BrandIcon name="envelope" size={72} />
            <span className="reveal-body-label">Никому ни слова</span>
          </span>
        </button>

        <div className="auth-postcard-actions">
          <button
            type="button"
            className="btn btn-hero"
            disabled={
              busy ||
              ceremony === 'seal' ||
              ceremony === 'ribbon' ||
              ceremony === 'flap'
            }
            onClick={() => {
              if (ceremony === 'idle') revealMutation.mutate();
            }}
          >
            {busy ? 'Открываем…' : 'Узнать, кому дарю'}
          </button>
          <Link className="btn btn-tertiary" to={`/games/${id}`}>
            К игре
          </Link>
        </div>
      </section>
    );
  }

  const recipient = openState!.recipient;
  const wishes = wishesQuery.data;
  const avatar = resolveAvatarUrl(recipient.avatarUrl);
  const justOpened = ceremony === 'card' && Boolean(freshReveal);

  return (
    <section
      className={`reveal-dossier page-enter${justOpened ? ' reveal-dossier-enter' : ''}`}
    >
      {justOpened ? (
        <p className="reveal-fanfare">Кажется, у тебя есть секретное письмо.</p>
      ) : (
        <p className="eyebrow">Твой получатель</p>
      )}

      <div className="dossier-card">
        <div className="dossier-card-top">
          {avatar ? (
            <img className="avatar avatar-lg avatar-ring" src={avatar} alt="" />
          ) : (
            <span className="avatar avatar-lg avatar-ring" aria-hidden>
              {recipient.displayName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div>
            <h1 className="recipient-name hub-title">
              {recipient.displayName}
            </h1>
            <p className="muted">Секретное праздничное досье</p>
          </div>
        </div>

        {recipient.withdrawn ? (
          <p className="status-error">
            Участник вышел после жеребьёвки — назначение сохранено.
          </p>
        ) : null}

        <div className="dossier-block">
          <p className="invite-card-kicker">Пожелания</p>
          <p>{wishes?.wishes || recipient.wishes || 'Пока не указаны'}</p>
        </div>
        <div className="dossier-block">
          <p className="invite-card-kicker">Нежелательно</p>
          <p>{wishes?.antiWishes || recipient.antiWishes || 'Не указаны'}</p>
        </div>

        {wishes?.wishlist?.length ? (
          <div className="dossier-block">
            <p className="invite-card-kicker">Вишлист</p>
            <ul className="member-list">
              {wishes.wishlist.map((item) => (
                <li key={item.id} className="member-row">
                  <div>
                    <strong>{item.title}</strong>
                    {item.approximatePrice != null ? (
                      <p className="muted">{item.approximatePrice} ₽</p>
                    ) : null}
                    {item.comment ? (
                      <p className="muted">{item.comment}</p>
                    ) : null}
                  </div>
                  {item.url ? (
                    <a
                      className="btn btn-secondary"
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Ссылка
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="hub-gift">
        <p className="invite-card-kicker">Подготовка подарка</p>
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
            Отметить: подарок готов
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={giftMutation.isPending}
            onClick={() => giftMutation.mutate({ giftGiven: true })}
          >
            Отметить: подарил
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={giftMutation.isPending}
            onClick={() => giftMutation.mutate({ giftReceived: true })}
          >
            Отметить: получил свой
          </button>
        </div>
      </div>

      <div className="hub-actions">
        <Link className="btn btn-primary" to={`/games/${id}/chats`}>
          Написать анонимно
        </Link>
        <Link className="btn btn-secondary" to={`/games/${id}/wishes`}>
          Мои пожелания
        </Link>
        <Link className="btn btn-tertiary" to={`/games/${id}`}>
          К игре
        </Link>
      </div>
    </section>
  );
}
