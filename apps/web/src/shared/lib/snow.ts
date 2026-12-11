import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'ss-snow';
const listeners = new Set<() => void>();

function readPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

let enabled = readPreference();
const getSnapshot = () => enabled;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    enabled = readPreference();
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function setSnowEnabled(next: boolean) {
  enabled = next;
  try {
    localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
  } catch {
    // Keep the setting functional for this session when storage is unavailable.
  }
  listeners.forEach((listener) => listener());
}

export function useSnowPreference() {
  return [
    useSyncExternalStore(subscribe, getSnapshot, () => true),
    setSnowEnabled,
  ] as const;
}
