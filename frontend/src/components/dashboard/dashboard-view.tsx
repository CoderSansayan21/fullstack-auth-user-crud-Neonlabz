'use client';

import { useState } from 'react';
import { DeleteAccountSection } from './delete-account-section';
import { ProfileCard } from './profile-card';
import { UsersList } from './users-list';

export function DashboardView({ page }: { page: number }) {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <main className="relative min-h-dvh overflow-hidden px-4 py-6">
      <div className="pointer-events-none absolute right-8 top-8 h-px w-40 bg-[#b99542]/25" />
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#e8c982]">Overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#f5e6c0]">Dashboard</h1>
          <p className="mt-2 text-[#b8aa8f]">Manage your account and discover the community.</p>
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
