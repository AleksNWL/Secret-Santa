import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { useMe } from '@/features/auth/use-me';
import { listGames } from '@/features/games/api';
import { formatBudget, formatDateTime } from '@/shared/lib/dates';

export function GamesPage() {
  const [searchParams] = useSearchParams();
  const filter = searchParams.get('filter') === 'archived' ? 'archived' : 'active';
  const meQuery = useMe();
  const gamesQuery = useQuery({
    queryKey: ['games', filter],
    queryFn: () => listGames(filter),
  });

  const name = meQuery.data?.displayName ?? 'друг';
  const games = gamesQuery.data ?? [];
  const showingArchived = filter === 'archived';

  return (
    <section className="hero">
      <div className="page-heading">
        <div>
          <h1>Привет, {name}</h1>
          <p className="lede">
            {showingArchived
              ? 'Завершённые и отменённые игры.'
              : 'Ваши активные игры Тайного Санты.'}
          </p>
        </div>
        <div className="actions" style={{ marginTop: 0 }}>
          <Link className="btn btn-primary" to="/games/create">
            Создать игру
          </Link>
          <Link className="btn btn-secondary" to="/join">
            Присоединиться
          </Link>
        </div>
      </div>

      <p className="nav" style={{ marginBottom: '1.5rem' }}>
        <Link to="/games" className={!showingArchived ? 'active' : undefined}>
          Активные
        </Link>
        <Link
          to="/games?filter=archived"
          className={showingArchived ? 'active' : undefined}
        >
          Завершённые
        </Link>
      </p>

      {gamesQuery.isLoading ? <p className="lede">Загружаем игры…</p> : null}

      {gamesQuery.isError ? (
        <p className="status-error">{gamesQuery.error.message}</p>
      ) : null}

      {!gamesQuery.isLoading && games.length === 0 ? (
        <div className="status-block">
          <p>
            {showingArchived
              ? 'Пока нет завершённых игр.'
              : 'Пока нет активных игр. Создайте свою или вступите по коду/ссылке.'}
          </p>
        </div>
      ) : null}

      <ul className="game-list">
        {games.map((game) => (
          <li key={game.id}>
            <Link className="game-card" to={`/games/${game.id}`}>
              <div className="game-card-top">
                <strong>{game.title}</strong>
                <span className="badge">{statusLabel(game.status)}</span>
              </div>
              <p>
                Жеребьёвка: {formatDateTime(game.drawAt, game.timezone)} ·{' '}
                {game.memberCount} уч. · {formatBudget(game.budget)}
              </p>
              <p className="muted">
                {game.isOrganizer ? 'Вы организатор' : 'Участник'}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function statusLabel(status: string) {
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
