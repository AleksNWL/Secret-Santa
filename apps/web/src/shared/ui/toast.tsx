import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  ToastContext,
  type ToastItem,
  type ToastTone,
} from './toast-context';

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = crypto.randomUUID();
    setItems((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-live="polite">
        {items.map((item) => (
          <ToastCard key={item.id} item={item} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ item }: { item: ToastItem }) {
  const toneClass: Record<ToastTone, string> = {
    default: '',
    error: ' toast-error',
    success: ' toast-success',
  };

  return (
    <div className={`toast${toneClass[item.tone ?? 'default']}`}>
      <p className="toast-title">{item.title}</p>
      {item.description ? (
        <p className="toast-description">{item.description}</p>
      ) : null}
    </div>
  );
}
