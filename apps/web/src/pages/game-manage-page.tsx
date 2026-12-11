import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  cancelGame,
  completeGame,
  getGame,
  getInvitation,
  getManageOverview,
  removeMember,
  sendOrgReminder,
  startDraw,
  startExchange,
} from '@/features/games/api';
import { useToast } from '@/shared/ui/toast-context';

export function GameManagePage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const gameQuery = useQuery({
    queryKey: ['games', id],
    queryFn: () => getGame(id),
    enabled: Boolean(id),
  });

  const overviewQuery = useQuery({
    queryKey: ['games', id, 'manage', 'overview'],
    queryFn: () => getManageOverview(id),
    enabled: Boolean(id) && Boolean(gameQuery.data?.isOrganizer),
  });

  const inviteQuery = useQuery({
    queryKey: ['games', id, 'invitation'],
    queryFn: () => getInvitation(id),
    enabled: Boolean(id) && gameQuery.data?.status === 'RECRUITING',
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['games', id] }),
      queryClient.invalidateQueries({ queryKey: ['games', id, 'manage'] }),
      queryClient.invalidateQueries({ queryKey: ['games'] }),
    ]);
  };

  const removeMutation = useMutation({
    mutationFn: (memberId: string) => removeMember(id, memberId),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Участник удалён' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось удалить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const drawMutation = useMutation({
    mutationFn: () => startDraw(id),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Жеребьёвка завершена' });
      navigate(`/games/${id}`);
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось запустить жеребьёвку',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const exchangeMutation = useMutation({
    mutationFn: () => startExchange(id),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Этап вручения начат' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось начать вручение',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const completeMutation = useMutation({
    mutationFn: () => completeGame(id),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Игра завершена' });
      navigate(`/games/${id}`);
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось завершить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const remindMutation = useMutation({
    mutationFn: () =>
      sendOrgReminder(id, 'Не забудьте про подготовку подарков и чаты.'),
    onSuccess: async (result) => {
      await invalidate();
      pushToast({ title: `Напоминание отправлено (${result.notified})` });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось напомнить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelGame(id),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Игра отменена' });
      navigate(`/games/${id}`);
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось отменить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (gameQuery.isLoading || overviewQuery.isLoading) {
    return <p className="lede">Загружаем панель…</p>;
  }

  if (!gameQuery.data?.isOrganizer) {
    return <p className="status-error">Доступно только организатору</p>;
  }

  const game = gameQuery.data;
  const overview = overviewQuery.data;
  const members = overview?.members ?? [];
  const agg = overview?.aggregate;
  const invite = inviteQuery.data;

  return (
    <section className="hero">
      <h1>Управление</h1>
      <p className="lede">{game.title}</p>

      {agg ? (
        <div className="status-block stack-gap">
          <p>
            Участники: <strong>{agg.members}</strong> · играют:{' '}
            <strong>{agg.playing}</strong> · анкеты:{' '}
            <strong>
              {agg.wishesFilled}/{agg.playing}
            </strong>
          </p>
          <p>
            Открыли получателя: <strong>{agg.revealed}</strong> · выбрали подарок:{' '}
            <strong>{agg.giftSelected}</strong> · готово:{' '}
            <strong>{agg.giftReady}</strong>
          </p>
          <p>
            Вручили: <strong>{agg.giftGiven}</strong> · получили:{' '}
            <strong>{agg.giftReceived}</strong>
            {agg.withdrawn ? (
              <>
                {' '}
                · вышли после жеребьёвки: <strong>{agg.withdrawn}</strong>
              </>
            ) : null}
          </p>
        </div>
      ) : null}

      {invite ? (
        <div className="status-block stack-gap">
          <p>
            Приглашение: <span className="mono">{invite.code}</span>
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void navigator.clipboard.writeText(invite.url)}
          >
            Копировать ссылку
          </button>
        </div>
      ) : null}

      <ul className="member-list">
        {members.map((member) => (
          <li key={member.id} className="member-row">
            <div>
              <strong>{member.displayName}</strong>
              <p className="muted">
                {member.role === 'ORGANIZER' ? 'Организатор' : 'Участник'}
                {member.isPlaying ? '' : ' · не играет'}
                {member.profileCompleted ? ' · анкета' : ' · без анкеты'}
                {member.hasRevealedRecipient ? ' · открыл' : ''}
                {member.giftSelected ? ' · выбрал' : ''}
                {member.giftReady ? ' · готов' : ''}
                {member.giftGiven ? ' · вручил' : ''}
                {member.giftReceived ? ' · получил' : ''}
                {member.withdrawn ? ' · вышел' : ''}
              </p>
            </div>
            {member.role !== 'ORGANIZER' && game.status === 'RECRUITING' ? (
              <button
                type="button"
                className="btn btn-danger"
                disabled={removeMutation.isPending}
                onClick={() => removeMutation.mutate(member.id)}
              >
                Удалить
              </button>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="actions">
        {game.cta.canStartDraw ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={drawMutation.isPending}
            onClick={() => {
              if (
                window.confirm(
                  `Запустить жеребьёвку для ${game.counts.playing} участников? После этого приглашения закроются.`,
                )
              ) {
                drawMutation.mutate();
              }
            }}
          >
            {drawMutation.isPending ? 'Жеребьёвка…' : 'Запустить жеребьёвку'}
          </button>
        ) : null}
        {game.cta.canStartExchange ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={exchangeMutation.isPending}
            onClick={() => {
              if (window.confirm('Начать этап вручения досрочно?')) {
                exchangeMutation.mutate();
              }
            }}
          >
            Начать вручение
          </button>
        ) : null}
        {game.cta.canCompleteGame ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={completeMutation.isPending}
            onClick={() => {
              if (
                window.confirm(
                  'Завершить игру? Чаты станут только для чтения, прогресс подарков закроется.',
                )
              ) {
                completeMutation.mutate();
              }
            }}
          >
            Завершить игру
          </button>
        ) : null}
        {game.cta.canSendReminder ? (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={remindMutation.isPending}
            onClick={() => remindMutation.mutate()}
          >
            Напомнить участникам
          </button>
        ) : null}
        <Link className="btn btn-secondary" to={`/games/${id}/settings`}>
          Настройки
        </Link>
        <Link className="btn btn-secondary" to={`/games/${id}`}>
          К игре
        </Link>
        {game.cta.canCancelGame ? (
          <button
            type="button"
            className="btn btn-danger"
            disabled={cancelMutation.isPending}
            onClick={() => {
              const afterDraw = game.status === 'PREPARING';
              if (
                window.confirm(
                  afterDraw
                    ? 'Отменить игру после жеребьёвки? Назначения сохранятся, чаты закроются.'
                    : 'Отменить игру? Приглашения перестанут работать.',
                )
              ) {
                cancelMutation.mutate();
              }
            }}
          >
            Отменить игру
          </button>
        ) : null}
      </div>
    </section>
  );
}
