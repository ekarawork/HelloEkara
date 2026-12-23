
"use client";

import {
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  TrendingUp,
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  DataEntryDashboardData,
} from "@/src/types/dataEntry/dashboard.types";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

interface DashboardProgressProps {
  dashboard: DataEntryDashboardData | null;
  isLoading: boolean;
}

export default function DashboardProgress({
  dashboard,
  isLoading,
}: DashboardProgressProps) {
  const summary = dashboard?.summary;

  const totalEntries = summary?.total_entries ?? 0;
  const todayEntries = summary?.today_entries ?? 0;
  const monthlyEntries = summary?.monthly_entries ?? 0;

  const getPercentage = (value: number) => {
    if (totalEntries <= 0) return 0;
    return Math.min((value / totalEntries) * 100, 100);
  };

  const chartItems = [
    {
      title: "Today's Entries",
      value: todayEntries,
      percentage: getPercentage(todayEntries),
      color: "#2E3192",
      icon: CalendarCheck,
      iconBg: "bg-indigo-50",
      iconColor: "text-[#2E3192]",
    },
    {
      title: "Monthly Entries",
      value: monthlyEntries,
      percentage: getPercentage(monthlyEntries),
      color: "#10B981",
      icon: CalendarDays,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      title: "Total Entries",
      value: totalEntries,
      percentage: totalEntries > 0 ? 100 : 0,
      color: "#8B5CF6",
      icon: ClipboardList,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
    },
  ];

  const rings = [
    { radius: 60, percentage: chartItems[2].percentage, color: chartItems[2].color },
    { radius: 44, percentage: chartItems[1].percentage, color: chartItems[1].color },
    { radius: 28, percentage: chartItems[0].percentage, color: chartItems[0].color },
  ];

  if (isLoading) {
    return (
      <section
className={`${poppins.className} group relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_28px_rgba(15,23,42,0.07)] sm:p-6`}
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-slate-200" />
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-3 w-40 rounded bg-slate-100" />
          </div>
        </div>

        <div className="mx-auto h-40 w-40 rounded-full border-[14px] border-slate-100" />

        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-slate-200" />
              <div className="h-3 flex-1 rounded bg-slate-100" />
              <div className="h-4 w-8 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      className={`${poppins.className} group relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_28px_rgba(15,23,42,0.07)] sm:p-6`}
    >
      <div className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-indigo-50/70 blur-3xl" />

      {/* Header */}

      <div className="relative mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
          <TrendingUp size={21} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Entry Overview
          </h3>

          <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
            Your entry performance summary
          </p>
        </div>
      </div>

      {/* Circular Chart */}

      <div className="relative flex h-[190px] items-center justify-center overflow-visible">
        <svg
          viewBox="0 0 160 160"
          className="h-48 w-48 max-w-full overflow-visible"
          role="img"
          aria-label="Circular entry progress chart"
        >
          {rings.map((ring, index) => {
            const circumference = 2 * Math.PI * ring.radius;
            const offset =
              circumference - (ring.percentage / 100) * circumference;

            return (
              <g key={index}>
                <circle
                  cx="80"
                  cy="80"
                  r={ring.radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="8"
                />

                <circle
                  cx="80"
                  cy="80"
                  r={ring.radius}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  transform="rotate(-90 80 80)"
                  className="transition-all duration-700 ease-out"
                />
              </g>
            );
          })}

          <text
            x="80"
            y="75"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-slate-900 text-[16px] font-bold"
          >
            {totalEntries.toLocaleString("en-IN")}
          </text>

          <text
            x="80"
            y="91"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-slate-500 text-[7px] font-medium"
          >
            Entries
          </text>
        </svg>
      </div>


{/* Chart Legend */}

<div className="relative mt-2 space-y-2">
  {chartItems.map((item) => {
    const Icon = item.icon;

    return (
      <div
        key={item.title}
        className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/60 px-2.5 py-2 transition-colors hover:bg-slate-50"
      >
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.iconBg} ${item.iconColor}`}
          >
            <Icon size={13} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-[9px] font-semibold text-slate-700 sm:text-[10px]">
              {item.title}
            </p>

            <p className="text-[8px] text-slate-400 sm:text-[9px]">
              {item.percentage.toFixed(0)}% of total
            </p>
          </div>
        </div>

        <span className="shrink-0 text-xs font-bold tabular-nums text-slate-900">
          {item.value.toLocaleString("en-IN")}
        </span>
      </div>
    );
  })}
</div>

    </section>
  );
}
