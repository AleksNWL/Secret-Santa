import { Navigate, Outlet } from 'react-router-dom';
import { ApiError } from '@/shared/api/types';
import { useMe } from './use-me';

export function GuestOnly() {
  const meQuery = useMe();

  if (meQuery.isLoading) {
    return <p className="lede">Проверяем сессию…</p>;
  }

  if (meQuery.isSuccess && meQuery.data) {
    if (!meQuery.data.onboardingCompleted) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/games" replace />;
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
