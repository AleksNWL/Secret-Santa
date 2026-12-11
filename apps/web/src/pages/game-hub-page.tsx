import { GiftLoader } from '@/shared/ui/gift-loader';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  getGame,
  getInvitation,
  leaveGame,
  updateGift,
} from '@/features/games/api';
import type { GameHub } from '@/features/games/types';
import {
  formatBudget,
  formatCountdown,
  formatDateTime,
} from '@/shared/lib/dates';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { InviteTicket } from '@/shared/ui/invite-ticket';
import { useToast } from '@/shared/ui/toast-context';

type InvitePayload = {
  code: string;
  url: string;
};

export function GameHubPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const gameQuery = useQuery({
    queryKey: ['games', id],
    queryFn: () => getGame(id),
    enabled: Boolean(id),
  });

  const inviteQuery = useQuery({
    queryKey: ['games', id, 'invitation'],
    queryFn: () => getInvitation(id),
    enabled: Boolean(id) && Boolean(gameQuery.data?.isOrganizer),
  });

  const leaveMutation = useMutation({
    mutationFn: () => leaveGame(id),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ['games'] });
      pushToast({
        title: result.withdrawn
          ? 'Вы вышли после жеребьёвки (назначение сохранено)'
          : 'Вы вышли из игры',
      });
      if (!result.withdrawn) {
        navigate('/games');
      } else {
        await queryClient.invalidateQueries({ queryKey: ['games', id] });
      }
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось выйти',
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
      await queryClient.invalidateQueries({ queryKey: ['games', id] });
      pushToast({ title: 'Прогресс обновлён' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось обновить подарок',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (gameQuery.isLoading) {
    return <GiftLoader label="Загружаем игру…" />;
  }

  if (gameQuery.isError || !gameQuery.data) {
    return (
      <p className="status-error">
        {gameQuery.error?.message ?? 'Игра не найдена'}
      </p>
    );
  }

  const game = gameQuery.data;
  const invite = inviteQuery.data;
  const me = game.myMembership;
  const stage = hubStage(game.status);

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      pushToast({ title: `${label} скопирован` });
    } catch {
      pushToast({ tone: 'error', title: 'Не удалось скопировать' });
    }
  };

  const share = async () => {
    if (!invite) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: game.title,
          text: `Присоединяйся к Тайному Санте: ${game.title}`,
          url: invite.url,
        });
        return;
      } catch {
        // fall through to copy
      }
    }
    await copy(invite.url, 'Ссылка');
  };

  return (
    <section className={`hub-page hub-stage-${stage}`}>
      <header className="hub-header">
        <p className="eyebrow">{statusLabel(game.status)}</p>
        <h1 className="hub-title">{game.title}</h1>
        {game.description ? (
          <p className="hub-desc">{game.description}</p>
        ) : null}
      </header>

      {me?.withdrawnAt ? (
        <p className="status-error">
          Ты вышел после жеребьёвки. Назначение сохранено.
        </p>
      ) : null}

      {stage === 'recruiting' || stage === 'drawing' ? (
        <PreDrawStage
          game={game}
          invite={invite}
          onCopy={copy}
          onShare={() => void share()}
        />
      ) : null}

      {stage === 'preparing' ? (
        <PreparingStage
          game={game}
          giftPending={giftMutation.isPending}
          onGift={giftMutation.mutate}
        />
      ) : null}

      {stage === 'exchange' ? (
        <ExchangeStage
          game={game}
          giftPending={giftMutation.isPending}
          onGift={giftMutation.mutate}
        />
      ) : null}

      {stage === 'done' ? <DoneStage game={game} /> : null}

      <HubActions
        id={id}
        game={game}
        leavePending={leaveMutation.isPending}
        onLeave={() => {
          const afterDraw =
            game.status === 'PREPARING' || game.status === 'EXCHANGE';
          if (
            window.confirm(
              afterDraw
                ? 'Выйти после жеребьёвки? Назначение сохранится, перераспределения не будет.'
                : 'Выйти из игры?',
            )
          ) {
            leaveMutation.mutate();
          }
        }}
      />
    </section>
  );
}

