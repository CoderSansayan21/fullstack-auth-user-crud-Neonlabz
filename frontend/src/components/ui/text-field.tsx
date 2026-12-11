import type { InputHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function TextField({ id, label, error, className = '', ...props }: TextFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium tracking-wide text-[#e8c982]">
        {label}
      </label>
      <input
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`min-h-11 w-full rounded-lg border border-[#8a6030]/70 bg-[#17130f]/80 px-3.5 text-[#f5e6c0] outline-none transition placeholder:text-[#b8aa8f]/55 focus:border-[#e8c982] focus:ring-4 focus:ring-[#e8c982]/20 ${error ? 'border-[#d3a35f] focus:border-[#e8c982] focus:ring-[#e8c982]/25' : ''} ${className}`}
      />
      {error ? (
        <p id={errorId} className="text-sm text-[#e8c982]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
