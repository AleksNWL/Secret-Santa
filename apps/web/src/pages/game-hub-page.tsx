import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  getGame,
  getInvitation,
  leaveGame,
  updateGift,
} from '@/features/games/api';
import { formatBudget, formatDateTime } from '@/shared/lib/dates';
import { useToast } from '@/shared/ui/toast-context';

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
    return <p className="lede">Загружаем игру…</p>;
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
    <section className="hero">
      <p className="eyebrow">{statusLabel(game.status)}</p>
      <h1>{game.title}</h1>
      {game.description ? <p className="lede">{game.description}</p> : null}

      <div className="status-block stack-gap">
        <p>
          Участников: <strong>{game.counts.members}</strong> · играют:{' '}
          <strong>{game.counts.playing}</strong> · анкеты:{' '}
          <strong>
            {game.counts.wishesFilled}/{game.counts.playing}
          </strong>
        </p>
        <p>Бюджет: {formatBudget(game.budget)}</p>
        <p>Жеребьёвка: {formatDateTime(game.drawAt, game.timezone)}</p>
        <p>
          Подготовка до: {formatDateTime(game.giftDeadlineAt, game.timezone)}
        </p>
        <p>Вручение: {formatDateTime(game.exchangeAt, game.timezone)}</p>
        {game.rulesText ? <p>Правила: {game.rulesText}</p> : null}
        {game.cta.needsWishes ? (
          <p className="status-error">Заполните пожелания — Санте будет проще.</p>
        ) : null}
        {me?.profileCompleted ? (
          <p className="status-ok">Ваша анкета сохранена.</p>
        ) : null}
        {me?.withdrawnAt ? (
          <p className="status-error">
            Вы вышли после жеребьёвки. Назначение сохранено.
          </p>
        ) : null}
        {game.status === 'DRAWING' ? (
          <p className="status-ok">Идёт жеребьёвка — подождите немного.</p>
        ) : null}
        {game.status === 'PREPARING' && !me?.hasRevealedRecipient ? (
          <p className="status-ok">
            Жеребьёвка завершена. Откройте конверт, чтобы узнать получателя.
          </p>
        ) : null}
        {me?.hasRevealedRecipient ? (
          <p className="status-ok">Получатель уже открыт.</p>
        ) : null}
        {game.status === 'EXCHANGE' ? (
          <p className="status-ok">Идёт этап вручения подарков.</p>
        ) : null}
        {game.status === 'COMPLETED' ? (
          <p className="status-ok">Игра завершена. Чаты доступны для чтения.</p>
        ) : null}
      </div>

      {game.cta.canUpdateGift && me ? (
        <div className="status-block stack-gap">
          <p>
            <strong>Мой подарок</strong>
          </p>
          <p className="muted">
            {[
              me.giftSelectedAt ? 'выбран' : null,
              me.giftReadyAt ? 'готов' : null,
              me.giftGivenAt ? 'вручён' : null,
              me.giftReceivedAt ? 'свой получен' : null,
            ]
              .filter(Boolean)
              .join(' · ') || 'ещё без отметок'}
          </p>
          <div className="actions" style={{ marginTop: 0 }}>
            {!me.giftSelectedAt ? (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={giftMutation.isPending}
                onClick={() => giftMutation.mutate({ giftSelected: true })}
              >
                Выбрал
              </button>
            ) : null}
            {!me.giftReadyAt ? (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={giftMutation.isPending}
                onClick={() => giftMutation.mutate({ giftReady: true })}
              >
                Готов
              </button>
            ) : null}
            {!me.giftGivenAt ? (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={giftMutation.isPending}
                onClick={() => giftMutation.mutate({ giftGiven: true })}
              >
                Подарил
              </button>
            ) : null}
            {!me.giftReceivedAt ? (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={giftMutation.isPending}
                onClick={() => giftMutation.mutate({ giftReceived: true })}
              >
                Получил
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {game.isOrganizer && invite ? (
        <div className="status-block stack-gap">
          <p>
            <strong>Приглашение</strong>
          </p>
          <p className="mono">Код: {invite.code}</p>
          <p className="mono">{invite.url}</p>
          <div className="actions" style={{ marginTop: 0 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void copy(invite.url, 'Ссылка')}
            >
              Копировать ссылку
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void copy(invite.code, 'Код')}
            >
              Копировать код
            </button>
            <button type="button" className="btn btn-primary" onClick={() => void share()}>
              Поделиться
            </button>
          </div>
        </div>
      ) : null}

      <div className="actions">
        {game.cta.canRevealRecipient ? (
          <Link className="btn btn-primary" to={`/games/${id}/recipient`}>
            Открыть конверт
          </Link>
        ) : null}
        {game.cta.canViewRecipient ? (
          <Link className="btn btn-primary" to={`/games/${id}/recipient`}>
            Мой получатель
          </Link>
        ) : null}
        {game.cta.canOpenChats ? (
          <Link className="btn btn-secondary" to={`/games/${id}/chats`}>
            Чаты
          </Link>
        ) : null}
        {game.cta.canStartDraw ? (
          <Link className="btn btn-primary" to={`/games/${id}/manage`}>
            Запустить жеребьёвку
          </Link>
        ) : null}
        {game.cta.canFillWishes ? (
          <Link className="btn btn-secondary" to={`/games/${id}/wishes`}>
            {game.cta.needsWishes ? 'Заполнить пожелания' : 'Мои пожелания'}
          </Link>
        ) : null}
        {game.cta.canManage ? (
          <Link className="btn btn-secondary" to={`/games/${id}/manage`}>
            Управление
          </Link>
        ) : null}
        {game.isOrganizer ? (
          <Link className="btn btn-secondary" to={`/games/${id}/settings`}>
            Настройки
          </Link>
        ) : null}
        {game.cta.canLeave ? (
          <button
            type="button"
            className="btn btn-danger"
            disabled={leaveMutation.isPending}
            onClick={() => {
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
          >
            Выйти из игры
          </button>
        ) : null}
        <Link className="btn btn-secondary" to="/games">
          К списку
        </Link>
      </div>
    </section>
  );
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