function PreDrawStage({
  game,
  invite,
  onCopy,
  onShare,
}: {
  game: GameHub;
  invite: InvitePayload | undefined;
  onCopy: (value: string, label: string) => Promise<void>;
  onShare: () => void;
}) {
  const drawing = game.status === 'DRAWING';
  const wishesPct =
    game.counts.playing > 0
      ? Math.round((game.counts.wishesFilled / game.counts.playing) * 100)
      : 0;

  return (
    <div className="hub-stack">
      <div className="hub-countdown-panel">
        <BrandIcon name={drawing ? 'tree' : 'star'} size={36} />
        <p className="hub-countdown-label">
          {drawing ? 'Жеребьёвка прямо сейчас' : 'До жеребьёвки'}
        </p>
        <p className="type-numeric hub-countdown-value">
          {drawing ? '…' : formatCountdown(game.drawAt)}
        </p>
        <p className="muted">
          {formatDateTime(game.drawAt, game.timezone)} · бюджет{' '}
          {formatBudget(game.budget)}
        </p>
      </div>

      <div className="hub-company">
        <div className="hub-stat">
          <span className="type-numeric hub-stat-value">
            {game.counts.members}
          </span>
          <span className="hub-stat-label">в компании</span>
        </div>
        <div className="hub-stat">
          <span className="type-numeric hub-stat-value">
            {game.counts.playing}
          </span>
          <span className="hub-stat-label">играют</span>
        </div>
        <div className="hub-stat">
          <span className="type-numeric hub-stat-value">
            {game.counts.wishesFilled}/{game.counts.playing}
          </span>
          <span className="hub-stat-label">анкеты</span>
        </div>
      </div>

      <div className="hub-progress">
        <div className="hub-progress-top">
          <span>Пожелания</span>
          <span>{wishesPct}%</span>
        </div>
        <div className="hub-progress-track" aria-hidden>
          <div
            className="hub-progress-fill"
            style={{ width: `${wishesPct}%` }}
          />
        </div>
        {game.cta.needsWishes ? (
          <p className="hub-progress-hint">
            Твоя анкета ещё пустая — Санте будет проще с подсказками.
          </p>
        ) : game.myMembership?.profileCompleted ? (
          <p className="hub-progress-hint status-ok">Твоя анкета на месте.</p>
        ) : null}
      </div>

      {game.isOrganizer && invite ? (
        <InviteTicket
          compact
          invite={{
            title: game.title,
            description: game.description,
            memberCount: game.counts.members,
            budget: game.budget,
            drawAt: game.drawAt,
            giftDeadlineAt: game.giftDeadlineAt,
            exchangeAt: game.exchangeAt,
            timezone: game.timezone,
            rulesText: game.rulesText,
            code: invite.code,
            url: invite.url,
          }}
          actions={
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void onCopy(invite.url, 'Ссылка')}
              >
                Копировать ссылку
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void onCopy(invite.code, 'Код')}
              >
                Код
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onShare}
              >
                Поделиться
              </button>
            </>
          }
        />
      ) : null}

      {game.rulesText ? (
        <p className="hub-rules muted">Правила: {game.rulesText}</p>
      ) : null}
    </div>
  );
}

