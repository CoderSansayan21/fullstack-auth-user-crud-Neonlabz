import type { HTMLAttributes } from 'react';

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'error' | 'success';
}

export function Alert({ variant = 'error', className = '', ...props }: AlertProps) {
  const colors =
    variant === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-red-200 bg-red-50 text-red-700';
  return (
    <div
      className={`rounded-lg border px-3 py-2 text-sm ${colors} ${className}`}
      role="alert"
      {...props}
    />
  );
}
