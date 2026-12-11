import type { HTMLAttributes } from 'react';

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'error' | 'success';
}

export function Alert({ variant = 'error', className = '', ...props }: AlertProps) {
  const colors =
    variant === 'success'
      ? 'border-[#e8c982]/60 bg-[#8a6030]/20 text-[#f5e6c0]'
      : 'border-[#b99542]/55 bg-[#8a6030]/20 text-[#e8c982]';
  return (
    <div
      className={`rounded-lg border px-3 py-2 text-sm shadow-[0_8px_24px_rgba(0,0,0,0.18)] ${colors} ${className}`}
      role="alert"
      {...props}
    />
  );
}
