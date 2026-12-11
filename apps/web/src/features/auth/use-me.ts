import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/types';
import { fetchMe } from './api';

export const meQueryKey = ['users', 'me'] as const;

export function useMe(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: fetchMe,
    enabled: options?.enabled ?? true,
    retry: (count, error) => {
      if (error instanceof ApiError && error.status === 401) {
        return false;
      }
      return count < 1;
    },
    staleTime: 60_000,
  });
}
