
"use client";

import {
  CalendarCheck,
  CalendarX,
  ClockAlert,
  Clock3,
  TrendingUp,
} from "lucide-react";

interface EmployeeAttendanceStatsProps {
  presentDays?: number;
  absentDays?: number;
  lateDays?: number;
  totalWorkingHours?: string;
  attendancePercentage?: number;
  isLoading?: boolean;
}

export default function EmployeeAttendanceStats({
  presentDays = 0,
  absentDays = 0,
  lateDays = 0,
  totalWorkingHours = "0h 00m",
  attendancePercentage = 0,
  isLoading = false,
}: EmployeeAttendanceStatsProps) {

  const safePercentage = Number.isFinite(attendancePercentage)
    ? Math.min(100, Math.max(0, attendancePercentage))
    : 0;

  const stats = [
    {
      title: "Present Days",
      value: presentDays,
      subtitle: "Days attended this month",
      icon: CalendarCheck,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      valueColor: "text-slate-800",
    },
    {
      title: "Absent Days",
      value: absentDays,
      subtitle: "Days not attended",
      icon: CalendarX,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      valueColor: "text-slate-800",
    },
    {
      title: "Late Days",
      value: lateDays,
      subtitle: "Late check-ins this month",
      icon: ClockAlert,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      valueColor: "text-slate-800",
    },
    {
      title: "Total Working Hours",
      value: totalWorkingHours,
      subtitle: "Total hours worked this month",
      icon: Clock3,
      iconBg: "bg-[#2E3192]/10",
      iconColor: "text-[#2E3192]",
      valueColor: "text-slate-800",
    },
  ];

  return (
    <section className="space-y-4">

      {/* SECTION HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-800 sm:text-base">
            Monthly Attendance Overview
          </h2>

          <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
            Your attendance summary for the current month.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg bg-[#2E3192]/5 px-3 py-2 text-[#2E3192]">
          <TrendingUp size={14} />

          <span className="text-[10px] font-semibold sm:text-xs">
            Monthly Summary
          </span>
        </div>
      </div>

      {/* STAT CARDS */}

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2E3192]/20 hover:shadow-md sm:p-5"
            >

              <div className="flex items-start justify-between gap-2">

                <div>
                  <p className="text-[10px] font-medium text-slate-500 sm:text-xs">
                    {stat.title}
                  </p>

                  <h3
                    className={`mt-3 text-xl font-bold tracking-tight ${stat.valueColor} sm:text-2xl`}
                  >
                    {isLoading ? (
                      <span className="inline-block h-7 w-20 animate-pulse rounded-md bg-slate-100" />
                    ) : (
                      stat.value
                    )}
                  </h3>
                </div>

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-transform duration-200 group-hover:scale-105`}
                >
                  <Icon size={19} strokeWidth={1.8} />
                </div>

              </div>

              <p className="mt-3 text-[9px] text-slate-400 sm:text-[10px]">
                {stat.subtitle}
              </p>

            </div>
          );
        })}

      </div>

      {/* ATTENDANCE PERCENTAGE */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

        <div className="mb-3 flex items-center justify-between gap-3">

          <div>
            <h3 className="text-xs font-bold text-slate-800 sm:text-sm">
              Attendance Rate
            </h3>

            <p className="mt-1 text-[9px] text-slate-400 sm:text-[10px]">
              Your monthly attendance performance
            </p>
          </div>

          <span className="text-lg font-bold text-[#2E3192] sm:text-xl">
            {isLoading ? (
              <span className="inline-block h-6 w-12 animate-pulse rounded bg-slate-100" />
            ) : (
              `${safePercentage.toFixed(1)}%`
            )}
          </span>

        </div>

        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label="Monthly attendance rate"
          aria-valuenow={safePercentage}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2E3192] to-indigo-500 transition-all duration-500"
            style={{
              width: isLoading ? "0%" : `${safePercentage}%`,
            }}
          />
        </div>

        <div className="mt-2 flex justify-between">
          <span className="text-[9px] text-slate-400">
            0% Attendance
          </span>

          <span className="text-[9px] text-slate-400">
            100% Attendance
          </span>
        </div>

      </div>

    </section>
  );
}
