import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getYandexAuthUrl, devLogin } from '@/features/auth/api';
import { ENABLE_DEV_AUTH } from '@/shared/config/env';
import { consumeReturnTo, peekReturnTo, saveReturnTo } from '@/shared/lib/return-to';
import { useToast } from '@/shared/ui/toast-context';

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
    <section className="hero auth-hero page-enter">
      <div className="brand-hero-block">
        <img
          className="brand-hero-logo"
          src="/logo.png"
          alt="Secret Santa"
          width={132}
          height={132}
        />
        <p className="brand-hero">Secret Santa</p>
      </div>
      <h1 className="auth-title">Играйте по-честному</h1>
      <p className="lede">
        Создавайте игры, приглашайте друзей, открывайте конверт и готовьте подарки —
        без утечек до жеребьёвки.
      </p>

      <div className="auth-visual" aria-hidden>
        <div className="envelope envelope-idle">
          <div className="envelope-flap" />
          <div className="envelope-body">
            <span>Тайный Санта</span>
          </div>
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={startYandex}>
          Войти через Яндекс ID
        </button>
        {ENABLE_DEV_AUTH ? (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void startDev()}
            disabled={devBusy}
          >
            {devBusy ? 'Входим…' : 'Dev login (local)'}
          </button>
        ) : null}
      </div>

      <p className="muted legal-inline">
        Продолжая, вы принимаете{' '}
        <Link to="/terms">условия</Link> и{' '}
        <Link to="/privacy">политику конфиденциальности</Link>.
      </p>
    </section>
  );
}
