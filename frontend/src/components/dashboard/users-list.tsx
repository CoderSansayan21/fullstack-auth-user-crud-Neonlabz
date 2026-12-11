'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { USERS_PER_PAGE } from '@/lib/config';
import { formatDate } from '@/lib/format';
import { useUsers } from '@/hooks/use-users';
import { PaginationControls } from './pagination-controls';
import { UserDetailModal } from './user-detail-modal';

function UserSkeleton() {
  return (
    <div className="flex animate-pulse motion-reduce:animate-none items-center gap-3 px-1 py-3" aria-hidden="true">
      <span className="size-10 shrink-0 rounded-full bg-slate-200" />
      <span className="min-w-0 flex-1 space-y-2">
        <span className="block h-3 w-2/5 rounded bg-slate-200" />
        <span className="block h-3 w-3/5 rounded bg-slate-200" />
      </span>
    </div>
  );
}

export function UsersList({ page, reloadToken = 0 }: { page: number; reloadToken?: number }) {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const { data, meta, status, error, refetch } = useUsers(page, USERS_PER_PAGE, reloadToken);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (meta && meta.totalPages > 0 && page > meta.totalPages) {
      router.replace(meta.totalPages === 1 ? '/dashboard' : `/dashboard?page=${meta.totalPages}`);
    }
  }, [meta, page, router]);

  const firstLoad = status === 'loading' && meta === null && data.length === 0;
  const showRows = data.length > 0 && !firstLoad;

  return (
    <section aria-labelledby="users-heading" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="users-heading" className="text-xl font-semibold text-slate-950">
          Users ({meta?.total ?? 0})
        </h2>
      </div>
      <div className="mt-4" aria-busy={status === 'loading'}>
        {firstLoad ? (
          <div className="divide-y divide-slate-100">
            <UserSkeleton />
            <UserSkeleton />
            <UserSkeleton />
            <UserSkeleton />
          </div>
        ) : error && !showRows ? (
          <div className="space-y-3">
            <Alert>{error}</Alert>
            <Button type="button" onClick={refetch}>
              Retry
            </Button>
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-600">
            No users found.
          </div>
        ) : (
          <>
            {error ? <Alert className="mb-3">{error}</Alert> : null}
            <div className={`space-y-1 ${status === 'loading' ? 'opacity-60' : ''}`}>
              {data.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="flex min-h-16 w-full min-w-0 items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
                  onClick={() => setSelectedUserId(item.id)}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                    {item.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="min-w-0 truncate font-medium text-slate-950" title={item.name}>
                        {item.name}
                      </span>
                      {item.id === currentUser?.id ? (
                        <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                          You
                        </span>
                      ) : null}
                    </span>
                    <span className="block truncate text-sm text-slate-600" title={item.email}>
                      {item.email}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-xs text-slate-500 sm:block">Joined {formatDate(item.createdAt)}</span>
                </button>
              ))}
            </div>
            {meta ? <PaginationControls page={page} totalPages={meta.totalPages} loading={status === 'loading'} /> : null}
          </>
        )}
      </div>
      <UserDetailModal key={selectedUserId ?? 'closed'} userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
    </section>
  );
}
