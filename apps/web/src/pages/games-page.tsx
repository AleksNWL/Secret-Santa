import { GiftLoader } from '@/shared/ui/gift-loader';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { useMe } from '@/features/auth/use-me';
import { listGames } from '@/features/games/api';
import type { GameListItem, GameStatus } from '@/features/games/types';
import {
  formatBudget,
  formatCountdown,
  formatDateTime,
} from '@/shared/lib/dates';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { HolidayOrnaments } from '@/shared/ui/holiday-ornaments';

export function GamesPage() {
  const [searchParams] = useSearchParams();
  const filter =
    searchParams.get('filter') === 'archived' ? 'archived' : 'active';
  const meQuery = useMe();
  const gamesQuery = useQuery({
    queryKey: ['games', filter],
    queryFn: () => listGames(filter),
  });

  const name = meQuery.data?.displayName ?? 'друг';
  const games = gamesQuery.data ?? [];
  const showingArchived = filter === 'archived';
  const isEmpty = !gamesQuery.isLoading && games.length === 0;

  return (
    <section
      className={`home-page${showingArchived ? ' home-page-archive' : ''}`}
    >
      <header className="home-hero">
        <HolidayOrnaments />
        <p className="eyebrow">
          {showingArchived ? 'Архив миссий' : 'Твои игры'}
        </p>
        <h1 className="home-title">
          {showingArchived ? 'Уже отгремело' : `Привет, ${name}`}
        </h1>
        <p className="home-lede">
          {showingArchived
            ? 'Завершённые и отменённые игры — без суеты.'
            : isEmpty
              ? 'Собери своих. Запусти жеребьёвку. Сохрани интригу.'
              : 'Ближайшие секреты и то, что ждёт внимания.'}
        </p>

        {!showingArchived ? (
          <div className="home-cta">
            <Link className="btn btn-hero" to="/games/create">
              Создать игру
            </Link>
            <Link className="btn btn-secondary" to="/join">
              Есть код
            </Link>
          </div>
        ) : null}
      </header>

      <nav className="home-tabs" aria-label="Фильтр игр">
        <Link
          to="/games"
          className={!showingArchived ? 'home-tab active' : 'home-tab'}
        >
          Активные
        </Link>
        <Link
          to="/games?filter=archived"
          className={showingArchived ? 'home-tab active' : 'home-tab'}
        >
          Завершённые
        </Link>
      </nav>

      {gamesQuery.isLoading ? <GiftLoader label="Загружаем игры…" /> : null}

      {gamesQuery.isError ? (
        <p className="status-error">{gamesQuery.error.message}</p>
      ) : null}

      {isEmpty && !showingArchived ? <HomeEmptyWelcome /> : null}

      {isEmpty && showingArchived ? (
        <div className="empty-state">
          <BrandIcon name="star" size={48} title="Архив пуст" />
          <p className="empty-state-title">Архив пока молчит</p>
          <p>Завершённые игры появятся здесь.</p>
          <Link className="btn btn-secondary" to="/games">
            К активным
          </Link>
        </div>
      ) : null}

      {!isEmpty ? (
        <ul className="invite-list">
          {games.map((game) => (
            <li key={game.id}>
              <GameInviteCard game={game} archived={showingArchived} />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function HomeEmptyWelcome() {
  return (
    <div className="home-empty">
      <div className="home-empty-lead">
        <BrandIcon name="mask" size={56} title="Нет активных игр" />
        <p className="empty-state-title">Операция ещё не началась</p>
        <p>
          Создай игру для компании или вступи по коду — дальше Тайный Санта
          возьмёт интригу на себя.
        </p>
      </div>

      <ol className="home-steps" aria-label="Как это работает">
        <li>
          <BrandIcon name="gift" size={28} />
          <div>
            <strong>Собери своих</strong>
            <span>Создай игру и разошли приглашение</span>
          </div>
        </li>
        <li>
          <BrandIcon name="envelope" size={28} />
          <div>
            <strong>Жеребьёвка</strong>
            <span>Конверты появятся сами — без спойлеров</span>
          </div>
        </li>
        <li>
          <BrandIcon name="tree" size={28} />
          <div>
            <strong>Секрет до праздника</strong>
            <span>Пожелания, чаты и вручение в одном месте</span>
          </div>
        </li>
      </ol>
    </div>
  );
}

function GameInviteCard({
  game,
  archived,
}: {
  game: GameListItem;
  archived: boolean;
}) {
  const event = nextEvent(game);
  const attention = attentionFor(game.status, archived);

  return (
    <Link
      className={`invite-card${archived ? ' invite-card-archive' : ''}${attention ? ' invite-card-attention' : ''}`}
      to={`/games/${game.id}`}
    >
      <div className="invite-card-top">
        <p className="invite-card-kicker">
          {game.isOrganizer ? 'Ты организатор' : 'Ты в игре'}
        </p>
        <span
          className={`badge${attention ? ' badge-attention' : archived ? ' badge-muted' : ''}`}
        >
          {statusLabel(game.status)}
        </span>
      </div>

      <h2 className="invite-card-title">{game.title}</h2>

      {!archived && event ? (
        <p className="invite-card-countdown">
          <span className="type-numeric invite-card-count">
            {event.countdown}
          </span>
          <span className="invite-card-count-label">{event.label}</span>
        </p>
      ) : null}

      <div className="invite-card-meta">
        <span>{game.memberCount} уч.</span>
        <span>{formatBudget(game.budget)}</span>
        <span>
          {formatDateTime(event?.at ?? game.exchangeAt, game.timezone)}
        </span>
      </div>

      {attention ? <p className="invite-card-hint">{attention}</p> : null}
    </Link>
  );
}

function statusLabel(status: GameStatus) {
  switch (status) {
    case 'RECRUITING':
      return 'Набор';
    case 'DRAWING':
      return 'Жеребьёвка';
    case 'PREPARING':
      return 'Подготовка';
    case 'EXCHANGE':
      return 'Вручение';
    case 'COMPLETED':
      return 'Завершена';
    case 'CANCELLED':
      return 'Отменена';
    default:
      return status;
  }
}

function attentionFor(status: GameStatus, archived: boolean): string | null {
  if (archived) return null;
  switch (status) {
    case 'DRAWING':
      return 'Жеребьёвка уже идёт — загляни';
    case 'PREPARING':
      return 'Кажется, у тебя есть секретное письмо';
    case 'EXCHANGE':
      return 'Время вручения — не пропусти';
    case 'RECRUITING':
      return 'Зови друзей, пока набор открыт';
    default:
      return null;
  }
}

function nextEvent(game: GameListItem): {
  at: string;
  label: string;
  countdown: string;
} {
  const now = Date.now();
  const pick =
    game.status === 'EXCHANGE' ||
    game.status === 'COMPLETED' ||
    game.status === 'CANCELLED'
      ? { at: game.exchangeAt, label: 'к вручению' }
      : game.status === 'PREPARING'
        ? { at: game.giftDeadlineAt, label: 'до дедлайна подарка' }
        : { at: game.drawAt, label: 'до жеребьёвки' };

  return {
    ...pick,
    countdown: formatCountdown(pick.at, now),
  };
}
