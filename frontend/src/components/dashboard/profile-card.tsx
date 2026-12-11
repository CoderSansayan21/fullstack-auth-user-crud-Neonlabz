'use client';

import { FormEvent, useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { ApiError } from '@/lib/api-client';
import { buildUpdatePayload, isProfileUnchanged } from '@/lib/profile';
import { updateUser } from '@/lib/users-api';
import { validateEmail, validateName } from '@/lib/validation';
import { formatDate } from '@/lib/format';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';

interface ProfileCardProps {
  onUpdated: () => void;
}

export function ProfileCard({ onUpdated }: ProfileCardProps) {
  const { user, updateUser: replaceUser, handleUnauthorized } = useAuth();
  const [values, setValues] = useState(() => ({ name: user?.name ?? '', email: user?.email ?? '' }));
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [topError, setTopError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!user) return null;
  const profileUser = user;

  function edit(field: 'name' | 'email', value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setTopError(null);
    setSuccess(false);
  }

  function reset() {
    setValues({ name: profileUser.name, email: profileUser.email });
    setErrors({});
    setTopError(null);
    setSuccess(false);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setTopError(null);
    setSuccess(false);
    const validationErrors: { name?: string; email?: string } = {};
    const nameError = validateName(values.name);
    const emailError = validateEmail(values.email);
    if (nameError) validationErrors.name = nameError;
    if (emailError) validationErrors.email = emailError;
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = buildUpdatePayload(profileUser, values);
    if (Object.keys(payload).length === 0) return;
    setSaving(true);
    try {
      const updated = await updateUser(profileUser.id, payload);
      replaceUser(updated);
      setValues({ name: updated.name, email: updated.email });
      setErrors({});
      setSuccess(true);
      onUpdated();
    } catch (error: unknown) {
      if (handleUnauthorized(error)) return;
      if (error instanceof ApiError && error.status === 409) {
        setErrors({ email: error.messages.join('. ') });
      } else if (error instanceof ApiError) {
        setTopError(error.message);
      } else {
        setTopError('Unable to update your profile. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="profile-heading" className="min-w-0 rounded-2xl border border-[#b99542]/45 bg-[#232323] p-5 shadow-[0_18px_45px_rgba(0,0,0,0.4)] sm:p-6">
      <h2 id="profile-heading" className="text-xl font-semibold text-[#f5e6c0]">Your profile</h2>
      <div className="mt-5 flex min-w-0 items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[#e8c982]/60 bg-[#8a6030]/30 text-lg font-semibold text-[#e8c982] shadow-[inset_0_1px_0_rgba(232,201,130,0.2),0_7px_14px_rgba(0,0,0,0.35)]">
          {profileUser.name.trim().charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold text-[#f5e6c0]" title={profileUser.name}>{profileUser.name}</p>
          <p className="truncate text-sm text-[#b8aa8f]" title={profileUser.email}>{profileUser.email}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-[#b8aa8f]">Member since {formatDate(profileUser.createdAt)}</p>
      {success ? <Alert variant="success" className="mt-5" aria-live="polite">Profile updated</Alert> : null}
      {topError ? <Alert className="mt-5" aria-live="polite">{topError}</Alert> : null}
      <form className="mt-5 space-y-4" onSubmit={save} noValidate>
        <TextField id="profile-name" label="Name" type="text" autoComplete="name" value={values.name} onChange={(event) => edit('name', event.target.value)} error={errors.name} />
        <TextField id="profile-email" label="Email" type="email" autoComplete="email" value={values.email} onChange={(event) => edit('email', event.target.value)} error={errors.email} />
        <div className="flex flex-wrap gap-3 pt-1">
          <Button type="submit" loading={saving} disabled={isProfileUnchanged(profileUser, values)}>Save changes</Button>
          <Button type="button" className="border border-[#b99542]/45 bg-transparent text-[#e8c982] hover:bg-[#8a6030]/20" onClick={reset} disabled={saving}>Reset</Button>
        </div>
      </form>
    </section>
  );
}
