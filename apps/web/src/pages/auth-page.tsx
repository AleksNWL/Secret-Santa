import { useEffect, useState } from 'react';
import { HolidayOrnaments } from '@/shared/ui/holiday-ornaments';
import { Link, useSearchParams } from 'react-router-dom';
import { getYandexAuthUrl, devLogin } from '@/features/auth/api';
import { ENABLE_DEV_AUTH } from '@/shared/config/env';
import {
  consumeReturnTo,
  peekReturnTo,
  saveReturnTo,
} from '@/shared/lib/return-to';
import { BrandIcon } from '@/shared/ui/brand-icons';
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
    <section className="auth-stage page-enter">
      <article className="auth-postcard">
        <HolidayOrnaments />
        <div className="auth-postcard-perforation" aria-hidden />

        <div className="auth-postcard-stamp" aria-hidden>
          <BrandIcon name="tree" size={52} />
        </div>

        <img
          className="auth-postcard-logo"
          src="/logo.png"
          alt=""
          width={120}
          height={120}
        />

        <p className="auth-postcard-season">Сезон маленьких чудес</p>
        <p className="auth-postcard-brand">Тайный Санта</p>
        <h1 className="auth-postcard-title">Кто-то ждёт твоего подарка</h1>
        <p className="auth-postcard-line">
          Собери друзей. Остальное — новогодняя магия.
        </p>

        <div className="auth-postcard-actions">
          <button type="button" className="btn btn-hero" onClick={startYandex}>
            Войти через Яндекс ID
          </button>
          {ENABLE_DEV_AUTH ? (
            <button
              type="button"
              className="btn btn-tertiary"
              onClick={() => void startDev()}
              disabled={devBusy}
            >
              {devBusy ? 'Входим…' : 'Dev login'}
            </button>
          ) : null}
        </div>

        <p className="auth-postcard-legal">
          Продолжая, принимаешь <Link to="/terms">условия</Link> и{' '}
          <Link to="/privacy">конфиденциальность</Link>.
        </p>

        <div className="auth-postcard-corner" aria-hidden>
          <BrandIcon name="mask" size={28} tone="muted" />
        </div>
      </article>
    </section>
  );
}
