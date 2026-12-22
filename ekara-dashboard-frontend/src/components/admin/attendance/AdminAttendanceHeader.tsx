
"use client";

import {
  CalendarDays,
  Clock3,
  RefreshCw,
  Users,
  CalendarCheck,
} from "lucide-react";

interface AdminAttendanceHeaderProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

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

  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      {/* Left Section */}
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
          <CalendarDays size={25} />
        </div>

        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            Attendance & Time Tracking
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor employee attendance, check-in activity, working hours and approved leaves.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={14} className="text-[#2E3192]" />
              {today}
            </span>

            <span className="text-gray-300">|</span>

            <span className="inline-flex items-center gap-1.5">
              <Users size={14} className="text-[#2E3192]" />
              Employee Attendance
            </span>

            <span className="text-gray-300">|</span>

            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck size={14} className="text-[#2E3192]" />
              Approved Leave Overview
            </span>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing || !onRefresh}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 hover:border-[#2E3192]/30 hover:bg-[#2E3192]/5 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={isRefreshing ? "animate-spin" : ""}
          />

          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    </div>
  );
}
