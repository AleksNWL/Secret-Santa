import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { createGame } from '@/features/games/api';
import { localInputToIso } from '@/shared/lib/dates';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { useToast } from '@/shared/ui/toast-context';

const schema = z
  .object({
    title: z.string().trim().min(1, 'Укажи название').max(120),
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
          message: 'Укажи максимум',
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

const STEPS = [
  { title: 'Название праздника', hint: 'Как будет называться ваша операция' },
  { title: 'Даты', hint: 'Жеребьёвка, подготовка и вручение' },
  { title: 'Бюджет и правила', hint: 'Последний штрих перед приглашениями' },
] as const;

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
  const titleWatch = form.watch('title');

  const mutation = useMutation({
    mutationFn: createGame,
    onSuccess: (game) => {
      pushToast({ tone: 'success', title: 'Игра создана — зови друзей' });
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
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="gift" size={40} />
        <p className="eyebrow">Подготовка события</p>
        <h1 className="hub-title">Новая игра</h1>
        <p className="hub-desc">{STEPS[step].hint}</p>
      </div>

      <div className="wizard-steps" aria-label="Шаги создания">
        {STEPS.map((item, index) => (
          <div
            key={item.title}
            className={`wizard-step${index === step ? ' is-active' : ''}${index < step ? ' is-done' : ''}`}
          >
            <span className="wizard-step-num">{index + 1}</span>
            <span className="wizard-step-label">{item.title}</span>
          </div>
        ))}
      </div>

      <div className="create-preview hub-ticket" aria-live="polite">
        <p className="invite-card-kicker">Черновик приглашения</p>
        <p className="hub-ticket-code create-preview-title">
          {titleWatch.trim() || 'Без названия пока'}
        </p>
        <p className="muted">Шаг {step + 1} из 3 — приглашение собирается на глазах</p>
      </div>

      <form
        className="form flow-panel"
        onSubmit={(event) => {
          if (step !== 2) {
            event.preventDefault();
            void next();
            return;
          }
          void form.handleSubmit((values) => {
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
          })(event);
        }}
      >
        {step === 0 ? (
          <>
            <label className="field">
              <span>Название</span>
              <input {...form.register('title')} placeholder="Например: Офисный заговор" />
            </label>
            <label className="field">
              <span>Описание</span>
              <textarea rows={3} {...form.register('description')} placeholder="По желанию" />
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
          ) : (
            <Link className="btn btn-tertiary" to="/games">
              Отмена
            </Link>
          )}
          {step < 2 ? (
            <button key="next" type="button" className="btn btn-primary" onClick={() => void next()}>
              Далее
            </button>
          ) : (
            <button key="submit" type="submit" className="btn btn-hero" disabled={mutation.isPending}>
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
