'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { useAuth } from './auth-provider';
import { ApiError } from '@/lib/api-client';
import {
  type RegisterFormErrors,
  type RegisterFormValues,
  validateRegisterForm,
} from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { useDelayedFlag } from '@/hooks/use-delayed-flag';
import { ServerWakeNotice } from '@/components/ui/server-wake-notice';

const initialValues: RegisterFormValues = { name: '', email: '', password: '' };

export function RegisterForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [topError, setTopError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const showWakeNotice = useDelayedFlag(loading);

  function updateField(field: keyof RegisterFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setTopError(null);
    const validationErrors = validateRegisterForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      router.replace('/login?registered=1');
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === 409) {
        setErrors({ email: error.messages.join('. ') });
      } else if (error instanceof ApiError) {
        setTopError(error.messages.join('. '));
      } else {
        setTopError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#b99542]/65 bg-[#232323] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:p-9">
      <div className="pointer-events-none absolute left-8 top-8 h-px w-24 bg-[#b99542]/45" />
      <div className="mb-7">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#e8c982]">Account Portal</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#f5e6c0]">Create your account</h1>
        <p className="mt-2 text-sm text-[#b8aa8f]">Get started with a secure account.</p>
      </div>
      {topError ? <Alert className="mb-5">{topError}</Alert> : null}
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <TextField
          id="name"
          label="Name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(event) => updateField('name', event.target.value)}
          error={errors.name}
        />
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => updateField('email', event.target.value)}
          error={errors.email}
        />
        <TextField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={(event) => updateField('password', event.target.value)}
          error={errors.password}
        />
        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
        {showWakeNotice ? <ServerWakeNotice /> : null}
      </form>
      <p className="mt-6 text-center text-sm text-[#b8aa8f]">
        Already have an account?{' '}
        <Link className="font-semibold text-[#e8c982] transition hover:text-[#f1d99c]" href="/login">
          Sign in
        </Link>
      </p>
    </section>
  );
}
