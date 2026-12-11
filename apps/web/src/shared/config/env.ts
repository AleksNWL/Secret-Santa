export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ??
  'http://localhost:3100';

export const ENABLE_DEV_AUTH =
  import.meta.env.VITE_ENABLE_DEV_AUTH === 'true';
