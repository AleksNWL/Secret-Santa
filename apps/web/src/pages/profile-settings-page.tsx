import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { deleteAccount, logout, logoutAll } from '@/features/auth/api';
import { meQueryKey } from '@/features/auth/use-me';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { useToast } from '@/shared/ui/toast-context';
import { SnowSettings } from '@/shared/ui/snow-settings';

export function ProfileSettingsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  const afterLogout = async () => {
    queryClient.setQueryData(meQueryKey, null);
    await queryClient.invalidateQueries({ queryKey: meQueryKey });
    navigate('/auth', { replace: true });
  };

  const run = async (key: string, action: () => Promise<unknown>) => {
    setBusy(key);
    try {
      await action();
      await afterLogout();
    } catch (error) {
      pushToast({
        tone: 'error',
        title: 'Операция не выполнена',
        description: error instanceof Error ? error.message : 'Unknown error',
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
        <button
          type="button"
          className="btn btn-danger"
          disabled={Boolean(busy)}
          onClick={() => {
            const ok = window.confirm(
              'Удалить аккаунт? Это действие необратимо в текущей версии.',
            );
            if (!ok) return;
            void run('delete', deleteAccount);
          }}
        >
          {busy === 'delete' ? 'Удаляем…' : 'Удалить аккаунт'}
        </button>
        <Link className="btn btn-tertiary" to="/profile">
          К профилю
        </Link>
      </div>
    </section>
  );
}
