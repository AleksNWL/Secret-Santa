import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useMe } from '@/features/auth/use-me';
import { listGames } from '@/features/games/api';
import { formatBudget, formatDateTime } from '@/shared/lib/dates';

export function GamesPage() {
  const meQuery = useMe();
  const gamesQuery = useQuery({
    queryKey: ['games', 'active'],
    queryFn: () => listGames('active'),
  });

  const name = meQuery.data?.displayName ?? 'друг';
  const games = gamesQuery.data ?? [];

  return (
    <section className="hero">
      <div className="page-heading">
        <div>
          <h1>Привет, {name}</h1>
          <p className="lede">Ваши активные игры Тайного Санты.</p>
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

      {gamesQuery.isLoading ? <p className="lede">Загружаем игры…</p> : null}

      {gamesQuery.isError ? (
        <p className="status-error">{gamesQuery.error.message}</p>
      ) : null}

      {!gamesQuery.isLoading && games.length === 0 ? (
        <div className="status-block">
          <p>
            Пока нет активных игр. Создайте свою или вступите по коду/ссылке.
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

      <p className="muted">
        <Link to="/games?filter=archived">Завершённые игры</Link> появятся здесь
        позже как отдельный фильтр — API уже поддерживает `archived`.
      </p>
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
