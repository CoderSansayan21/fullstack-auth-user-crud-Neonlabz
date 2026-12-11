'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Spinner } from '@/components/ui/spinner';
import { ApiError, isAbortError } from '@/lib/api-client';
import { formatDate } from '@/lib/format';
import { getUser } from '@/lib/users-api';
import type { User } from '@/types/user';

interface UserDetailModalProps {
  userId: string | null;
  onClose: () => void;
}

export function UserDetailModal({ userId, onClose }: UserDetailModalProps) {
  const { handleUnauthorized } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    queueMicrotask(() => {
      if (controller.signal.aborted) return;
      setUser(null);
      setError(null);
      setStatus('loading');
    });

    void getUser(userId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setUser(result);
        setStatus('success');
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted || isAbortError(requestError)) return;
        if (handleUnauthorized(requestError)) return;
        setError(
          requestError instanceof ApiError && requestError.status === 404
            ? 'This user no longer exists.'
            : requestError instanceof ApiError
              ? requestError.message
              : 'Unable to load this user. Please try again.',
        );
        setStatus('error');
      });

    return () => controller.abort();
  }, [handleUnauthorized, reload, userId]);

  return (
    <Modal open={userId !== null} onClose={onClose} title="User details">
      {status === 'loading' ? (
        <div className="min-h-40">
          <Spinner label="Loading user" />
        </div>
      ) : error ? (
        <div className="space-y-4">
          <Alert>{error}</Alert>
          {error !== 'This user no longer exists.' ? (
            <Button type="button" onClick={() => setReload((current) => current + 1)}>
              Retry
            </Button>
          ) : null}
          <Button
            type="button"
            className="ml-2 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      ) : user ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-semibold text-blue-700">
              {user.name.trim().charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-slate-950" title={user.name}>
                {user.name}
              </h3>
              <p className="truncate text-sm text-slate-600" title={user.email}>
                {user.email}
              </p>
            </div>
          </div>
          <dl className="space-y-3 rounded-lg bg-slate-50 p-4 text-sm">
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
              <dt className="text-slate-500">Joined</dt>
              <dd className="text-slate-800">{formatDate(user.createdAt)}</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
              <dt className="text-slate-500">Last updated</dt>
              <dd className="text-slate-800">{formatDate(user.updatedAt)}</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
              <dt className="text-slate-500">ID</dt>
              <dd className="max-w-full truncate font-mono text-xs text-slate-800" title={user.id}>
                {user.id}
              </dd>
            </div>
          </dl>
          <Button
            type="button"
            className="w-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      ) : null}
    </Modal>
  );
}
