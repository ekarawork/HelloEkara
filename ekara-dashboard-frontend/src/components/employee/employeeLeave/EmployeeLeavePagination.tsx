
"use client";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

/* ========================= Props ========================= */

interface EmployeeLeavePaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

/* ========================= Component ========================= */

export default function EmployeeLeavePagination({
  currentPage,
  totalPages,
  onPageChange,
  disabled = false,
}: EmployeeLeavePaginationProps) {

  if (totalPages <= 1) {
    return null;
  }

  /* ========================= Generate Page Numbers ========================= */

  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = [];

    if (totalPages <= 5) {
      for (let page = 1; page <= totalPages; page++) {
        pages.push(page);
      }

      return pages;
    }

    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    const startPage = Math.max(2, currentPage - 1);
    const endPage = Math.min(totalPages - 1, currentPage + 1);

    for (let page = startPage; page <= endPage; page++) {
      pages.push(page);
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    pages.push(totalPages);

    return pages;
  };

  const pageNumbers = getPageNumbers();

  /* ========================= Previous Page ========================= */

  const handlePrevious = () => {
    if (!disabled && currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  /* ========================= Next Page ========================= */

  const handleNext = () => {
    if (!disabled && currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  /* ========================= Render ========================= */

  return (
    <div className="
      flex w-full items-center justify-center
      bg-transparent px-0 py-0
      sm:w-auto
    ">
      <div className="flex items-center gap-1.5">

        {/* PREVIOUS */}

        <button
          type="button"
          onClick={handlePrevious}
          disabled={disabled || currentPage === 1}
          aria-label="Previous page"
          className="
            flex h-8 w-8
            items-center justify-center
            rounded-lg
            border border-slate-200
            bg-white
            text-slate-500
            transition-all duration-200
            hover:border-[#B9BAFF]
            hover:bg-[#F8F8FF]
            hover:text-[#2E3192]
            disabled:cursor-not-allowed
            disabled:opacity-40
            disabled:hover:border-slate-200
            disabled:hover:bg-white
            disabled:hover:text-slate-500
          "
        >
          <ChevronLeft size={16} strokeWidth={1.8} />
        </button>

        {/* PAGE NUMBERS */}

        {pageNumbers.map((page, index) => {

          if (page === "...") {
            return (
              <span
                key={`ellipsis-${index}`}
                className="
                  flex h-8 min-w-8
                  items-center justify-center
                  px-1
                  text-xs font-medium
                  text-slate-400
                "
              >
                ...
              </span>
            );
          }

          const isActive = page === currentPage;

          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page as number)}
              disabled={disabled}
              aria-current={isActive ? "page" : undefined}
              className={`
                flex h-8 min-w-8
                items-center justify-center
                rounded-lg px-2.5
                text-xs font-medium
                transition-all duration-200
                disabled:cursor-not-allowed
                disabled:opacity-60
                ${
                  isActive
                    ? "bg-[#2E3192] text-white shadow-sm"
                    : "text-slate-500 hover:bg-[#F0F0FF] hover:text-[#2E3192]"
                }
              `}
            >
              {page}
            </button>
          );
        })}

        {/* NEXT */}

        <button
          type="button"
          onClick={handleNext}
          disabled={disabled || currentPage === totalPages}
          aria-label="Next page"
          className="
            flex h-8 w-8
            items-center justify-center
            rounded-lg
            border border-slate-200
            bg-white
            text-slate-500
            transition-all duration-200
            hover:border-[#B9BAFF]
            hover:bg-[#F8F8FF]
            hover:text-[#2E3192]
            disabled:cursor-not-allowed
            disabled:opacity-40
            disabled:hover:border-slate-200
            disabled:hover:bg-white
            disabled:hover:text-slate-500
          "
        >
          <ChevronRight size={16} strokeWidth={1.8} />
        </button>

      </div>
    </div>
  );
}
