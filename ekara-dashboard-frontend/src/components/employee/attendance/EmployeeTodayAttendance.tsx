
"use client";

import { Poppins } from "next/font/google";

import {
  CalendarCheck,
  Clock3,
  LogIn,
  LogOut,
  Timer,
} from "lucide-react";

import type {
  TodayEmployeeAttendanceData,
} from "@/src/types/employee/attendance.types";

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

interface EmployeeTodayAttendanceProps {
  attendance?: TodayEmployeeAttendanceData | null;
}

/* =========================================================
   STATUS CONFIG
========================================================= */

const statusConfig = {
  NOT_STARTED: {
    label: "Not Checked In",
    className: "bg-slate-50 text-slate-600 border-slate-200",
    dotClass: "bg-slate-400",
  },

  WORKING: {
    label: "Currently Working",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
  },

  COMPLETED: {
    label: "Session Completed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-500",
  },
};

/* =========================================================
   FORMAT TIME
========================================================= */

const formatTime = (
  date: string | null | undefined
): string => {
  if (!date) return "--:--";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "--:--";
  }

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
};

/* =========================================================
   FORMAT WORKING TIME
========================================================= */

const formatWorkingTime = (
  totalSeconds: number
): string => {
  const safeSeconds = Math.max(0, totalSeconds || 0);

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0"),
  ].join(":");
};

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTodayAttendance({
  attendance,
}: EmployeeTodayAttendanceProps) {

  const status = attendance?.status ?? "NOT_STARTED";

  const currentStatus = statusConfig[status];

  const attendanceDetails = [
    {
      label: "First Check In",
      value: formatTime(attendance?.first_check_in_at),
      icon: LogIn,
      iconClass: "bg-emerald-50 text-emerald-600",
      valueClass: "text-slate-800",
    },
    {
      label: "Latest Check Out",
      value: formatTime(attendance?.last_check_out_at),
      icon: LogOut,
      iconClass: "bg-blue-50 text-blue-600",
      valueClass: "text-slate-800",
    },
    {
      label: "Total Working Time",
      value: formatWorkingTime(
        attendance?.total_working_seconds ?? 0
      ),
      icon: Timer,
      iconClass: "bg-indigo-50 text-[#2E3192]",
      valueClass: "text-[#2E3192]",
    },
  ];

  return (
    <section
      className={`${poppins.className} w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]`}
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">

        {/* TITLE */}

        <div className="flex min-w-0 items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <CalendarCheck
              size={20}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">

            <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              Today's Attendance
            </h2>

            <p className="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-[11px]">
              Your attendance summary for today
            </p>

          </div>

        </div>

        {/* STATUS BADGE */}

        <div
          className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-[10px] font-semibold ${currentStatus.className}`}
        >

          <span
            className={`h-1.5 w-1.5 rounded-full ${currentStatus.dotClass} ${
              status === "WORKING" ? "animate-pulse" : ""
            }`}
          />

          {currentStatus.label}

        </div>

      </div>

      {/* =====================================================
          ATTENDANCE DETAILS
      ===================================================== */}

      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 sm:p-5">

        {attendanceDetails.map((item) => {

          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="group rounded-xl border border-slate-200/80 bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2E3192]/25 hover:shadow-[0_5px_16px_rgba(46,49,146,0.06)] sm:p-4"
            >

              <div className="flex items-center gap-3">

                {/* ICON */}

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}
                >
                  <Icon
                    size={18}
                    strokeWidth={1.8}
                  />
                </div>

                {/* DETAILS */}

                <div className="min-w-0 flex-1">

                  <p className="text-[10px] font-medium leading-4 text-slate-500 sm:text-[11px]">
                    {item.label}
                  </p>

                  <p
                    className={`mt-1 truncate text-sm font-bold tabular-nums tracking-tight sm:text-base ${item.valueClass}`}
                  >
                    {item.value}
                  </p>

                </div>

              </div>

            </div>
          );

        })}

      </div>

      {/* =====================================================
          INFORMATION
      ===================================================== */}

      <div className="px-4 pb-4 sm:px-5 sm:pb-5">

        <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 px-3.5 py-3.5">

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
            <Clock3
              size={16}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">

            <p className="text-[10px] font-semibold text-slate-800 sm:text-[11px]">
              Daily Attendance Tracking
            </p>

            <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
              Total working time includes all your completed and
              currently active check-in sessions for today.
            </p>

          </div>

        </div>

      </div>

    </section>
  );
}
