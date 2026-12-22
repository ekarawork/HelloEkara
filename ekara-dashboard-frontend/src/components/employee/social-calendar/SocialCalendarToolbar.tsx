
"use client";

import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Radio,
} from "lucide-react";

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
  /* ========================= FORMAT MONTH ========================= */

  const monthYear = currentDate.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  /* ========================= RENDER ========================= */

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

      {/* MONTH INFORMATION */}

      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          {monthYear}
        </h2>

        <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
          Your assigned social media posts and live activities in one view.
        </p>
      </div>

      {/* ACTIONS */}

      <div className="flex flex-wrap items-center gap-2">

        {/* PREVIOUS MONTH */}

        <button
          type="button"
          onClick={onPreviousMonth}
          aria-label="Previous month"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all duration-200 hover:bg-slate-50 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2E3192]/10 active:scale-95"
        >
          <ChevronLeft
            size={15}
            strokeWidth={1.8}
          />
        </button>

        {/* TODAY */}

        <button
          type="button"
          onClick={onToday}
          className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2E3192]/10 active:scale-[0.98]"
        >
          Today
        </button>


        {/* NEXT MONTH */}

        <button
          type="button"
          onClick={onNextMonth}
          aria-label="Next month"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all duration-200 hover:bg-slate-50 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2E3192]/10 active:scale-95"
        >
          <ChevronRight
            size={15}
            strokeWidth={1.8}
          />
        </button>

        {/* ADS LIVE */}

        <button
          type="button"
          onClick={onCreateLive}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-[10px] font-semibold text-emerald-700 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:ring-offset-1 active:scale-[0.98]"
        >
          <Radio
            size={14}
            strokeWidth={2}
          />

          Ads Live
        </button>
        
        {/* REFRESH */}

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            aria-label="Refresh calendar"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              className={isLoading ? "animate-spin" : ""}
            />

            Refresh
          </button>
        )}

      </div>
    </div>
  );
};

export default SocialCalendarToolbar;
