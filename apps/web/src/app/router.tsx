import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/app/layouts/app-shell';
import { GuestOnly } from '@/features/auth/guest-only';
import { RequireAuth } from '@/features/auth/require-auth';
import { AuthPage } from '@/pages/auth-page';
import { CreateGamePage } from '@/pages/create-game-page';
import { GameChatThreadPage } from '@/pages/game-chat-thread-page';
import { GameChatsPage } from '@/pages/game-chats-page';
import { GameHubPage } from '@/pages/game-hub-page';
import { GameManagePage } from '@/pages/game-manage-page';
import { GameRecipientPage } from '@/pages/game-recipient-page';
import { GameSettingsPage } from '@/pages/game-settings-page';
import { GameWishesPage } from '@/pages/game-wishes-page';
import { GamesPage } from '@/pages/games-page';
import { JoinByCodePage, JoinByTokenPage } from '@/pages/join-page';
import { LegalPrivacyPage } from '@/pages/legal-privacy-page';
import { LegalTermsPage } from '@/pages/legal-terms-page';
import { NotificationsPage } from '@/pages/notifications-page';
import { OnboardingPage } from '@/pages/onboarding-page';
import { DesignSystemPage } from '@/pages/design-system-page';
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
        <Route path="privacy" element={<LegalPrivacyPage />} />
        <Route path="terms" element={<LegalTermsPage />} />

        {import.meta.env.DEV ? (
          <Route path="dev/design-system" element={<DesignSystemPage />} />
        ) : null}

        <Route element={<RequireAuth />}>
          <Route path="games" element={<GamesPage />} />
          <Route path="games/create" element={<CreateGamePage />} />
          <Route path="games/:id" element={<GameHubPage />} />
          <Route path="games/:id/wishes" element={<GameWishesPage />} />
          <Route path="games/:id/recipient" element={<GameRecipientPage />} />
          <Route path="games/:id/chats" element={<GameChatsPage />} />
          <Route
            path="games/:id/chats/:conversationId"
            element={<GameChatThreadPage />}
          />
          <Route path="games/:id/manage" element={<GameManagePage />} />
          <Route path="games/:id/settings" element={<GameSettingsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="profile/settings" element={<ProfileSettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/games" replace />} />
      </Route>
    </Routes>
  );
}
