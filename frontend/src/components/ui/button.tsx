import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

export function Button({ loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg border border-[#e8c982]/80 bg-[#c6a15b] px-5 py-2.5 text-sm font-semibold text-[#17130b] shadow-[0_8px_18px_rgba(0,0,0,0.35)] transition duration-200 hover:bg-[#d1ad69] focus:outline-none focus:ring-2 focus:ring-[#e8c982]/55 disabled:cursor-not-allowed disabled:opacity-60 ${props.className ?? ''}`}
    >
      {loading ? 'Working…' : children}
    </button>
  );
}
