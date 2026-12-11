import { useEffect, useState } from 'react';
import { getYandexAuthUrl, devLogin } from '@/features/auth/api';
import { ENABLE_DEV_AUTH } from '@/shared/config/env';
import { consumeReturnTo, peekReturnTo, saveReturnTo } from '@/shared/lib/return-to';
import { useToast } from '@/shared/ui/toast-context';
import { useSearchParams } from 'react-router-dom';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const { pushToast } = useToast();
  const [devBusy, setDevBusy] = useState(false);

  useEffect(() => {
    const returnToParam = searchParams.get('return_to');
    if (returnToParam?.startsWith('/')) {
      saveReturnTo(returnToParam);
    }
  }, [searchParams]);

  const returnTo = peekReturnTo() ?? '/games';

  const startYandex = () => {
    window.location.href = getYandexAuthUrl(returnTo);
  };

  const startDev = async () => {
    setDevBusy(true);
    try {
      const result = await devLogin({
        displayName: 'Dev User',
        returnTo: consumeReturnTo('/games'),
      });
      window.location.href = result.redirectTo;
    } catch (error) {
      pushToast({
        tone: 'error',
        title: 'Dev login недоступен',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      setDevBusy(false);
    }
  };

  return (
    <section className="hero">
      <h1>Вход</h1>
      <p className="lede">
        Войдите через Яндекс ID, чтобы создавать игры и присоединяться к друзьям.
      </p>

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={startYandex}>
          Войти через Яндекс ID
        </button>
        {ENABLE_DEV_AUTH ? (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={startDev}
            disabled={devBusy}
          >
            {devBusy ? 'Входим…' : 'Dev login (local)'}
          </button>
        ) : null}
      </div>
    </section>
  );
}
