
"use client";

import { Poppins } from "next/font/google";

import {
  CalendarDays,
  Plus,
  SearchX,
  RotateCcw,
  Sparkles,
} from "lucide-react";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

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
      <div className={`
        ${poppins.className}
        relative flex min-h-[300px]
        w-full flex-col items-center justify-center
        overflow-hidden rounded-2xl
        border border-slate-200/80
        bg-white px-5 py-12 text-center
        shadow-[0_3px_14px_rgba(15,23,42,0.035)]
        sm:min-h-[340px] sm:py-14
      `}>

        {/* BACKGROUND ACCENT */}

        <div className="
          pointer-events-none absolute
          -right-16 -top-20
          h-44 w-44 rounded-full
          bg-amber-50/70 blur-3xl
        " />

        {/* ICON */}

        <div className="
          relative flex h-16 w-16
          items-center justify-center
          rounded-2xl
          border border-amber-100
          bg-gradient-to-br from-amber-50 to-orange-50
          text-amber-500
          shadow-sm shadow-amber-100/50
        ">
          <SearchX
            size={29}
            strokeWidth={1.7}
          />
        </div>

        {/* CONTENT */}

        <h3 className="
          relative mt-5
          text-sm font-bold tracking-tight
          text-slate-800 sm:text-base
        ">
          No Matching Leave Requests
        </h3>

        <p className="
          relative mt-2
          max-w-sm text-[11px]
          leading-6 text-slate-400
          sm:text-xs
        ">
          We couldn't find any leave requests matching your
          selected filters. Try changing or clearing your filters.
        </p>

        {/* ACTION */}

        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="
              relative mt-5
              inline-flex h-10
              items-center justify-center gap-2
              rounded-xl
              border border-indigo-100
              bg-indigo-50
              px-5
              text-xs font-semibold
              text-[#2E3192]
              transition-all duration-200
              hover:border-indigo-200
              hover:bg-indigo-100
              active:scale-[0.98]
            "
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
    <div className={`
      ${poppins.className}
      relative flex min-h-[340px]
      w-full flex-col items-center justify-center
      overflow-hidden rounded-2xl
      border border-slate-200/80
      bg-white px-5 py-12 text-center
      shadow-[0_3px_14px_rgba(15,23,42,0.035)]
      sm:min-h-[380px] sm:py-14
    `}>

      {/* =====================================================
          BACKGROUND ACCENTS
      ===================================================== */}

      <div className="
        pointer-events-none absolute
        -left-16 -top-20
        h-48 w-48 rounded-full
        bg-indigo-50/80 blur-3xl
      " />

      <div className="
        pointer-events-none absolute
        -bottom-20 -right-16
        h-48 w-48 rounded-full
        bg-blue-50/70 blur-3xl
      " />

      {/* =====================================================
          ICON
      ===================================================== */}

      <div className="
        relative flex h-[76px] w-[76px]
        items-center justify-center
        rounded-[22px]
        border border-indigo-100
        bg-gradient-to-br
        from-indigo-50 via-white to-blue-50
        text-[#2E3192]
        shadow-[0_5px_18px_rgba(46,49,146,0.08)]
      ">
        <CalendarDays
          size={35}
          strokeWidth={1.6}
        />

        <div className="
          absolute -right-2 -top-2
          flex h-7 w-7 items-center justify-center
          rounded-xl border-2 border-white
          bg-[#2E3192] text-white
          shadow-sm
        ">
          <Plus size={14} strokeWidth={2.5} />
        </div>
      </div>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <div className="relative mt-5">
        <h3 className="
          text-sm font-bold
          tracking-tight text-slate-800
          sm:text-base
        ">
          No Leave Requests Yet
        </h3>

        <p className="
          mx-auto mt-2 max-w-sm
          text-[11px] leading-6
          text-slate-400 sm:text-xs
        ">
          You haven't submitted any leave requests yet.
          Apply for leave whenever you need time off.
        </p>
      </div>

      {/* =====================================================
          ACTION
      ===================================================== */}

      {onApplyLeave && (
        <button
          type="button"
          onClick={onApplyLeave}
          className="
            relative mt-6
            inline-flex h-10
            items-center justify-center gap-2
            rounded-xl
            bg-gradient-to-r
            from-[#2E3192] to-[#4549B5]
            px-5
            text-xs font-semibold text-white
            shadow-[0_4px_12px_rgba(46,49,146,0.20)]
            transition-all duration-200
            hover:-translate-y-0.5
            hover:shadow-[0_7px_16px_rgba(46,49,146,0.25)]
            active:translate-y-0
            active:scale-[0.98]
          "
        >
          <Plus size={15} strokeWidth={2.3} />
          Apply for Leave
        </button>
      )}

      {/* =====================================================
          FOOTNOTE
      ===================================================== */}

      <div className="
        relative mt-7
        flex items-center gap-2
        rounded-full
        border border-emerald-100
        bg-emerald-50/70
        px-3.5 py-2
      ">
        <Sparkles
          size={12}
          className="text-emerald-500"
        />

        <span className="
          text-[10px] font-medium
          text-emerald-700
        ">
          Your leave history will appear here
        </span>
      </div>

    </div>
  );
}
