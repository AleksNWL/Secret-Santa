import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/app/layouts/app-shell';
import { GuestOnly } from '@/features/auth/guest-only';
import { RequireAuth } from '@/features/auth/require-auth';
import { AuthPage } from '@/pages/auth-page';
import { GamesPage } from '@/pages/games-page';
import { JoinByCodePage, JoinByTokenPage } from '@/pages/join-page';
import { OnboardingPage } from '@/pages/onboarding-page';
import { ProfilePage } from '@/pages/profile-page';
import { ProfileSettingsPage } from '@/pages/profile-settings-page';

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/games" replace />} />

        <Route element={<GuestOnly />}>
          <Route path="auth" element={<AuthPage />} />
        </Route>

        <Route path="onboarding" element={<OnboardingPage />} />
        <Route path="join" element={<JoinByCodePage />} />
        <Route path="join/:token" element={<JoinByTokenPage />} />

        <Route element={<RequireAuth />}>
          <Route path="games" element={<GamesPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="profile/settings" element={<ProfileSettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/games" replace />} />
      </Route>
    </Routes>
  );
}
