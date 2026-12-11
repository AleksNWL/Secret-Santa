import { API_BASE_URL } from '@/shared/config/env';
import { ApiError, type ApiErrorBody } from './types';

export { API_BASE_URL };

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: 'include',
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch (error) {
    throw new ApiError({
      code: 'NETWORK_ERROR',
      message:
        error instanceof Error ? error.message : 'Network request failed',
      status: 0,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload = isJson
    ? ((await response.json()) as ApiErrorBody | T)
    : await response.text();

  if (!response.ok) {
    const errorBody = (isJson ? payload : {}) as ApiErrorBody;
    throw new ApiError({
      code: errorBody.code ?? 'UNKNOWN',
      message:
        errorBody.message ??
        (typeof payload === 'string' && payload
          ? payload
          : `Request failed with status ${response.status}`),
      status: response.status,
      details: errorBody.details,
    });
  }

  return payload as T;
}

async function uploadFile<T>(path: string, file: File, fieldName = 'file'): Promise<T> {
  const body = new FormData();
  body.append(fieldName, file);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      credentials: 'include',
      body,
    });
  } catch (error) {
    throw new ApiError({
      code: 'NETWORK_ERROR',
      message:
        error instanceof Error ? error.message : 'Network request failed',
      status: 0,
    });
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload = isJson
    ? ((await response.json()) as ApiErrorBody | T)
    : await response.text();

  if (!response.ok) {
    const errorBody = (isJson ? payload : {}) as ApiErrorBody;
    throw new ApiError({
      code: errorBody.code ?? 'UNKNOWN',
      message:
        errorBody.message ??
        (typeof payload === 'string' && payload
          ? payload
          : `Request failed with status ${response.status}`),
      status: response.status,
      details: errorBody.details,
    });
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, init?: RequestOptions) =>
    request<T>(path, { ...init, method: 'GET' }),
  post: <T>(path: string, body?: unknown, init?: RequestOptions) =>
    request<T>(path, { ...init, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, init?: RequestOptions) =>
    request<T>(path, { ...init, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, init?: RequestOptions) =>
    request<T>(path, { ...init, method: 'PATCH', body }),
  delete: <T>(path: string, init?: RequestOptions) =>
    request<T>(path, { ...init, method: 'DELETE' }),
  upload: <T>(path: string, file: File, fieldName?: string) =>
    uploadFile<T>(path, file, fieldName),
};
