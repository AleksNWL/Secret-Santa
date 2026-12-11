const KEY = 'ss_return_to';

export function saveReturnTo(path: string) {
  if (!path.startsWith('/') || path.startsWith('//')) {
    return;
  }
  sessionStorage.setItem(KEY, path);
}

export function peekReturnTo(): string | null {
  return sessionStorage.getItem(KEY);
}

export function consumeReturnTo(fallback = '/games'): string {
  const value = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return fallback;
  }
  return value;
}
