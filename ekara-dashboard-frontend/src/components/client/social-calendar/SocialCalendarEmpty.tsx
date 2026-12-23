"use client";

import {
  CalendarDays,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import { Poppins } from "next/font/google";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarEmptyProps {
  hasFilters?: boolean;
  onReset?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarEmpty({
  hasFilters = false,
  onReset,
}: SocialCalendarEmptyProps) {
  return (
    <div
      className={`${poppins.className} relative flex min-h-[360px] w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-10 shadow-sm`}
    >
      {/* ========================= BACKGROUND ========================= */}

      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-100/40 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-blue-100/40 blur-3xl" />

      {/* ========================= CONTENT ========================= */}

      <div className="relative flex max-w-md flex-col items-center text-center">

        {/* ICON */}

        <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-[24px] border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-blue-50 shadow-[0_6px_20px_rgba(46,49,146,0.09)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2E3192] text-white shadow-lg shadow-indigo-200">
            <CalendarDays
              size={25}
              strokeWidth={1.8}
            />
          </div>

          <div className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-[#2E3192]">
            <Sparkles
              size={13}
              strokeWidth={2}
            />
          </div>
        </div>

        {/* HEADING */}

        <h3 className="mt-6 text-base font-semibold tracking-tight text-slate-800 sm:text-lg">
          {hasFilters
            ? "No posts found"
            : "No social media posts yet"}
        </h3>

        {/* DESCRIPTION */}

        <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500 sm:text-[13px]">
          {hasFilters
            ? "No social media posts match your selected filters. Try changing or resetting the filters."
            : "Your social media posting schedule will appear here once posts are added to your calendar."}
        </p>

        {/* RESET BUTTON */}

        {hasFilters && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 text-xs font-medium text-white shadow-md shadow-indigo-200/70 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-800 hover:shadow-lg hover:shadow-indigo-200 active:translate-y-0 active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            <RotateCcw
              size={14}
              strokeWidth={2}
            />
            Reset Filters
          </button>
        )}

        {/* BOTTOM ACCENT */}

        <div className="mt-7 flex items-center gap-1.5">
          <span className="h-1 w-5 rounded-full bg-[#2E3192]" />
          <span className="h-1 w-1 rounded-full bg-indigo-200" />
          <span className="h-1 w-1 rounded-full bg-indigo-200" />
        </div>
      </div>
    </div>
  );
}