
"use client";

import {
  CalendarDays,
  Clock3,
  RefreshCw,
} from "lucide-react";

interface EmployeeAttendanceHeaderProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function EmployeeAttendanceHeader({
  onRefresh,
  isRefreshing = false,
}: EmployeeAttendanceHeaderProps) {

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

      {/* LEFT CONTENT */}

      <div className="flex items-center gap-3">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
          <CalendarDays size={22} strokeWidth={1.8} />
        </div>

        <div>

          <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Attendance & Time Tracking
          </h1>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Manage your daily attendance and working hours.
          </p>

          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">

            <Clock3 size={13} />

            <span>
              {today}
            </span>

          </div>

        </div>

      </div>

      {/* REFRESH BUTTON */}

      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-[#2E3192]/30 hover:bg-indigo-50 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-60"
      >

        <RefreshCw
          size={15}
          className={isRefreshing ? "animate-spin" : ""}
        />

        {isRefreshing ? "Refreshing..." : "Refresh"}

      </button>

    </div>
  );
}
