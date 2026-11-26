import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  const { page, totalPages, total, limit } = pagination;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#E9E5F1] px-5 py-3.5 bg-white rounded-b-2xl">
      <p className="text-xs text-[#77758E]">
        Showing <span className="font-semibold text-[#25233D]">{start}</span>–
        <span className="font-semibold text-[#25233D]">{end}</span> of{' '}
        <span className="font-semibold text-[#25233D]">{total}</span> results
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E9E5F1] bg-white px-3 py-1.5 text-xs font-semibold text-[#25233D] hover:bg-[#F6F4FA] hover:border-[#7657E8]/40 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </button>
        <span className="text-xs font-semibold text-[#77758E] px-2 tabular-nums">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E9E5F1] bg-white px-3 py-1.5 text-xs font-semibold text-[#25233D] hover:bg-[#F6F4FA] hover:border-[#7657E8]/40 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
