'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { useAuth } from './auth-provider';
import { ApiError } from '@/lib/api-client';
import {
  type LoginFormErrors,
  type LoginFormValues,
  validateLoginForm,
} from '@/lib/validation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { useDelayedFlag } from '@/hooks/use-delayed-flag';
import { ServerWakeNotice } from '@/components/ui/server-wake-notice';

const initialValues: LoginFormValues = { email: '', password: '' };

export function LoginForm({ registered = false }: { registered?: boolean }) {
  const router = useRouter();
  const { login } = useAuth();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [topError, setTopError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const showWakeNotice = useDelayedFlag(loading);

  function updateField(field: keyof LoginFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setTopError(null);
    const validationErrors = validateLoginForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await login({ email: values.email.trim().toLowerCase(), password: values.password });
      router.replace('/dashboard');
    } catch (error: unknown) {
      if (error instanceof ApiError) setTopError(error.messages.join('. '));
      else setTopError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#b99542]/65 bg-[#232323] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:p-9">
      <div className="pointer-events-none absolute right-8 top-8 h-px w-24 bg-[#b99542]/45" />
      <div className="mb-7">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#e8c982]">Account Portal</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#f5e6c0]">Welcome back</h1>
        <p className="mt-2 text-sm text-[#b8aa8f]">Sign in to continue.</p>
      </div>
      {registered ? (
        <Alert variant="success" className="mb-5">
          Account created. Please sign in.
        </Alert>
      ) : null}
      {topError ? <Alert className="mb-5">{topError}</Alert> : null}
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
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
          autoComplete="current-password"
          value={values.password}
          onChange={(event) => updateField('password', event.target.value)}
          error={errors.password}
        />
        <Button type="submit" loading={loading} className="w-full">
          Sign in
        </Button>
        {showWakeNotice ? <ServerWakeNotice /> : null}
      </form>
      <p className="mt-6 text-center text-sm text-[#b8aa8f]">
        Need an account?{' '}
        <Link className="font-semibold text-[#e8c982] transition hover:text-[#f1d99c]" href="/register">
          Create one
        </Link>
      </p>
    </section>
  );
}
