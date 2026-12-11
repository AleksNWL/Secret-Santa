import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createGame } from '@/features/games/api';
import { localInputToIso } from '@/shared/lib/dates';
import { useToast } from '@/shared/ui/toast-context';

const schema = z
  .object({
    title: z.string().trim().min(1, 'Укажите название').max(120),
    description: z.string().max(2000).optional(),
    timezone: z.string().min(1),
    drawAt: z.string().min(1),
    giftDeadlineAt: z.string().min(1),
    exchangeAt: z.string().min(1),
    budgetType: z.enum(['FIXED', 'RANGE']),
    budgetMin: z.coerce.number().nonnegative(),
    budgetMax: z.coerce.number().nonnegative().optional(),
    rulesText: z.string().max(4000).optional(),
    organizerPlays: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.budgetType === 'RANGE') {
      if (value.budgetMax === undefined) {
        ctx.addIssue({
          code: 'custom',
          message: 'Укажите максимум',
          path: ['budgetMax'],
        });
      } else if (value.budgetMin > value.budgetMax) {
        ctx.addIssue({
          code: 'custom',
          message: 'Минимум не больше максимума',
          path: ['budgetMax'],
        });
      }
    }
  });

type FormValues = z.infer<typeof schema>;

export function CreateGamePage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const [step, setStep] = useState(0);

  const defaultDraw = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const defaultGift = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
  const defaultExchange = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Moscow',
      drawAt: toLocal(defaultDraw),
      giftDeadlineAt: toLocal(defaultGift),
      exchangeAt: toLocal(defaultExchange),
      budgetType: 'FIXED',
      budgetMin: 1000,
      budgetMax: 2000,
      rulesText: '',
      organizerPlays: true,
    },
  });

  const budgetType = form.watch('budgetType');

  const mutation = useMutation({
    mutationFn: createGame,
    onSuccess: (game) => {
      pushToast({ title: 'Игра создана' });
      navigate(`/games/${game.id}`, { replace: true });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось создать игру',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const next = async () => {
    const fields: (keyof FormValues)[][] = [
      ['title', 'description', 'organizerPlays'],
      ['drawAt', 'giftDeadlineAt', 'exchangeAt', 'timezone'],
      ['budgetType', 'budgetMin', 'budgetMax', 'rulesText'],
    ];
    const ok = await form.trigger(fields[step]);
    if (ok) setStep((s) => Math.min(s + 1, 2));
  };

  return (
    <section className="hero">
      <h1>Новая игра</h1>
      <p className="lede">Шаг {step + 1} из 3</p>

      <form
        className="form"
        onSubmit={form.handleSubmit((values) => {
          mutation.mutate({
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
            organizerPlays: values.organizerPlays,
          });
        })}
      >
        {step === 0 ? (
          <>
            <label className="field">
              <span>Название</span>
              <input {...form.register('title')} />
            </label>
            <label className="field">
              <span>Описание</span>
              <textarea rows={3} {...form.register('description')} />
            </label>
            <label className="check">
              <input type="checkbox" {...form.register('organizerPlays')} />
              <span>Я тоже участвую в жеребьёвке</span>
            </label>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <label className="field">
              <span>Часовой пояс</span>
              <input {...form.register('timezone')} />
            </label>
            <label className="field">
              <span>Жеребьёвка</span>
              <input type="datetime-local" {...form.register('drawAt')} />
            </label>
            <label className="field">
              <span>Дедлайн подготовки подарков</span>
              <input type="datetime-local" {...form.register('giftDeadlineAt')} />
            </label>
            <label className="field">
              <span>Вручение</span>
              <input type="datetime-local" {...form.register('exchangeAt')} />
            </label>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <label className="field">
              <span>Бюджет</span>
              <select {...form.register('budgetType')}>
                <option value="FIXED">Фиксированная сумма</option>
                <option value="RANGE">Диапазон</option>
              </select>
            </label>
            <label className="field">
              <span>{budgetType === 'FIXED' ? 'Сумма, ₽' : 'Минимум, ₽'}</span>
              <input type="number" min={0} step={1} {...form.register('budgetMin')} />
            </label>
            {budgetType === 'RANGE' ? (
              <label className="field">
                <span>Максимум, ₽</span>
                <input type="number" min={0} step={1} {...form.register('budgetMax')} />
              </label>
            ) : null}
            <label className="field">
              <span>Дополнительные правила</span>
              <textarea rows={3} {...form.register('rulesText')} />
            </label>
          </>
        ) : null}

        <div className="actions">
          {step > 0 ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStep((s) => s - 1)}
            >
              Назад
            </button>
          ) : null}
          {step < 2 ? (
            <button type="button" className="btn btn-primary" onClick={next}>
              Далее
            </button>
          ) : (
            <button
              type="submit"
              className="btn btn-primary"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? 'Создаём…' : 'Создать игру'}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

function toLocal(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
