import { useQuery } from '@tanstack/react-query';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useMe } from '@/features/auth/use-me';
import { getUnreadCount } from '@/features/notifications/api';
import { resolveAvatarUrl } from '@/shared/lib/avatar';
import { Snowfall } from '@/shared/ui/snowfall';
import { ThemeToggle } from '@/shared/ui/theme-toggle';

export function AppShell() {
  const meQuery = useMe();
  const authed = meQuery.isSuccess && Boolean(meQuery.data);
  const userAvatar = resolveAvatarUrl(meQuery.data?.avatarUrl);

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: getUnreadCount,
    enabled: authed,
    refetchInterval: 30_000,
  });

  const unread = unreadQuery.data?.count ?? 0;

  return (
    <div className="app-shell festive">
      <Snowfall />
      <a className="skip-link" href="#main">
        К содержимому
      </a>
      <header className="app-header">
        <Link to={authed ? '/games' : '/auth'} className="brand-link">
          <img className="brand-mark brand-mark-glow" src="/logo.png" alt="" width={40} height={40} />
          <p className="brand">
            Secret Santa
            <span className="brand-season">Новый год</span>
          </p>
        </Link>
        <div className="header-actions">
          <nav className="nav" aria-label="Основная навигация">
            {authed ? (
              <>
                <NavLink to="/games">Игры</NavLink>
                <NavLink to="/join">Присоединиться</NavLink>
                <NavLink to="/notifications" className="nav-notify">
                  Уведомления
                  {unread > 0 ? (
                    <span className="nav-badge badge-pulse" aria-label={`${unread} непрочитанных`}>
                      {unread}
                    </span>
                  ) : null}
                </NavLink>
                <NavLink to="/profile" className="nav-notify">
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
              </>
            ) : (
              <NavLink to="/auth">Вход</NavLink>
            )}
          </nav>
          <ThemeToggle />
        </div>
        <div className="festive-lights" aria-hidden>
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className={`festive-bulb festive-bulb-${(i % 3) + 1}`}
              style={{ animationDelay: `${(i % 6) * 0.35}s` }}
            />
          ))}
        </div>
      </header>
      <main id="main" className="app-main page-enter" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="app-footer">
        <p className="footer-season" aria-hidden>
          Снег · подарки · секреты
        </p>
        <Link to="/privacy">Конфиденциальность</Link>
        <Link to="/terms">Соглашение</Link>
      </footer>
    </div>
  );
}
