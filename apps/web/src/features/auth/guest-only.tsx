import { GiftLoader } from '@/shared/ui/gift-loader';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ApiError } from '@/shared/api/types';
import { returnPath } from '@/shared/lib/return-to';
import { useMe } from './use-me';

export function GuestOnly() {
  const meQuery = useMe();
  const location = useLocation();
  const returnTo = returnPath(new URLSearchParams(location.search));

  if (meQuery.isLoading) {
    return <GiftLoader label="Проверяем сессию…" />;
  }

  if (meQuery.isSuccess && meQuery.data) {
    if (!meQuery.data.onboardingCompleted) {
      return (
        <Navigate
          to={`/onboarding?return_to=${encodeURIComponent(returnTo)}`}
          replace
        />
      );
    }
    return <Navigate to={returnTo || '/games'} replace />;
  }

  if (
    meQuery.isError &&
    !(meQuery.error instanceof ApiError && meQuery.error.status === 401)
  ) {
    return (
      <p className="status-error">
        Ошибка проверки сессии: {meQuery.error.message}
      </p>
    );
  }

  return <Outlet />;
}
