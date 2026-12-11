import { useQuery } from '@tanstack/react-query';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { GameNav } from '@/app/layouts/game-nav';
import { useMe } from '@/features/auth/use-me';
import { getUnreadCount } from '@/features/notifications/api';
import { resolveAvatarUrl } from '@/shared/lib/avatar';
import { ThemeToggle } from '@/shared/ui/theme-toggle';
import { Snowfall } from '@/shared/ui/snowfall';

function useGameRouteId(pathname: string): string | null {
  const match = pathname.match(/^\/games\/(?!create(?:\/|$))([^/]+)/);
  return match?.[1] ?? null;
}

export function AppShell() {
  const location = useLocation();
  const meQuery = useMe();
  const authed = meQuery.isSuccess && Boolean(meQuery.data);
  const userAvatar = resolveAvatarUrl(meQuery.data?.avatarUrl);
  const gameId = useGameRouteId(location.pathname);
  const inGame = Boolean(gameId);
  const isAuthPage = location.pathname === '/auth';

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: getUnreadCount,
    enabled: authed,
    refetchInterval: 30_000,
  });

  const unread = unreadQuery.data?.count ?? 0;

  return (
    <div
      className={`app-shell${authed ? ' app-shell-authed' : ''}${inGame ? ' app-shell-game' : ''}${isAuthPage ? ' app-shell-auth' : ''}`}
    >
      <Snowfall />
      <a className="skip-link" href="#main">
        К содержимому
      </a>

      {authed ? (
        <aside className="app-rail" aria-label="Основная навигация">
          <Link to="/games" className="rail-brand" title="Тайный Санта">
            <img
              className="brand-mark"
              src="/logo.png"
              alt=""
              width={40}
              height={40}
            />
            <span className="rail-brand-text">
              Тайный Санта
              <span className="brand-season">Никому ни слова</span>
            </span>
          </Link>

          <nav className="rail-nav">
            <NavLink to="/games" end className="rail-link">
              Игры
            </NavLink>
            <NavLink to="/games/create" className="rail-link">
              Создать
            </NavLink>
            <NavLink to="/join" className="rail-link">
              Код
            </NavLink>
            <NavLink to="/notifications" className="rail-link rail-link-notify">
              Уведомления
              {unread > 0 ? (
                <span
                  className="nav-badge badge-pulse"
                  aria-label={`${unread} непрочитанных`}
                >
                  {unread}
                </span>
              ) : null}
            </NavLink>
            <NavLink to="/profile" className="rail-link rail-link-profile">
              {userAvatar ? (
                <img
                  className="brand-mark-user"
                  src={userAvatar}
                  alt=""
                  width={28}
                  height={28}
                />
              ) : null}
              Профиль
            </NavLink>
          </nav>

          <div className="rail-footer">
            <ThemeToggle />
            <div className="rail-legal">
              <Link to="/privacy">Конфиденциальность</Link>
              <Link to="/terms">Соглашение</Link>
            </div>
          </div>
        </aside>
      ) : null}

      <div className="app-frame">
        <header className="app-topbar">
          <Link
            to={authed ? '/games' : '/auth'}
            className="brand-link topbar-brand"
          >
            <img
              className="brand-mark"
              src="/logo.png"
              alt=""
              width={40}
              height={40}
            />
            <p className="brand">
              Тайный Санта
              <span className="brand-season">Никому ни слова</span>
            </p>
          </Link>
          <div className="topbar-actions">
            {!authed ? (
              <nav className="nav" aria-label="Гостевая навигация">
                <NavLink to="/auth">Вход</NavLink>
              </nav>
            ) : null}
            <div className="topbar-theme">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {inGame && authed && gameId ? <GameNav gameId={gameId} /> : null}

        <main id="main" className="app-main page-enter" tabIndex={-1}>
          <Outlet />
        </main>

        <footer className="app-footer">
          <p className="footer-season" aria-hidden>
            Секреты · подарки · интрига
          </p>
          <Link to="/privacy">Конфиденциальность</Link>
          <Link to="/terms">Соглашение</Link>
        </footer>
      </div>

      {authed ? (
        <nav className="bottom-nav" aria-label="Мобильная навигация">
          <NavLink to="/games" end className="bottom-nav-link">
            <span className="bottom-nav-label">Игры</span>
          </NavLink>
          <NavLink to="/games/create" className="bottom-nav-link">
            <span className="bottom-nav-label">Создать</span>
          </NavLink>
          <NavLink
            to="/notifications"
            className="bottom-nav-link bottom-nav-notify"
          >
            <span className="bottom-nav-label">События</span>
            {unread > 0 ? (
              <span
                className="nav-badge badge-pulse"
                aria-label={`${unread} непрочитанных`}
              >
                {unread}
              </span>
            ) : null}
          </NavLink>
          <NavLink to="/profile" className="bottom-nav-link">
            {userAvatar ? (
              <img
                className="bottom-nav-avatar"
                src={userAvatar}
                alt=""
                width={22}
                height={22}
              />
            ) : null}
            <span className="bottom-nav-label">Профиль</span>
          </NavLink>
        </nav>
      ) : null}
    </div>
  );
}
