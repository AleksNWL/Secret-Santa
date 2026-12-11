import { GiftLoader } from '@/shared/ui/gift-loader';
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
import { BrandIcon } from '@/shared/ui/brand-icons';
import { InviteTicket } from '@/shared/ui/invite-ticket';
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
    return <GiftLoader label="Загружаем панель…" />;
  }

  if (!gameQuery.data?.isOrganizer) {
    return (
      <section className="flow-page page-enter">
        <div className="empty-state">
          <BrandIcon name="tree" size={40} />
          <h1 className="empty-state-title">Только для организатора</h1>
          <p>Эта панель скрыта от участников — и правильно.</p>
          <Link className="btn btn-secondary" to={`/games/${id}`}>
            К игре
          </Link>
        </div>
      </section>
    );
  }

  const game = gameQuery.data;
  const overview = overviewQuery.data;
  const members = overview?.members ?? [];
  const agg = overview?.aggregate;
  const invite = inviteQuery.data;

  return (
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="tree" size={40} />
        <p className="eyebrow">Штаб операции</p>
        <h1 className="hub-title">Управление</h1>
        <p className="hub-desc">{game.title}</p>
      </div>

      {agg ? (
        <div className="manage-stats">
          <div className="manage-stat">
            <span className="type-numeric manage-stat-value">
              {agg.members}
            </span>
            <span className="manage-stat-label">участники</span>
          </div>
          <div className="manage-stat">
            <span className="type-numeric manage-stat-value">
              {agg.playing}
            </span>
            <span className="manage-stat-label">играют</span>
          </div>
          <div className="manage-stat">
            <span className="type-numeric manage-stat-value">
              {agg.wishesFilled}/{agg.playing}
            </span>
            <span className="manage-stat-label">анкеты</span>
          </div>
          <div className="manage-stat">
            <span className="type-numeric manage-stat-value">
              {agg.revealed}
            </span>
            <span className="manage-stat-label">открыли</span>
          </div>
          <div className="manage-stat">
            <span className="type-numeric manage-stat-value">
              {agg.giftReady}
            </span>
            <span className="manage-stat-label">готово</span>
          </div>
          <div className="manage-stat">
            <span className="type-numeric manage-stat-value">
              {agg.giftGiven}
            </span>
            <span className="manage-stat-label">вручили</span>
          </div>
        </div>
      ) : null}

      {invite ? (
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
            code: invite.code,
            url: invite.url,
          }}
          actions={
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void navigator.clipboard.writeText(invite.url)}
            >
              Копировать ссылку
            </button>
          }
        />
      ) : null}

      <div className="manage-roster">
        <h2 className="section-title">Состав</h2>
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
      </div>

      <div className="manage-actions actions">
        {game.cta.canStartDraw ? (
          <button
            type="button"
            className="btn btn-hero"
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
        <Link className="btn btn-tertiary" to={`/games/${id}`}>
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
