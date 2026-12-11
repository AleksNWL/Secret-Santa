import { api } from '@/shared/api/client';
import type { MyWishes, WishlistItem } from './types';

export function getMyWishes(gameId: string) {
  return api.get<MyWishes>(`/games/${gameId}/wishes/me`);
}

export function upsertMyWishes(
  gameId: string,
  payload: {
    displayName: string;
    wishes?: string | null;
    antiWishes?: string | null;
  },
) {
  return api.put<MyWishes>(`/games/${gameId}/wishes/me`, payload);
}

export function addWishlistItem(
  gameId: string,
  payload: {
    title: string;
    url?: string | null;
    approximatePrice?: number | null;
    comment?: string | null;
    priority?: number;
  },
) {
  return api.post<WishlistItem>(`/games/${gameId}/wishlist/items`, payload);
}

export function updateWishlistItem(
  gameId: string,
  itemId: string,
  payload: Partial<{
    title: string;
    url: string | null;
    approximatePrice: number | null;
    comment: string | null;
    priority: number;
  }>,
) {
  return api.patch<WishlistItem>(
    `/games/${gameId}/wishlist/items/${itemId}`,
    payload,
  );
}

export function deleteWishlistItem(gameId: string, itemId: string) {
  return api.delete<{ ok: boolean }>(
    `/games/${gameId}/wishlist/items/${itemId}`,
  );
}
