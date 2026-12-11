import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { completeOnboarding } from '@/features/auth/api';
import { meQueryKey, useMe } from '@/features/auth/use-me';
import { consumeReturnTo, saveReturnTo } from '@/shared/lib/return-to';
import { useToast } from '@/shared/ui/toast-context';
import { ApiError } from '@/shared/api/types';

const schema = z.object({
  displayName: z.string().trim().min(1, 'Укажите имя').max(80),
});

type FormValues = z.infer<typeof schema>;

export function OnboardingPage() {
  const meQuery = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const returnToParam = searchParams.get('return_to');
    if (returnToParam?.startsWith('/')) {
      saveReturnTo(returnToParam);
    }
  }, [searchParams]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      displayName: meQuery.data?.displayName ?? '',
    },
  });

  const mutation = useMutation({
    mutationFn: completeOnboarding,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
      navigate(consumeReturnTo('/games'), { replace: true });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось сохранить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (meQuery.isLoading) {
    return <p className="lede">Загружаем профиль…</p>;
  }

  if (meQuery.isError) {
    if (meQuery.error instanceof ApiError && meQuery.error.status === 401) {
      return <Navigate to="/auth" replace />;
    }
    return <p className="status-error">{meQuery.error.message}</p>;
  }

  if (meQuery.data?.onboardingCompleted) {
    return <Navigate to={consumeReturnTo('/games')} replace />;
  }

  return (
    <section className="hero">
      <h1>Как вас представлять?</h1>
      <p className="lede">
        Имя можно изменить позже. Аватар подтянется из Яндекс ID, если он есть.
      </p>

      {meQuery.data?.avatarUrl ? (
        <img
          className="avatar-preview"
          src={meQuery.data.avatarUrl}
          alt=""
          width={72}
          height={72}
        />
      ) : null}

      <form
        className="form"
        onSubmit={form.handleSubmit((values) =>
          mutation.mutate({
            displayName: values.displayName,
            avatarUrl: meQuery.data?.avatarUrl ?? null,
          }),
        )}
      >
        <label className="field">
          <span>Имя</span>
          <input
            type="text"
            autoComplete="nickname"
            {...form.register('displayName')}
          />
          {form.formState.errors.displayName ? (
            <span className="field-error">
              {form.formState.errors.displayName.message}
            </span>
          ) : null}
        </label>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? 'Сохраняем…' : 'Продолжить'}
        </button>
      </form>
    </section>
  );
}
