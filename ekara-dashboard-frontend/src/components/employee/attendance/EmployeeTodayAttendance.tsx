
"use client";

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

interface EmployeeTodayAttendanceProps {
  attendance?: TodayEmployeeAttendanceData | null;
}

const statusConfig = {
  NOT_STARTED: {
    label: "Not Checked In",
    className: "bg-slate-100 text-slate-600",
    dotClass: "bg-slate-400",
  },

  WORKING: {
    label: "Currently Working",
    className: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },

  COMPLETED: {
    label: "Session Completed",
    className: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
};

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
    },
    {
      label: "Latest Check Out",
      value: formatTime(attendance?.last_check_out_at),
      icon: LogOut,
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Working Time",
      value: formatWorkingTime(
        attendance?.total_working_seconds ?? 0
      ),
      icon: Timer,
      iconClass: "bg-indigo-50 text-[#2E3192]",
    },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
            <CalendarCheck size={19} strokeWidth={1.8} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-800 sm:text-base">
              Today's Attendance
            </h2>

            <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
              Your attendance summary for today
            </p>
          </div>

        </div>

        <div
          className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold ${currentStatus.className}`}
        >

          <span
            className={`h-1.5 w-1.5 rounded-full ${currentStatus.dotClass} ${
              status === "WORKING" ? "animate-pulse" : ""
            }`}
          />

          {currentStatus.label}

        </div>

      </div>

      {/* ATTENDANCE DETAILS */}

      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 sm:p-5">

        {attendanceDetails.map((item) => {

          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-all duration-200 hover:border-[#2E3192]/20 hover:bg-white hover:shadow-sm"
            >

              <div className="flex items-center gap-2.5">

                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}
                >
                  <Icon size={17} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">

                  <p className="text-[10px] font-medium text-slate-400">
                    {item.label}
                  </p>

                  <p className="mt-1 truncate text-sm font-bold tabular-nums text-slate-800">
                    {item.value}
                  </p>

                </div>

              </div>

            </div>
          );

        })}

      </div>

      {/* INFORMATION */}

      <div className="px-4 pb-4 sm:px-5 sm:pb-5">

        <div className="flex items-start gap-2.5 rounded-xl border border-[#2E3192]/10 bg-[#2E3192]/[0.04] px-3.5 py-3">

          <Clock3
            size={15}
            className="mt-0.5 shrink-0 text-[#2E3192]"
            strokeWidth={1.8}
          />

          <div>

            <p className="text-[10px] font-semibold text-slate-700">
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
