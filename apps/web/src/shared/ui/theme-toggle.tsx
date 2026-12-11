import { useEffect, useState } from 'react';
import {
  applyTheme,
  getStoredTheme,
  persistTheme,
  resolveTheme,
  type ThemeMode,
} from '@/shared/lib/theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => resolveTheme(getStoredTheme()));

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggle = () => {
    const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
    persistTheme(next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему'}
      title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
    >
      {theme === 'light' ? 'Тёмная' : 'Светлая'}
    </button>
  );
}
