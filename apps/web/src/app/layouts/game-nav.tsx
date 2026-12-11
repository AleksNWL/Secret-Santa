import { NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getGame } from '@/features/games/api';

type GameNavProps = {
  gameId: string;
};

export function GameNav({ gameId }: GameNavProps) {
  const gameQuery = useQuery({
    queryKey: ['games', gameId],
    queryFn: () => getGame(gameId),
    enabled: Boolean(gameId),
  });

  const canManage = Boolean(gameQuery.data?.isOrganizer);

  return (
    <nav className="game-nav" aria-label="Навигация по игре">
      <NavLink to={`/games/${gameId}`} end className="game-nav-link">
        Обзор
      </NavLink>
      <NavLink to={`/games/${gameId}/wishes`} className="game-nav-link">
        Пожелания
      </NavLink>
      <NavLink to={`/games/${gameId}/chats`} className="game-nav-link">
        Чаты
      </NavLink>
      <NavLink to={`/games/${gameId}/recipient`} className="game-nav-link">
        Конверт
      </NavLink>
      {canManage ? (
        <NavLink to={`/games/${gameId}/manage`} className="game-nav-link">
          Управление
        </NavLink>
      ) : null}
    </nav>
  );
}
