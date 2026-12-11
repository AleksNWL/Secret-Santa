import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { updateProfile } from '@/features/auth/api';
import { meQueryKey, useMe } from '@/features/auth/use-me';
import { useToast } from '@/shared/ui/toast-context';

const schema = z.object({
  displayName: z.string().trim().min(1).max(80),
  avatarUrl: z
    .string()
    .trim()
    .refine((v) => v === '' || /^https?:\/\//.test(v), 'Нужен URL или пусто')
    .optional(),
});

type FormValues = z.infer<typeof schema>;

export function ProfilePage() {
  const meQuery = useMe();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      displayName: meQuery.data?.displayName ?? '',
      avatarUrl: meQuery.data?.avatarUrl ?? '',
    },
  });

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
      pushToast({ title: 'Профиль обновлён' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось сохранить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (meQuery.isLoading || !meQuery.data) {
    return <p className="lede">Загружаем профиль…</p>;
  }

  return (
    <section className="hero">
      <h1>Профиль</h1>
      <p className="lede">Имя и аватар в приложении. Загрузка файлов — позже.</p>

      {meQuery.data.avatarUrl ? (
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
            avatarUrl: values.avatarUrl ? values.avatarUrl : null,
          }),
        )}
      >
        <label className="field">
          <span>Имя</span>
          <input type="text" {...form.register('displayName')} />
        </label>
        <label className="field">
          <span>URL аватара</span>
          <input type="url" placeholder="https://…" {...form.register('avatarUrl')} />
        </label>
        <div className="actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={mutation.isPending}
          >
            Сохранить
          </button>
          <Link className="btn btn-secondary" to="/profile/settings">
            Настройки аккаунта
          </Link>
        </div>
      </form>
    </section>
  );
}
