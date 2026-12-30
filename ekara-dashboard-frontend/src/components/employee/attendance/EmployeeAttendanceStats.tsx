
"use client";

import { Poppins } from "next/font/google";

import {
  CalendarCheck,
  CalendarX,
  ClockAlert,
  Clock3,
  TrendingUp,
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

interface EmployeeAttendanceStatsProps {
  presentDays?: number;
  absentDays?: number;
  lateDays?: number;
  totalWorkingHours?: string;
  attendancePercentage?: number;
  isLoading?: boolean;
}

/* =========================================================
   STAT ITEM
========================================================= */

interface StatItem {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  accent: string;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeAttendanceStats({
  presentDays = 0,
  absentDays = 0,
  lateDays = 0,
  totalWorkingHours = "0h 00m",
  attendancePercentage = 0,
  isLoading = false,
}: EmployeeAttendanceStatsProps) {

  /* =======================================================
     SAFE PERCENTAGE
  ======================================================= */

  const safePercentage = Number.isFinite(attendancePercentage)
    ? Math.min(100, Math.max(0, attendancePercentage))
    : 0;

  /* =======================================================
     STATS
  ======================================================= */

  const stats: StatItem[] = [
    {
      title: "Present Days",
      value: Number(presentDays).toLocaleString("en-IN"),
      description: "Days attended this month",
      icon: CalendarCheck,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },

    {
      title: "Absent Days",
      value: Number(absentDays).toLocaleString("en-IN"),
      description: "Days not attended",
      icon: CalendarX,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-700",
      accent: "bg-rose-500",
    },

    {
      title: "Late Days",
      value: Number(lateDays).toLocaleString("en-IN"),
      description: "Late check-ins this month",
      icon: ClockAlert,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "bg-amber-500",
    },

    {
      title: "Total Working Hours",
      value: totalWorkingHours,
      description: "Total hours worked this month",
      icon: Clock3,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-700",
      accent: "bg-indigo-500",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full space-y-5`}>

      {/* =====================================================
          SECTION HEADER
      ===================================================== */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Monthly Attendance Overview
          </h2>

          <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
            Your attendance summary for the current month.
          </p>

        </div>

        <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[#2E3192]">

          <TrendingUp
            size={15}
            strokeWidth={1.9}
          />

          <span className="text-[10px] font-semibold sm:text-xs">
            Monthly Summary
          </span>

        </div>

      </div>

      {/* =====================================================
          STATS GRID
      ===================================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {

          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]"
            >

              {/* TOP ACCENT */}

              <div
                className={`absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${stat.accent}`}
              />

              {/* BACKGROUND DECORATION */}

              <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-slate-100/70 blur-2xl transition-all duration-300 group-hover:bg-indigo-100/60" />

              <div className="relative flex items-start justify-between gap-3">

                {/* STAT INFORMATION */}

                <div className="min-w-0">

                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:text-xs">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 min-h-9 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
                    {isLoading ? (
                      <span className="mt-1 inline-block h-7 w-20 animate-pulse rounded-md bg-slate-100" />
                    ) : (
                      stat.value
                    )}
                  </h3>

                  <p className="mt-2 text-[10px] font-medium leading-5 text-slate-500 sm:text-xs">
                    {stat.description}
                  </p>

                </div>

                {/* STAT ICON */}

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.9}
                  />
                </div>

              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div className="relative mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">

                <div
                  className={`h-full w-1/3 rounded-full opacity-70 transition-all duration-500 group-hover:w-2/3 ${stat.accent}`}
                />

              </div>

            </div>
          );

        })}

      </div>

      {/* =====================================================
          ATTENDANCE PERCENTAGE
      ===================================================== */}

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] sm:p-5">

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-50/80 blur-2xl" />

        <div className="relative">

          {/* HEADER */}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
                <TrendingUp
                  size={19}
                  strokeWidth={1.9}
                />
              </div>

              <div>

                <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                  Attendance Rate
                </h3>

                <p className="mt-1 text-[9px] font-medium text-slate-500 sm:text-[10px]">
                  Your monthly attendance performance
                </p>

              </div>

            </div>

            {/* PERCENTAGE */}

            <div className="flex items-center gap-2">

              <span className="text-[10px] font-semibold text-slate-400">
                Overall
              </span>

              <span className="text-xl font-bold tracking-tight text-[#2E3192] tabular-nums sm:text-2xl">

                {isLoading ? (
                  <span className="inline-block h-7 w-14 animate-pulse rounded-md bg-slate-100" />
                ) : (
                  `${safePercentage.toFixed(1)}%`
                )}

              </span>

            </div>

          </div>

          {/* PROGRESS BAR */}

          <div
            className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Monthly attendance rate"
            aria-valuenow={safePercentage}
            aria-valuemin={0}
            aria-valuemax={100}
          >

            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2E3192] to-indigo-500 transition-all duration-700 ease-out"
              style={{
                width: isLoading ? "0%" : `${safePercentage}%`,
              }}
            />

          </div>

          {/* PROGRESS LABELS */}

          <div className="mt-3 flex items-center justify-between gap-2">

            <span className="text-[9px] font-medium text-slate-400">
              0% Attendance
            </span>

            <span className="text-[9px] font-medium text-slate-400">
              100% Attendance
            </span>

          </div>

        </div>

      </div>

    </section>
  );
}
