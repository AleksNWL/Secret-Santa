import { GiftLoader } from '@/shared/ui/gift-loader';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ApiError } from '@/shared/api/types';
import { peekReturnTo, saveReturnTo } from '@/shared/lib/return-to';
import { useMe } from './use-me';

export function GuestOnly() {
  const meQuery = useMe();
  const location = useLocation();
  const requested = new URLSearchParams(location.search).get('return_to');
  const returnTo = requested?.startsWith('/') && !requested.startsWith('//') && !requested.includes('\\') ? requested : peekReturnTo();

  if (meQuery.isLoading) {
    return <GiftLoader label="Проверяем сессию…" />;
  }

  if (meQuery.isSuccess && meQuery.data) {
    if (!meQuery.data.onboardingCompleted) {
      if (returnTo) saveReturnTo(returnTo);
      return <Navigate to="/onboarding" replace />;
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
