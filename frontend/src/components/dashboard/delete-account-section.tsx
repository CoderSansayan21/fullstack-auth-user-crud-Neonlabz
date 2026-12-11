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
    <section aria-labelledby="danger-heading" className="rounded-2xl border border-[#8a6030]/70 bg-[#232323] p-5 shadow-[0_18px_45px_rgba(0,0,0,0.4)] sm:p-6">
      <h2 id="danger-heading" className="text-xl font-semibold text-[#e8c982]">Danger zone</h2>
      <p className="mt-2 text-sm leading-6 text-[#b8aa8f]">Deleting your account is permanent and cannot be undone.</p>
      <Button type="button" className="mt-5 border border-[#b99542]/60 bg-[#8a6030]/35 text-[#f5e6c0] hover:bg-[#8a6030]/55 focus:ring-[#e8c982]/25" onClick={() => { setOpen(true); setError(null); }}>
        Delete my account
      </Button>
      <Modal open={open} onClose={close} closeDisabled={loading} title="Delete account">
        <div className="space-y-4">
          <p className="text-sm leading-6 text-[#b8aa8f]">This permanently deletes your account and removes your access. Type your email to confirm.</p>
          {error ? <Alert aria-live="polite">{error}</Alert> : null}
          <TextField label="Your email" id="delete-email" type="email" autoComplete="email" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button type="button" className="border border-[#b99542]/45 bg-transparent text-[#e8c982] hover:bg-[#8a6030]/20" onClick={close} disabled={loading}>Cancel</Button>
            <Button type="button" className="border border-[#b99542]/60 bg-[#8a6030]/55 text-[#f5e6c0] hover:bg-[#8a6030]/75 focus:ring-[#e8c982]/25" loading={loading} disabled={!matches} onClick={confirmDelete}>Delete permanently</Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
