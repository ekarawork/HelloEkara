
"use client";

import {
  CalendarDays,
  Plus,
  SearchX,
  RotateCcw,
} from "lucide-react";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveEmptyStateProps {
  isFiltered?: boolean;

  onApplyLeave?: () => void;

  onClearFilters?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveEmptyState({
  isFiltered = false,
  onApplyLeave,
  onClearFilters,
}: EmployeeLeaveEmptyStateProps) {

  /* =======================================================
     FILTERED EMPTY STATE
  ======================================================= */

  if (isFiltered) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-12 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:py-16">

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
          <SearchX
            size={29}
            className="text-amber-500"
          />
        </div>

        <h3 className="mt-5 text-base font-bold text-slate-800">
          No Matching Leave Requests
        </h3>

        <p className="mt-2 max-w-sm text-xs leading-6 text-slate-400">
          We couldn't find any leave requests matching your
          selected filters. Try changing or clearing your filters.
        </p>

        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-5 text-xs font-semibold text-[#2E3192] transition hover:bg-indigo-100"
          >
            <RotateCcw size={14} />
            Clear Filters
          </button>
        )}

      </div>
    );
  }

  /* =======================================================
     DEFAULT EMPTY STATE
  ======================================================= */

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-12 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:py-16">

      {/* ICON */}

      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50">
        <CalendarDays
          size={35}
          strokeWidth={1.6}
          className="text-[#2E3192]"
        />
      </div>

      {/* CONTENT */}

      <h3 className="mt-5 text-base font-bold text-slate-800">
        No Leave Requests Yet
      </h3>

      <p className="mt-2 max-w-sm text-xs leading-6 text-slate-400">
        You haven't submitted any leave requests yet.
        Apply for leave whenever you need time off.
      </p>

      {/* ACTION */}

      {onApplyLeave && (
        <button
          type="button"
          onClick={onApplyLeave}
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#252878]"
        >
          <Plus size={15} />
          Apply for Leave
        </button>
      )}

      {/* FOOTNOTE */}

      <div className="mt-7 flex items-center gap-2 text-[10px] text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Your leave history will appear here
      </div>

    </div>
  );
}
