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
      queryClient.invalidateQueries({ queryKey: ['games', id, 'wishes', 'me'] }),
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
        url: itemUrl.trim() || null,
        approximatePrice: itemPrice ? Number(itemPrice) : null,
      }),
    onSuccess: async () => {
      setItemTitle('');
      setItemUrl('');
      setItemPrice('');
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
    return <p className="lede">Загружаем анкету…</p>;
  }

  if (wishesQuery.isError || !wishesQuery.data) {
    return (
      <p className="status-error">
        {wishesQuery.error?.message ?? 'Анкета недоступна'}
      </p>
    );
  }

  const data = wishesQuery.data;

  const onAddItem = (event: FormEvent) => {
    event.preventDefault();
    if (!itemTitle.trim()) return;
    addItemMutation.mutate();
  };

  return (
    <section className="hero">
      <h1>Пожелания</h1>
      <p className="lede">
        Заполнение необязательно для участия, но помогает Санте.
      </p>

      {data.meta.notifySantaOnEdit ? (
        <div className="status-block">
          <p>
            После сохранения ваш Тайный Санта получит уведомление об изменениях.
          </p>
        </div>
      ) : null}

      <form
        className="form"
        onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
      >
        <label className="field">
          <span>Имя в игре</span>
          <input {...form.register('displayName')} />
        </label>
        <label className="field">
          <span>Что хотелось бы получить</span>
          <textarea rows={3} {...form.register('wishes')} />
        </label>
        <label className="field">
          <span>Чего точно не хотелось бы</span>
          <textarea rows={3} {...form.register('antiWishes')} />
        </label>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={saveMutation.isPending || !data.meta.editable}
        >
          Сохранить анкету
        </button>
      </form>

      <h2>Вишлист</h2>
      <ul className="member-list">
        {data.wishlist.map((item) => (
          <li key={item.id} className="member-row">
            <div>
              <strong>{item.title}</strong>
              {item.approximatePrice !== null ? (
                <p className="muted">~{item.approximatePrice} ₽</p>
              ) : null}
              {item.url ? (
                <p>
                  <a href={item.url} target="_blank" rel="noreferrer">
                    Ссылка
                  </a>
                </p>
              ) : null}
              {item.comment ? <p className="muted">{item.comment}</p> : null}
            </div>
            <button
              type="button"
              className="btn btn-danger"
              disabled={!data.meta.editable || deleteItemMutation.isPending}
              onClick={() => deleteItemMutation.mutate(item.id)}
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>

      {data.wishlist.length === 0 ? (
        <p className="muted">Пока нет позиций в вишлисте.</p>
      ) : null}

      <form className="form" onSubmit={onAddItem}>
        <label className="field">
          <span>Название</span>
          <input
            value={itemTitle}
            onChange={(e) => setItemTitle(e.target.value)}
            disabled={!data.meta.editable}
          />
        </label>
        <label className="field">
          <span>Ссылка</span>
          <input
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
        <button
          type="submit"
          className="btn btn-secondary"
          disabled={!data.meta.editable || addItemMutation.isPending}
        >
          Добавить в вишлист
        </button>
      </form>

      <div className="actions">
        <Link className="btn btn-secondary" to={`/games/${id}`}>
          К игре
        </Link>
      </div>
    </section>
  );
}
