'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export function AppHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      await logout();
      router.replace('/login');
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : 'Unable to log out. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center justify-between gap-3 px-4">
        <span className="truncate text-base font-bold text-slate-950">Account Portal</span>
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden max-w-40 truncate text-sm text-slate-600 sm:block" title={user?.name}>
            {user?.name}
          </span>
          <Button type="button" loading={loading} onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>
      {error ? (
        <div className="mx-auto w-full max-w-5xl px-4 pb-3" aria-live="polite">
          <Alert>{error}</Alert>
        </div>
      ) : null}
    </header>
  );
}
