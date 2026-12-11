import { Outlet } from 'react-router-dom';

export function AppShell() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="brand">Secret Santa</p>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
