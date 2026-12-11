import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getGame, updateGame } from '@/features/games/api';
import { isoToLocalInput, localInputToIso } from '@/shared/lib/dates';
import { useToast } from '@/shared/ui/toast-context';

const schema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().max(2000).optional(),
  timezone: z.string().min(1),
  drawAt: z.string().min(1),
  giftDeadlineAt: z.string().min(1),
  exchangeAt: z.string().min(1),
  budgetType: z.enum(['FIXED', 'RANGE']),
  budgetMin: z.coerce.number().nonnegative(),
  budgetMax: z.coerce.number().nonnegative().optional(),
  rulesText: z.string().max(4000).optional(),
});

type FormValues = z.infer<typeof schema>;

export function GameSettingsPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const gameQuery = useQuery({
    queryKey: ['games', id],
    queryFn: () => getGame(id),
    enabled: Boolean(id),
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: gameQuery.data
      ? {
          title: gameQuery.data.title,
          description: gameQuery.data.description ?? '',
          timezone: gameQuery.data.timezone,
          drawAt: isoToLocalInput(gameQuery.data.drawAt),
          giftDeadlineAt: isoToLocalInput(gameQuery.data.giftDeadlineAt),
          exchangeAt: isoToLocalInput(gameQuery.data.exchangeAt),
          budgetType: gameQuery.data.budget.type,
          budgetMin: gameQuery.data.budget.min ?? 0,
          budgetMax: gameQuery.data.budget.max ?? 0,
          rulesText: gameQuery.data.rulesText ?? '',
        }
      : undefined,
  });

  const budgetType = form.watch('budgetType');

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      updateGame(id, {
        title: values.title,
        description: values.description || null,
        timezone: values.timezone,
        drawAt: localInputToIso(values.drawAt),
        giftDeadlineAt: localInputToIso(values.giftDeadlineAt),
        exchangeAt: localInputToIso(values.exchangeAt),
        budgetType: values.budgetType,
        budgetMin: values.budgetMin,
        budgetMax:
          values.budgetType === 'RANGE' ? values.budgetMax : values.budgetMin,
        rulesText: values.rulesText || null,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['games', id] });
      pushToast({ title: 'Настройки сохранены' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось сохранить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  if (gameQuery.isLoading) {
    return <p className="lede">Загружаем настройки…</p>;
  }

  if (!gameQuery.data?.isOrganizer) {
    return <p className="status-error">Доступно только организатору</p>;
  }

  if (gameQuery.data.status !== 'RECRUITING') {
    return (
      <p className="status-error">
        После начала жеребьёвки настройки в этой версии ограничены.
      </p>
    );
  }

  return (
    <section className="hero">
      <h1>Настройки игры</h1>
      <form
        className="form"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <label className="field">
          <span>Название</span>
          <input {...form.register('title')} />
        </label>
        <label className="field">
          <span>Описание</span>
          <textarea rows={3} {...form.register('description')} />
        </label>
        <label className="field">
          <span>Часовой пояс</span>
          <input {...form.register('timezone')} />
        </label>
        <label className="field">
          <span>Жеребьёвка</span>
          <input type="datetime-local" {...form.register('drawAt')} />
        </label>
        <label className="field">
          <span>Дедлайн подготовки</span>
          <input type="datetime-local" {...form.register('giftDeadlineAt')} />
        </label>
        <label className="field">
          <span>Вручение</span>
          <input type="datetime-local" {...form.register('exchangeAt')} />
        </label>
        <label className="field">
          <span>Тип бюджета</span>
          <select {...form.register('budgetType')}>
            <option value="FIXED">Фиксированный</option>
            <option value="RANGE">Диапазон</option>
          </select>
        </label>
        <label className="field">
          <span>{budgetType === 'FIXED' ? 'Сумма, ₽' : 'Минимум, ₽'}</span>
          <input type="number" min={0} {...form.register('budgetMin')} />
        </label>
        {budgetType === 'RANGE' ? (
          <label className="field">
            <span>Максимум, ₽</span>
            <input type="number" min={0} {...form.register('budgetMax')} />
          </label>
        ) : null}
        <label className="field">
          <span>Правила</span>
          <textarea rows={3} {...form.register('rulesText')} />
        </label>
        <div className="actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={mutation.isPending}
          >
            Сохранить
          </button>
          <Link className="btn btn-secondary" to={`/games/${id}`}>
            Назад
          </Link>
        </div>
      </form>
    </section>
  );
}
