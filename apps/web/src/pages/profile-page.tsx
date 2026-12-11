import { GiftLoader } from '@/shared/ui/gift-loader';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { deleteAvatar, updateProfile, uploadAvatar } from '@/features/auth/api';
import { meQueryKey, useMe } from '@/features/auth/use-me';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { AvatarEditor } from '@/shared/ui/avatar-editor';
import { useToast } from '@/shared/ui/toast-context';

const schema = z.object({
  displayName: z.string().trim().min(1, 'Укажите имя').max(80),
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
    },
  });

  const saveMutation = useMutation({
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

  const avatarMutation = useMutation({
    mutationFn: async (file: File) => uploadAvatar(file),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
      pushToast({ title: 'Фото обновлено' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось загрузить фото',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const removeMutation = useMutation({
    mutationFn: deleteAvatar,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
      pushToast({ title: 'Фото убрано' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось убрать фото',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (meQuery.isLoading || !meQuery.data) {
    return <GiftLoader label="Загружаем профиль…" />;
  }

  const avatarBusy = avatarMutation.isPending || removeMutation.isPending;

  return (
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="mask" size={40} />
        <p className="eyebrow">Личное дело</p>
        <h1 className="hub-title">Профиль</h1>
        <p className="hub-desc">
          Имя и фото, которые видят другие участники в игре.
        </p>
      </div>

      <div className="flow-panel profile-panel">
        <AvatarEditor
          displayName={form.watch('displayName') || meQuery.data.displayName}
          avatarUrl={meQuery.data.avatarUrl}
          busy={avatarBusy}
          onUpload={async (file) => {
            await avatarMutation.mutateAsync(file);
          }}
          onRemove={async () => {
            await removeMutation.mutateAsync();
          }}
        />

        <form
          className="form profile-form"
          onSubmit={form.handleSubmit((values) =>
            saveMutation.mutate({ displayName: values.displayName }),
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

          <div className="actions">
            <button
              type="submit"
              className="btn btn-hero"
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? 'Сохраняем…' : 'Сохранить'}
            </button>
            <Link className="btn btn-secondary" to="/profile/settings">
              Настройки аккаунта
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}
