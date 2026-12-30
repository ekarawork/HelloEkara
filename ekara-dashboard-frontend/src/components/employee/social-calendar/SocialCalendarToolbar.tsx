
"use client";

import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CalendarDays,
  Radio,
} from "lucide-react";

import { Poppins } from "next/font/google";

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

interface SocialCalendarToolbarProps {
  currentDate: Date;
  isLoading?: boolean;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onRefresh?: () => void;
  onCreateLive: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

const SocialCalendarToolbar = ({
  currentDate,
  isLoading = false,
  onPreviousMonth,
  onNextMonth,
  onToday,
  onRefresh,
  onCreateLive,
}: SocialCalendarToolbarProps) => {

  /* FORMAT CURRENT MONTH */

  const monthYear = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className={`
        ${poppins.className}
        relative box-border
        flex w-full min-w-0 flex-col
        gap-4 overflow-hidden
        rounded-2xl
        border border-indigo-100
        bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/50
        p-3.5
        shadow-[0_2px_10px_rgba(15,23,42,0.025)]
        sm:p-5
        lg:flex-row lg:items-center lg:justify-between
      `}
    >

      {/* DECORATIVE BACKGROUND */}

      <div className="pointer-events-none absolute -right-8 -top-12 h-32 w-32 rounded-full bg-indigo-100/50 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/40 blur-3xl" />

      {/* MONTH INFORMATION */}

      <div className="relative flex min-w-0 items-center gap-3">

        {/* ICON */}

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm sm:h-12 sm:w-12">
          <CalendarDays
            size={21}
            strokeWidth={1.8}
          />
        </div>

        {/* MONTH DETAILS */}

        <div className="min-w-0">

          <h2 className="break-words text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            {monthYear}
          </h2>

          <p className="mt-1 text-[10px] font-medium leading-4 text-slate-500 sm:text-xs">
            View your social media posting schedule in one place.
          </p>

        </div>

      </div>

      {/* ACTIONS */}

      <div className="relative flex min-w-0 flex-wrap items-center gap-2">

        {/* PREVIOUS MONTH */}

        <button
          type="button"
          onClick={onPreviousMonth}
          disabled={isLoading}
          aria-label="Previous month"
          className="
            inline-flex h-9 w-9 shrink-0
            items-center justify-center
            rounded-xl
            border border-slate-200/80
            bg-white
            text-slate-500
            shadow-sm
            transition-all duration-200
            hover:-translate-y-0.5
            hover:border-indigo-200
            hover:bg-indigo-50
            hover:text-[#2E3192]
            hover:shadow-sm
            focus:outline-none
            focus:ring-2 focus:ring-[#2E3192]/15
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          <ChevronLeft size={17} strokeWidth={2} />
        </button>

        {/* TODAY */}

        <button
          type="button"
          onClick={onToday}
          disabled={isLoading}
          className="
            inline-flex h-9 shrink-0
            items-center justify-center
            rounded-xl
            border border-indigo-100
            bg-white
            px-4
            text-[10px] font-semibold
            text-[#2E3192]
            shadow-sm
            transition-all duration-200
            hover:-translate-y-0.5
            hover:border-indigo-200
            hover:bg-indigo-50
            focus:outline-none
            focus:ring-2 focus:ring-[#2E3192]/15
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          Today
        </button>

        {/* NEXT MONTH */}

        <button
          type="button"
          onClick={onNextMonth}
          disabled={isLoading}
          aria-label="Next month"
          className="
            inline-flex h-9 w-9 shrink-0
            items-center justify-center
            rounded-xl
            border border-slate-200/80
            bg-white
            text-slate-500
            shadow-sm
            transition-all duration-200
            hover:-translate-y-0.5
            hover:border-indigo-200
            hover:bg-indigo-50
            hover:text-[#2E3192]
            hover:shadow-sm
            focus:outline-none
            focus:ring-2 focus:ring-[#2E3192]/15
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          <ChevronRight size={17} strokeWidth={2} />
        </button>

        {/* DIVIDER */}

        <div className="mx-0.5 hidden h-7 w-px bg-slate-200 sm:block" />

        {/* ADS LIVE */}

        <button
          type="button"
          onClick={onCreateLive}
          disabled={isLoading}
          className="
            inline-flex h-9 shrink-0
            items-center justify-center gap-1.5
            rounded-xl
            border border-emerald-200
            bg-gradient-to-br from-emerald-50 to-white
            px-3
            text-[10px] font-semibold
            text-emerald-700
            shadow-sm
            transition-all duration-200
            hover:-translate-y-0.5
            hover:border-emerald-300
            hover:bg-emerald-50
            hover:shadow-sm
            focus:outline-none
            focus:ring-2 focus:ring-emerald-500/15
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          <Radio size={14} strokeWidth={2} />

          Ads Live
        </button>

        {/* REFRESH */}

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            aria-label="Refresh calendar"
            title="Refresh calendar"
            className="
              inline-flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-xl
              border border-indigo-100
              bg-gradient-to-br from-indigo-50 to-white
              text-[#2E3192]
              shadow-sm
              transition-all duration-200
              hover:-translate-y-0.5
              hover:border-indigo-200
              hover:bg-indigo-50
              hover:shadow-sm
              focus:outline-none
              focus:ring-2 focus:ring-[#2E3192]/15
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            <RefreshCw
              size={15}
              strokeWidth={2}
              className={isLoading ? "animate-spin" : ""}
            />
          </button>
        )}

      </div>

    </div>
  );
};

export default SocialCalendarToolbar;
