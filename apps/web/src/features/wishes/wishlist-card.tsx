import { useState, type ReactNode } from 'react';
import { preview } from './preview';
import type { WishlistItem } from './types';

type Item = Pick<
  WishlistItem,
  'title' | 'url' | 'comment' | 'approximatePrice'
>;
export function WishlistCard({
  item,
  children,
}: {
  item: Item;
  children?: ReactNode;
}) {
  const { link, store, photo, comment } = preview(item.url, item.comment);
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <div className="wishlist-item">
      <div className="product-art" aria-hidden="true">
        {photo && failed !== photo ? (
          <img
            key={photo}
            src={photo}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            alt=""
            onError={() => setFailed(photo)}
          />
        ) : store === 'Wildberries' ? (
          'WB'
        ) : store === 'Ozon' ? (
          'OZON'
        ) : (
          '🎁'
        )}
      </div>
      <div className="product-info">
        <strong>{item.title}</strong>
        {item.approximatePrice != null && (
          <span>≈ {item.approximatePrice.toLocaleString('ru-RU')} ₽</span>
        )}
        {comment && <span>{comment}</span>}
        {link && (
          <a href={link.href} rel="noreferrer noopener" target="_blank">
            {store} ↗
          </a>
        )}
      </div>
      {children}
    </div>
  );
}
