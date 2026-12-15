import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteAccount, logout, logoutAll } from '@/features/auth/api';
import { ApiError } from '@/shared/api/types';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { useToast } from '@/shared/ui/toast-context';
import { SnowSettings } from '@/shared/ui/snow-settings';

export function ProfileSettingsPage() {
  const { pushToast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  const [confirming, setConfirming] = useState(false);

  const run = async (key: string, action: () => Promise<unknown>) => {
    setBusy(key);
    try {
      await action();
      window.location.replace(key === 'delete' ? '/auth?deleted=1' : '/auth');
    } catch (error) {
      pushToast({
        tone: 'error',
        title: 'Операция не выполнена',
        description:
          error instanceof ApiError && error.status === 401
            ? 'Сессия истекла. Войди снова.'
            : 'Проверь подключение и попробуй ещё раз.',
      });
      setBusy(null);
    }
  };

  return (
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="ribbon" size={40} />
        <p className="eyebrow">Оформление и безопасность</p>
        <h1 className="hub-title">Настройки аккаунта</h1>
        <p className="hub-desc">
          Выход с устройства или со всех сразу. Удаление обезличивает профиль и
          отзывает сессии.
        </p>
      </div>

      <SnowSettings />

      <div className="flow-panel account-actions">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={Boolean(busy)}
          onClick={() => run('logout', logout)}
        >
          {busy === 'logout' ? 'Выходим…' : 'Выйти'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={Boolean(busy)}
          onClick={() => run('logout-all', logoutAll)}
        >
          {busy === 'logout-all' ? 'Выходим…' : 'Выйти везде'}
        </button>
        {confirming ? (
          <section aria-labelledby="delete-title" className="flow-panel">
            <h2 id="delete-title">Удалить аккаунт навсегда?</h2>
            <p>
              Имя и фото будут удалены из профиля. Ты выйдешь на всех
              устройствах и потеряешь доступ к играм. С этим Яндекс ID снова
              войти не получится.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={Boolean(busy)}
              onClick={() => setConfirming(false)}
            >
              Отмена
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={Boolean(busy)}
              onClick={() => void run('delete', deleteAccount)}
            >
              {busy === 'delete' ? 'Удаляем…' : 'Да, удалить навсегда'}
            </button>
          </section>
        ) : (
          <button
            type="button"
            className="btn btn-danger"
            disabled={Boolean(busy)}
            onClick={() => setConfirming(true)}
          >
            Удалить аккаунт
          </button>
        )}
        <Link className="btn btn-tertiary" to="/profile">
          К профилю
        </Link>
      </div>
    </section>
  );
}
