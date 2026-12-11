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
  if (budget.type === 'FIXED') {
    return `${budget.min ?? 0} ${currency}`;
  }
  return `${budget.min ?? 0}–${budget.max ?? 0} ${currency}`;
}
