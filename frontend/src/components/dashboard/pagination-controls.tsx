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
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#b99542]/20 pt-4">
      <Button
        type="button"
        className="border border-[#b99542]/45 bg-transparent text-[#e8c982] hover:bg-[#8a6030]/20"
        disabled={page <= 1}
        loading={false}
        onClick={() => goToPage(page - 1)}
      >
        Previous
      </Button>
      <p className="text-sm text-[#b8aa8f]" aria-live="polite">
        Page {page} of {totalPages}
      </p>
      <Button
        type="button"
        className="border border-[#b99542]/45 bg-transparent text-[#e8c982] hover:bg-[#8a6030]/20"
        disabled={page >= totalPages}
        loading={false}
        onClick={() => goToPage(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}
