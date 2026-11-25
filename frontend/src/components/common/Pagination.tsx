import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalItems,
  pageSize,
  onPageChange,
  className = '',
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  const pageNumbers: (number | 'dots')[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pageNumbers.push(i);
    } else if (pageNumbers[pageNumbers.length - 1] !== 'dots') {
      pageNumbers.push('dots');
    }
  }

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 text-xs select-none ${className}`}>
      <span className="text-[var(--ink-muted)]">
        Hiển thị <strong className="text-[var(--ink)]">{start}–{end}</strong> / <strong className="text-[var(--ink)]">{totalItems}</strong> mục
      </span>

      <div className="flex items-center flex-wrap gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-3 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-[var(--ink)] hover:bg-[var(--canvas-hover)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 transition-colors"
          title="Trang trước"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline font-medium">Trước</span>
        </button>

        {pageNumbers.map((item, idx) =>
          item === 'dots' ? (
            <span key={`dots-${idx}`} className="px-2 py-1 text-[var(--ink-subtle)]">
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={`min-w-[32px] h-8 px-2.5 rounded-md font-semibold cursor-pointer transition-all ${
                item === page
                  ? 'bg-[#FF5733] text-white shadow-md shadow-[#FF5733]/25'
                  : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-3 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-[var(--ink)] hover:bg-[var(--canvas-hover)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 transition-colors"
          title="Trang sau"
        >
          <span className="hidden sm:inline font-medium">Sau</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export function usePagination<T>(items: T[], pageSize: number, resetKey?: string | number | boolean) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedItems = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return items.slice(startIdx, startIdx + pageSize);
  }, [items, safePage, pageSize]);

  return {
    page: safePage,
    setPage,
    pagedItems,
    totalItems: items.length,
    pageSize,
    totalPages,
  };
}
