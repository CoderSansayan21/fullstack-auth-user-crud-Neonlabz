'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './auth-provider';
import { Spinner } from '@/components/ui/spinner';
import { useDelayedFlag } from '@/hooks/use-delayed-flag';
import { ServerWakeNotice } from '@/components/ui/server-wake-notice';

export function AuthGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const { status } = useAuth();
  const router = useRouter();
  const showWakeNotice = useDelayedFlag(status === 'loading');

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [router, status]);

  if (status !== 'authenticated') {
    return (
      <>
        <Spinner label="Checking your session" />
        {showWakeNotice ? <ServerWakeNotice /> : null}
      </>
    );
  }
  return children;
}

export function GuestGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const { status } = useAuth();
  const router = useRouter();
  const showWakeNotice = useDelayedFlag(status === 'loading');

  useEffect(() => {
    if (status === 'authenticated') router.replace('/dashboard');
  }, [router, status]);

  if (status === 'loading' || status === 'authenticated') {
    return (
      <>
        <Spinner label="Checking your session" />
        {showWakeNotice && status === 'loading' ? <ServerWakeNotice /> : null}
      </>
    );
  }
  return children;
}
