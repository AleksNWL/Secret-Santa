import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { useToast } from '@/shared/ui/toast-context';
import { useEffect } from 'react';

type HealthResponse = {
  status: string;
  service: string;
  timestamp: string;
};

export function HomePage() {
  const { pushToast } = useToast();

  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<HealthResponse>('/health'),
    retry: false,
  });

  useEffect(() => {
    if (healthQuery.isError) {
      pushToast({
        tone: 'error',
        title: 'API недоступен',
        description: healthQuery.error.message,
      });
    }
  }, [healthQuery.isError, healthQuery.error, pushToast]);

  return (
    <section className="hero">
      <h1>Платформа для Тайного Санты</h1>
      <p className="lede">
        Каркас приложения готов. Авторизация и игры появятся в следующих фазах.
      </p>

      <div className="status-block" aria-live="polite">
        {healthQuery.isLoading && <p>Проверяем API…</p>}
        {healthQuery.isSuccess && (
          <p className="status-ok">
            API: {healthQuery.data.status} · {healthQuery.data.service}
          </p>
        )}
        {healthQuery.isError && (
          <p className="status-error">
            Не удалось связаться с API. Запустите backend и PostgreSQL.
          </p>
        )}
      </div>
    </section>
  );
}
