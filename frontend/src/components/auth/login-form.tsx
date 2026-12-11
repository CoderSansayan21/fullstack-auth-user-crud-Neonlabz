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

const initialValues: LoginFormValues = { email: '', password: '' };

export function LoginForm({ registered = false }: { registered?: boolean }) {
  const router = useRouter();
  const { login } = useAuth();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [topError, setTopError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-7">
        <p className="text-sm font-semibold text-blue-600">Account Portal</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-600">Sign in to continue.</p>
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
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Need an account?{' '}
        <Link className="font-semibold text-blue-600 hover:text-blue-700" href="/register">
          Create one
        </Link>
      </p>
    </section>
  );
}
