import { api } from '@/shared/api/client';
import { API_BASE_URL } from '@/shared/config/env';
import type { PublicUser } from '@/entities/user/types';

export function getYandexAuthUrl(returnTo?: string) {
  const url = new URL(`${API_BASE_URL}/auth/yandex`);
  if (returnTo) {
    url.searchParams.set('return_to', returnTo);
  }
  return url.toString();
}

export function fetchMe() {
  return api.get<PublicUser>('/users/me');
}

export function completeOnboarding(input: {
  displayName: string;
  avatarUrl?: string | null;
}) {
  return api.patch<PublicUser>('/users/me/onboarding', input);
}

export function updateProfile(input: {
  displayName?: string;
  avatarUrl?: string | null;
}) {
  return api.patch<PublicUser>('/users/me', input);
}

export function logout() {
  return api.post<{ ok: boolean }>('/auth/logout');
}

export function logoutAll() {
  return api.post<{ ok: boolean }>('/auth/logout-all');
}

export function deleteAccount() {
  return api.delete<{ ok: boolean }>('/users/me');
}

export function devLogin(input?: { displayName?: string; returnTo?: string }) {
  return api.post<{ redirectTo: string }>('/auth/dev/login', input ?? {});
}
