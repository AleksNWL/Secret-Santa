import { productLink } from '@/features/wishes/preview';
import { WishlistCard } from '@/features/wishes/wishlist-card';
import { GiftLoader } from '@/shared/ui/gift-loader';
import { FormEvent, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import {
  addWishlistItem,
  deleteWishlistItem,
  getMyWishes,
  upsertMyWishes,
} from '@/features/wishes/api';
import { BrandIcon } from '@/shared/ui/brand-icons';
import { useToast } from '@/shared/ui/toast-context';

const wishesSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  wishes: z.string().max(4000).optional(),
  antiWishes: z.string().max(4000).optional(),
});

type WishesForm = z.infer<typeof wishesSchema>;

export function GameWishesPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [itemTitle, setItemTitle] = useState('');
  const [itemUrl, setItemUrl] = useState('');
  const [comment, setComment] = useState('');
  const [itemPrice, setItemPrice] = useState('');

  const wishesQuery = useQuery({
    queryKey: ['games', id, 'wishes', 'me'],
    queryFn: () => getMyWishes(id),
    enabled: Boolean(id),
  });

  const form = useForm<WishesForm>({
    resolver: zodResolver(wishesSchema),
    values: wishesQuery.data
      ? {
          displayName: wishesQuery.data.displayName,
          wishes: wishesQuery.data.wishes ?? '',
          antiWishes: wishesQuery.data.antiWishes ?? '',
        }
      : undefined,
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['games', id, 'wishes', 'me'],
      }),
      queryClient.invalidateQueries({ queryKey: ['games', id] }),
      queryClient.invalidateQueries({ queryKey: ['games', id, 'members'] }),
    ]);
  };

  const saveMutation = useMutation({
    mutationFn: (values: WishesForm) =>
      upsertMyWishes(id, {
        displayName: values.displayName,
        wishes: values.wishes || null,
        antiWishes: values.antiWishes || null,
      }),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Пожелания сохранены' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось сохранить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const addItemMutation = useMutation({
    mutationFn: () =>
      addWishlistItem(id, {
        title: itemTitle.trim(),
        comment: comment.trim() || null,
        url: itemUrl.trim() || null,
        approximatePrice: itemPrice ? Number(itemPrice) : null,
      }),
    onSuccess: async () => {
      setItemTitle('');
      setItemUrl('');
      setItemPrice('');
      setComment('');
      await invalidate();
      pushToast({ title: 'Позиция добавлена' });
    },
    onError: (error) => {
      pushToast({
        tone: 'error',
        title: 'Не удалось добавить',
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: (itemId: string) => deleteWishlistItem(id, itemId),
    onSuccess: async () => {
      await invalidate();
      pushToast({ title: 'Позиция удалена' });
    },
  });

  if (wishesQuery.isLoading) {
    return <GiftLoader label="Загружаем анкету…" />;
  }

  if (wishesQuery.isError || !wishesQuery.data) {
    return (
      <section className="flow-page page-enter">
        <div className="empty-state">
          <BrandIcon name="tag" size={40} />
          <h1 className="empty-state-title">Анкета недоступна</h1>
          <p className="status-error">
            {wishesQuery.error?.message ?? 'Не удалось открыть пожелания'}
          </p>
          <Link className="btn btn-secondary" to={`/games/${id}`}>
            К игре
          </Link>
        </div>
      </section>
    );
  }

  const data = wishesQuery.data;

  const onAddItem = (event: FormEvent) => {
    event.preventDefault();
    if (!itemTitle.trim()) return;
    if (itemUrl.trim() && !productLink(itemUrl.trim())) {
      pushToast({ tone: 'error', title: 'Вставь полную ссылку с https://' });
      return;
    }
    addItemMutation.mutate();
  };

  return (
    <section className="flow-page page-enter">
      <div className="flow-hero">
        <BrandIcon name="tag" size={40} />
        <p className="eyebrow">Подсказки для Санты</p>
        <h1 className="hub-title">Пожелания</h1>
        <p className="hub-desc">
          Необязательно, но очень помогает. Можно оставить только имя и пару
          идей.
        </p>
      </div>

      {data.meta.notifySantaOnEdit ? (
        <div className="callout-note">
          <BrandIcon name="flake" size={22} />
          <p>
            После сохранения твой Тайный Санта получит сигнал об изменениях.
          </p>
        </div>
      ) : null}

      <form
        className="form flow-panel"
        onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
      >
        <label className="field">
          <span>Имя в игре</span>
          <input
            required
            maxLength={80}
            readOnly={!data.meta.editable}
            {...form.register('displayName')}
          />
          {form.formState.errors.displayName && (
            <span className="field-error">Укажи имя от 1 до 80 символов</span>
          )}
        </label>
        <label className="field wish-note">
          <span>🎁 Хочу в подарок</span>
          <textarea
            rows={3}
            maxLength={4000}
            readOnly={!data.meta.editable}
            {...form.register('wishes')}
            placeholder="Идеи, размеры, вкусы…"
          />
        </label>
        <label className="field wish-note avoid">
          <span>🚫 Не хочу получать</span>
          <textarea
            rows={3}
            maxLength={4000}
            readOnly={!data.meta.editable}
            {...form.register('antiWishes')}
            placeholder="Например, без орехов — у меня аллергия"
          />
        </label>
        <button
          type="submit"
          className="btn btn-hero"
          disabled={saveMutation.isPending || !data.meta.editable}
        >
          {saveMutation.isPending ? 'Сохраняем…' : 'Сохранить анкету'}
        </button>
      </form>

      <div className="wishlist-section">
        {form.formState.isDirty && (
          <p role="status">В анкете есть несохранённые изменения</p>
        )}
        <div className="flow-hero flow-hero-compact">
          <BrandIcon name="gift" size={32} />
          <h2 className="hub-title">Вишлист</h2>
          <p className="hub-desc">
            Добавь конкретные подарки. Анкета и список сохраняются отдельно.
          </p>
        </div>

        {data.wishlist.length === 0 ? (
          <div className="empty-state empty-state-inline">
            <p>Пока пусто — добавь хотя бы одну подсказку, если есть идея.</p>
          </div>
        ) : (
          <ul className="wishlist-list">
            {data.wishlist.map((item) => (
              <li key={item.id}>
                <WishlistCard item={item}>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={
                      !data.meta.editable || deleteItemMutation.isPending
                    }
                    onClick={() => deleteItemMutation.mutate(item.id)}
                  >
                    Удалить
                  </button>
                </WishlistCard>
              </li>
            ))}
          </ul>
        )}

        <form className="form flow-panel" onSubmit={onAddItem}>
          <label className="field">
            <span>Название</span>
            <input
              required
              maxLength={200}
              value={itemTitle}
              onChange={(e) => setItemTitle(e.target.value)}
              disabled={!data.meta.editable}
            />
          </label>
          <label className="field">
            <span>Ссылка</span>
            <input
              inputMode="url"
              value={itemUrl}
              onChange={(e) => setItemUrl(e.target.value)}
              disabled={!data.meta.editable}
              placeholder="https://"
            />
          </label>
          <label className="field">
            <span>Примерная цена, ₽</span>
            <input
              type="number"
              min={0}
              value={itemPrice}
              onChange={(e) => setItemPrice(e.target.value)}
              disabled={!data.meta.editable}
            />
          </label>
          <label className="field">
            <span>Комментарий или ссылка на фото</span>
            <input
              maxLength={1000}
              value={comment}
              disabled={!data.meta.editable}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Например, размер M"
            />
            <small className="muted">
              Для Wildberries попробуем найти фото по артикулу. Для Ozon вставь
              сюда адрес картинки с ir-*.ozone.ru вместо комментария.
            </small>
          </label>
          {itemTitle.trim() && (
            <WishlistCard
              item={{
                title: itemTitle.trim(),
                url: itemUrl.trim(),
                comment: comment.trim(),
                approximatePrice: itemPrice ? Number(itemPrice) : null,
              }}
            />
          )}
          <button
            type="submit"
            className="btn btn-secondary"
            disabled={!data.meta.editable || addItemMutation.isPending}
          >
            {addItemMutation.isPending ? 'Добавляем…' : 'Добавить в вишлист'}
          </button>
        </form>
      </div>

      <div className="actions">
        <Link className="btn btn-tertiary" to={`/games/${id}`}>
          К игре
        </Link>
      </div>
    </section>
  );
}
