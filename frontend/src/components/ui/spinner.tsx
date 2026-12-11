export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-dvh items-center justify-center" role="status" aria-label={label}>
      <span className="size-8 animate-spin rounded-full border-4 border-[#8a6030]/40 border-t-[#e8c982] motion-reduce:animate-none" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
