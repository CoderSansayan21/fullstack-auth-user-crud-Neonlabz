'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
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
    <main className="min-h-dvh px-4 py-8">
      <div className="mx-auto w-full max-w-3xl">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Dashboard</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
                Welcome, {user?.name}
              </h1>
              <p className="mt-2 text-slate-600">{user?.email}</p>
            </div>
            <Button type="button" loading={loading} onClick={handleLogout}>
              Logout
            </Button>
          </div>
          {error ? <Alert className="mt-6">{error}</Alert> : null}
        </section>
      </div>
    </main>
  );
}
