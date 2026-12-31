"use client";

import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Radio,
  CalendarDays,
  Sparkles,
  Clapperboard,
} from "lucide-react";

/* =========================================================
   PROPS
========================================================= */

interface SocialCalendarToolbarProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onCreatePost: () => void;
  onCreateLive: () => void;
  onCreateShootSchedule: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */
const SocialCalendarToolbar = ({
  currentDate,
  onPreviousMonth,
  onNextMonth,
  onToday,
  onCreatePost,
  onCreateLive,
  onCreateShootSchedule,
}: SocialCalendarToolbarProps) => {
  /* =======================================================
     FORMAT CURRENT MONTH
  ======================================================= */

  const monthYear = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      {/* TOP ACCENT */}

      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#2E3192] via-violet-500 to-indigo-300" />

      <div className="relative flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        {/* =================================================
            MONTH INFORMATION
        ================================================= */}

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 shadow-sm">
            <CalendarDays className="h-5 w-5 text-[#2E3192]" />
          </div>

          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-indigo-500" />

              <span className="text-[9px] font-bold uppercase tracking-[1.8px] text-indigo-500">
                Social Media Planner
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
              {monthYear}
            </h2>

            <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs">
              All client posting schedules and live activities in one view.
            </p>
          </div>
        </div>

        {/* =================================================
            ACTIONS
        ================================================= */}

        <div className="flex flex-wrap items-center gap-2">
          {/* MONTH NAVIGATION */}

          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 p-1">
            {/* PREVIOUS */}

            <button
              type="button"
              onClick={onPreviousMonth}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all duration-200 hover:bg-white hover:text-[#2E3192] hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>

            {/* TODAY */}

            <button
              type="button"
              onClick={onToday}
              className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 active:scale-95"
            >
              Today
            </button>

            {/* NEXT */}

            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all duration-200 hover:bg-white hover:text-[#2E3192] hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 active:scale-95"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>

          {/* ACTION DIVIDER */}

          <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />

          {/* ADD POST */}

          <button
            type="button"
            onClick={onCreatePost}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4D51C5] px-4 text-[11px] font-bold text-white shadow-md shadow-indigo-200/60 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#252879] hover:to-[#4145B5] hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 active:translate-y-0"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/15">
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>

            Add Post
          </button>

          {/* ADS LIVE */}

          <button
            type="button"
            onClick={onCreateLive}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-[11px] font-bold text-emerald-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-100 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 focus-visible:ring-offset-2 active:translate-y-0"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-100">
              <Radio className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>

            Ads Live
          </button>
          {/* SHOOT SCHEDULE */}

            <button
              type="button"
              onClick={onCreateShootSchedule}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 text-[11px] font-bold text-amber-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-100 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30 focus-visible:ring-offset-2 active:translate-y-0"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-100">
                <Clapperboard
                  className="h-3.5 w-3.5"
                  strokeWidth={2.2}
                />
              </span>

              Shoot Schedule
            </button>
        </div>
      </div>
    </div>
  );
};

export default SocialCalendarToolbar;