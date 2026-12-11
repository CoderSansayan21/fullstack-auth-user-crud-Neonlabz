'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  loading: boolean;
}

export function PaginationControls({ page, totalPages, loading }: PaginationControlsProps) {
  const router = useRouter();
  if (totalPages <= 1) return null;

  function goToPage(nextPage: number) {
    if (loading || nextPage < 1 || nextPage > totalPages) return;
    router.push(nextPage === 1 ? '/dashboard' : `/dashboard?page=${nextPage}`);
  }

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
      <Button
        type="button"
        className="border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
        disabled={page <= 1}
        loading={false}
        onClick={() => goToPage(page - 1)}
      >
        Previous
      </Button>
      <p className="text-sm text-slate-600" aria-live="polite">
        Page {page} of {totalPages}
      </p>
      <Button
        type="button"
        className="border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
        disabled={page >= totalPages}
        loading={false}
        onClick={() => goToPage(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}
