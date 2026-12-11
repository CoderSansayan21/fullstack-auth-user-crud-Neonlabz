'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { ApiError } from '@/lib/api-client';
import { deleteUser } from '@/lib/users-api';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { TextField } from '@/components/ui/text-field';

export function DeleteAccountSection() {
  const { user, clearSession, handleUnauthorized } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!user) return null;
  const accountUser = user;
  const matches = confirmation.trim().toLowerCase() === accountUser.email.toLowerCase();

  function close() {
    if (loading) return;
    setOpen(false);
    setConfirmation('');
    setError(null);
  }

  async function confirmDelete() {
    if (loading || !matches) return;
    setLoading(true);
    setError(null);
    try {
      await deleteUser(accountUser.id);
      clearSession();
      router.replace('/login');
    } catch (requestError: unknown) {
      if (requestError instanceof ApiError && requestError.status === 404) {
        clearSession();
        router.replace('/login');
      } else if (handleUnauthorized(requestError)) {
        return;
      } else if (requestError instanceof ApiError) {
        setError(requestError.message);
      } else {
        setError('Unable to delete your account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="danger-heading" className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 id="danger-heading" className="text-xl font-semibold text-red-700">Danger zone</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">Deleting your account is permanent and cannot be undone.</p>
      <Button type="button" className="mt-5 bg-red-600 hover:bg-red-700 focus:ring-red-200" onClick={() => { setOpen(true); setError(null); }}>
        Delete my account
      </Button>
      <Modal open={open} onClose={close} closeDisabled={loading} title="Delete account">
        <div className="space-y-4">
          <p className="text-sm leading-6 text-slate-600">This permanently deletes your account and removes your access. Type your email to confirm.</p>
          {error ? <Alert aria-live="polite">{error}</Alert> : null}
          <TextField label="Your email" id="delete-email" type="email" autoComplete="email" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button type="button" className="border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" onClick={close} disabled={loading}>Cancel</Button>
            <Button type="button" className="bg-red-600 hover:bg-red-700 focus:ring-red-200" loading={loading} disabled={!matches} onClick={confirmDelete}>Delete permanently</Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
