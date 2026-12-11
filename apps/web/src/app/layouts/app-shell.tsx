import { Link, NavLink, Outlet } from 'react-router-dom';
import { useMe } from '@/features/auth/use-me';

export function AppShell() {
  const meQuery = useMe();
  const authed = meQuery.isSuccess && Boolean(meQuery.data);

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to={authed ? '/games' : '/auth'} className="brand-link">
          <p className="brand">Secret Santa</p>
        </Link>
        <nav className="nav">
          {authed ? (
            <>
              <NavLink to="/games">Игры</NavLink>
              <NavLink to="/join">Присоединиться</NavLink>
              <NavLink to="/profile">Профиль</NavLink>
            </>
          ) : (
            <NavLink to="/auth">Вход</NavLink>
          )}
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
