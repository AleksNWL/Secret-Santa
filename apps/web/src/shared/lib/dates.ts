/** Convert datetime-local value (local) to ISO string with offset. */
export function localInputToIso(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid date');
  }
  return date.toISOString();
}

export function isoToLocalInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDateTime(iso: string, timeZone?: string) {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: timeZone || undefined,
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString('ru-RU');
  }
}

export function formatBudget(budget: {
  type: string;
  currency: string;
  min: number | null;
  max: number | null;
}) {
  const currency = budget.currency || 'RUB';
  const amount = (value: number | null) => (value ?? 0).toLocaleString('ru-RU');
  const unit = currency === 'RUB' ? '₽' : currency;
  if (budget.type === 'FIXED') {
    return `${amount(budget.min)} ${unit}`;
  }
  return `${amount(budget.min)}–${amount(budget.max)} ${unit}`;
}

/** Short relative countdown for hub / invite cards. */
export function formatCountdown(iso: string, now = Date.now()): string {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return '—';
  const diff = target - now;
  if (diff <= 0) return 'сейчас';
  if (diff < 60000) return 'меньше минуты';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} мин`;
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 24) return `${hours} ч`;
  const days = Math.floor(hours / 24);
  return `${days} д`;
}
