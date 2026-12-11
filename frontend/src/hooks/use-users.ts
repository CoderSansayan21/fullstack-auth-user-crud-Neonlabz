'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError, isAbortError } from '@/lib/api-client';
import { listUsers } from '@/lib/users-api';
import type { PaginationMeta, User } from '@/types/user';
import { useAuth } from '@/components/auth/auth-provider';

type UsersStatus = 'loading' | 'success' | 'error';

interface UsersState {
  data: User[];
  meta: PaginationMeta | null;
  status: UsersStatus;
  error: string | null;
  refetch: () => void;
}

export function useUsers(page: number, limit: number, reloadToken = 0): UsersState {
  const { handleUnauthorized } = useAuth();
  const [data, setData] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<UsersStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  const refetch = useCallback(() => setReload((current) => current + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (controller.signal.aborted) return;
      setStatus('loading');
      setError(null);
    });

    void listUsers({ page, limit }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setData(result.data);
        setMeta(result.meta);
        setStatus('success');
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted || isAbortError(requestError)) return;
        if (handleUnauthorized(requestError)) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Unable to load users. Please try again.',
        );
        setStatus('error');
      });

    return () => controller.abort();
  }, [handleUnauthorized, limit, page, reload, reloadToken]);

  return { data, meta, status, error, refetch };
}
