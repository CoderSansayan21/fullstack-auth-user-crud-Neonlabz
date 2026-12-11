'use client';

import { useState } from 'react';
import { DeleteAccountSection } from './delete-account-section';
import { ProfileCard } from './profile-card';
import { UsersList } from './users-list';

export function DashboardView({ page }: { page: number }) {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <main className="min-h-dvh px-4 py-6">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Dashboard</h1>
          <p className="mt-2 text-slate-600">Manage your account and discover the community.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div className="min-w-0 space-y-6">
            <ProfileCard onUpdated={() => setReloadKey((current) => current + 1)} />
            <DeleteAccountSection />
          </div>
          <UsersList page={page} reloadToken={reloadKey} />
        </div>
      </div>
    </main>
  );
}
