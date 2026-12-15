import { GiftLoader } from '@/shared/ui/gift-loader';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ApiError } from '@/shared/api/types';

import { useMe } from './use-me';

export function RequireAuth({
  requireOnboarding = true,
}: {
  requireOnboarding?: boolean;
}) {
  const location = useLocation();
  const meQuery = useMe();

  const target = encodeURIComponent(
    location.pathname + location.search + location.hash,
  );
  if (meQuery.isLoading) {
    return <GiftLoader label="Загружаем профиль…" />;
  }

  if (meQuery.isError) {
    const unauthorized =
      meQuery.error instanceof ApiError && meQuery.error.status === 401;
    if (unauthorized) {
      return <Navigate to={`/auth?return_to=${target}`} replace />;
    }
    return (
      <p className="status-error">
        Не удалось загрузить профиль: {meQuery.error.message}
      </p>
    );
  }

  const user = meQuery.data;
  if (!user) {
    return <Navigate to={`/auth?return_to=${target}`} replace />;
  }

  if (requireOnboarding && !user.onboardingCompleted) {
    return <Navigate to={`/onboarding?return_to=${target}`} replace />;
  }

  return <Outlet />;
}
