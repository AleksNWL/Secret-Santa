import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from '@/pages/home-page';
import { AppShell } from '@/app/layouts/app-shell';

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="games" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
