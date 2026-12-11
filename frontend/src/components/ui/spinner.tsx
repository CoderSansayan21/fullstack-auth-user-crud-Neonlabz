export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-dvh items-center justify-center" role="status" aria-label={label}>
      <span className="size-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