function PreparingStage({
  game,
  giftPending,
  onGift,
}: {
  game: GameHub;
  giftPending: boolean;
  onGift: (payload: {
    giftSelected?: boolean;
    giftReady?: boolean;
    giftGiven?: boolean;
    giftReceived?: boolean;
  }) => void;
}) {
  const me = game.myMembership;
  const sealed = Boolean(game.cta.canRevealRecipient);
  const revealed = Boolean(
    me?.hasRevealedRecipient || game.cta.canViewRecipient,
  );

  return (
    <div className="hub-stack">
      {sealed ? (
        <div className="hub-envelope-hero">
          <BrandIcon name="envelope" size={88} />
          <BrandIcon name="tree" size={40} className="hub-envelope-seal" />
          <h2 className="hub-envelope-title">Секретное письмо ждёт</h2>
          <p className="hub-desc">Никому ни слова — сначала открой конверт.</p>
          <Link className="btn btn-hero" to={`/games/${game.id}/recipient`}>
            Узнать, кому дарю
          </Link>
        </div>
      ) : null}

      {revealed && !sealed ? (
        <div className="hub-envelope-hero hub-envelope-open">
          <BrandIcon name="mask" size={56} />
          <h2 className="hub-envelope-title">Получатель уже открыт</h2>
          <p className="hub-desc">
            Можно свериться с пожеланиями и написать в чат.
          </p>
          <div className="actions" style={{ marginTop: 0 }}>
            <Link
              className="btn btn-primary"
              to={`/games/${game.id}/recipient`}
            >
              К получателю
            </Link>
            {game.cta.canOpenChats ? (
              <Link
                className="btn btn-secondary"
                to={`/games/${game.id}/chats`}
              >
                Чаты
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="hub-meta-row">
        <span>До дедлайна: {formatCountdown(game.giftDeadlineAt)}</span>
        <span>{formatBudget(game.budget)}</span>
        <span>
          Анкеты {game.counts.wishesFilled}/{game.counts.playing}
        </span>
      </div>

      {game.cta.canUpdateGift && me ? (
        <GiftProgress me={me} pending={giftPending} onGift={onGift} />
      ) : null}
    </div>
  );
}

function ExchangeStage({
  game,
  giftPending,
  onGift,
}: {
  game: GameHub;
  giftPending: boolean;
  onGift: (payload: {
    giftSelected?: boolean;
    giftReady?: boolean;
    giftGiven?: boolean;
    giftReceived?: boolean;
  }) => void;
}) {
  const me = game.myMembership;

  return (
    <div className="hub-stack">
      <div className="hub-countdown-panel hub-exchange-panel">
        <BrandIcon name="gift" size={40} />
        <p className="hub-countdown-label">День вручения</p>
        <p className="type-numeric hub-countdown-value">
          {formatCountdown(game.exchangeAt)}
        </p>
        <p className="muted">
          {formatDateTime(game.exchangeAt, game.timezone)}
        </p>
      </div>

      {game.cta.canUpdateGift && me ? (
        <GiftProgress me={me} pending={giftPending} onGift={onGift} />
      ) : null}

      <div className="actions" style={{ marginTop: 0 }}>
        {game.cta.canViewRecipient ? (
          <Link className="btn btn-primary" to={`/games/${game.id}/recipient`}>
            Получатель
          </Link>
        ) : null}
        {game.cta.canOpenChats ? (
          <Link className="btn btn-secondary" to={`/games/${game.id}/chats`}>
            Чаты
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function DoneStage({ game }: { game: GameHub }) {
  const cancelled = game.status === 'CANCELLED';
  return (
    <div className="hub-stack">
      <div className="hub-done">
        <BrandIcon name={cancelled ? 'mask' : 'star'} size={56} />
        <h2 className="hub-envelope-title">
          {cancelled ? 'Операция свёрнута' : 'Миссия выполнена'}
        </h2>
        <p className="hub-desc">
          {cancelled
            ? 'Игра отменена. История участия сохранена в архиве.'
            : 'Праздник состоялся. Чаты ещё можно перечитать.'}
        </p>
        {game.cta.canOpenChats ? (
          <Link className="btn btn-secondary" to={`/games/${game.id}/chats`}>
            К чатам
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function GiftProgress({
  me,
  pending,
  onGift,
}: {
  me: NonNullable<GameHub['myMembership']>;
  pending: boolean;
  onGift: (payload: {
    giftSelected?: boolean;
    giftReady?: boolean;
    giftGiven?: boolean;
    giftReceived?: boolean;
  }) => void;
}) {
  const steps = [
    me.giftSelectedAt ? 'выбран' : null,
    me.giftReadyAt ? 'готов' : null,
    me.giftGivenAt ? 'вручён' : null,
    me.giftReceivedAt ? 'свой получен' : null,
  ].filter(Boolean);

  return (
    <div className="hub-gift">
      <p className="invite-card-kicker">Мой подарок</p>
      <p className="muted">
        {steps.length ? steps.join(' · ') : 'ещё без отметок'}
      </p>
      <div className="actions" style={{ marginTop: 0 }}>
        {!me.giftSelectedAt ? (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={() => onGift({ giftSelected: true })}
          >
            Отметить: выбрал
          </button>
        ) : null}
        {!me.giftReadyAt ? (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={() => onGift({ giftReady: true })}
          >
            Отметить: подарок готов
          </button>
        ) : null}
        {!me.giftGivenAt ? (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={() => onGift({ giftGiven: true })}
          >
            Отметить: подарил
          </button>
        ) : null}
        {!me.giftReceivedAt ? (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={() => onGift({ giftReceived: true })}
          >
            Отметить: получил
          </button>
        ) : null}
      </div>
    </div>
  );
}

function HubActions({
  id,
  game,
  leavePending,
  onLeave,
}: {
  id: string;
  game: GameHub;
  leavePending: boolean;
  onLeave: () => void;
}) {
  const stage = hubStage(game.status);
  const showReveal = game.cta.canRevealRecipient && stage !== 'preparing';
  // preparing stage already has hero CTA for reveal

  return (
    <div className="hub-actions">
      {showReveal ? (
        <Link className="btn btn-hero" to={`/games/${id}/recipient`}>
          Открыть конверт
        </Link>
      ) : null}
      {game.cta.canStartDraw ? (
        <Link className="btn btn-hero" to={`/games/${id}/manage`}>
          Запустить жеребьёвку
        </Link>
      ) : null}
      {game.cta.canFillWishes ? (
        <Link
          className={
            game.cta.needsWishes ? 'btn btn-primary' : 'btn btn-secondary'
          }
          to={`/games/${id}/wishes`}
        >
          {game.cta.needsWishes ? 'Заполнить пожелания' : 'Мои пожелания'}
        </Link>
      ) : null}
      {game.cta.canViewRecipient &&
      stage !== 'preparing' &&
      stage !== 'exchange' ? (
        <Link className="btn btn-primary" to={`/games/${id}/recipient`}>
          Мой получатель
        </Link>
      ) : null}
      {game.cta.canOpenChats &&
      stage !== 'preparing' &&
      stage !== 'exchange' &&
      stage !== 'done' ? (
        <Link className="btn btn-secondary" to={`/games/${id}/chats`}>
          Чаты
        </Link>
      ) : null}
      {game.cta.canManage ? (
        <Link className="btn btn-secondary" to={`/games/${id}/manage`}>
          Управление
        </Link>
      ) : null}
      {game.isOrganizer ? (
        <Link className="btn btn-tertiary" to={`/games/${id}/settings`}>
          Настройки
        </Link>
      ) : null}
      {game.cta.canLeave ? (
        <button
          type="button"
          className="btn btn-danger"
          disabled={leavePending}
          onClick={onLeave}
        >
          Выйти из игры
        </button>
      ) : null}
      <Link className="btn btn-tertiary" to="/games">
        К списку
      </Link>
    </div>
  );
}

function hubStage(status: string) {
  switch (status) {
    case 'RECRUITING':
      return 'recruiting';
    case 'DRAWING':
      return 'drawing';
    case 'PREPARING':
      return 'preparing';
    case 'EXCHANGE':
      return 'exchange';
    case 'COMPLETED':
    case 'CANCELLED':
      return 'done';
    default:
      return 'recruiting';
  }
}

function statusLabel(status: string) {
  const map: Record<string, string> = {
    RECRUITING: 'Набор участников',
    DRAWING: 'Идёт жеребьёвка',
    PREPARING: 'Подготовка подарков',
    EXCHANGE: 'Вручение',
    COMPLETED: 'Завершена',
    CANCELLED: 'Отменена',
  };
  return map[status] ?? status;
}
