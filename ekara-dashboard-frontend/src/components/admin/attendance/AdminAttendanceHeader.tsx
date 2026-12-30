
"use client";

import { Poppins } from "next/font/google";

import {
  CalendarDays,
  Clock3,
  RefreshCw,
  Users,
  CalendarCheck,
} from "lucide-react";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface AdminAttendanceHeaderProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function AdminAttendanceHeader({
  onRefresh,
  isRefreshing = false,
}: AdminAttendanceHeaderProps) {

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const isRefreshDisabled = isRefreshing || !onRefresh;

  return (
    <section className={`${poppins.className} w-full`}>
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] sm:p-5 lg:flex-row lg:items-center lg:justify-between">

        {/* =====================================================
            HEADING
        ===================================================== */}

        <div className="flex min-w-0 items-start gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <CalendarDays
              size={22}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">

            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              Attendance & Time Tracking
            </h1>

            <p className="mt-1 text-[11px] font-medium leading-5 text-slate-500 sm:text-xs">
              Monitor employee attendance, check-in activity, working hours and approved leaves.
            </p>

            {/* ATTENDANCE INFORMATION */}

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-medium text-slate-500 sm:text-[11px]">

              <span className="inline-flex items-center gap-1.5">
                <Clock3
                  size={13}
                  className="shrink-0 text-[#2E3192]"
                />
                {today}
              </span>

              <span className="hidden text-slate-300 sm:inline">
                |
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Users
                  size={13}
                  className="shrink-0 text-[#2E3192]"
                />
                Employee Attendance
              </span>

              <span className="hidden text-slate-300 sm:inline">
                |
              </span>

              <span className="inline-flex items-center gap-1.5">
                <CalendarCheck
                  size={13}
                  className="shrink-0 text-[#2E3192]"
                />
                Approved Leave Overview
              </span>

            </div>

          </div>

        </div>

        {/* =====================================================
            ACTIONS
        ===================================================== */}

        <div className="flex w-full items-center lg:w-auto lg:justify-end">

          {/* REFRESH BUTTON */}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshDisabled}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <RefreshCw
              size={15}
              className={isRefreshing ? "animate-spin" : ""}
            />

            {isRefreshing ? "Refreshing..." : "Refresh"}
          </button>

        </div>

      </div>
    </section>
  );
}
