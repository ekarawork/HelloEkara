
"use client";

import {
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  TrendingUp,
} from "lucide-react";

import { DataEntryDashboardData } from "@/src/types/dataEntry/dashboard.types";

/* =========================================================
   PROPS
========================================================= */

interface DashboardProgressProps {
  dashboard: DataEntryDashboardData | null;
  isLoading: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DashboardProgress({
  dashboard,
  isLoading,
}: DashboardProgressProps) {
  /* =======================================================
     LOADING SKELETON
  ======================================================= */

  if (isLoading) {
    return (
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] animate-pulse">
        <div className="mb-6 space-y-2">
          <div className="h-4 w-36 rounded bg-slate-200" />
          <div className="h-3 w-52 rounded bg-slate-100" />
        </div>

        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-3 w-28 rounded bg-slate-200" />
                <div className="h-3 w-12 rounded bg-slate-200" />
              </div>

              <div className="h-2.5 w-full rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  /* =======================================================
     DASHBOARD SUMMARY
  ======================================================= */

  const summary = dashboard?.summary;

  const progressItems = [
    {
      title: "Today's Entries",
      value: summary?.today_entries ?? 0,
      description: "Entries recorded today",
      icon: CalendarCheck,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      barBg: "bg-blue-500",
    },
    {
      title: "Monthly Entries",
      value: summary?.monthly_entries ?? 0,
      description: "Entries recorded this month",
      icon: CalendarDays,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      barBg: "bg-emerald-500",
    },
    {
      title: "Total Entries",
      value: summary?.total_entries ?? 0,
      description: "All your recorded entries",
      icon: ClipboardList,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-700",
      barBg: "bg-purple-500",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Entry Overview
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Your daily and monthly work summary.
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
          <TrendingUp size={20} strokeWidth={1.8} />
        </div>
      </div>

      {/* Progress Items */}

      <div className="space-y-6">
        {progressItems.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.title}>

              {/* Title and Value */}

              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">

                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconBg} ${item.iconColor}`}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-800">
                      {item.title}
                    </h4>

                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {item.description}
                    </p>
                  </div>

                </div>

                <span className="shrink-0 text-lg font-bold tabular-nums text-slate-900">
                  {item.value.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Visual Indicator (not a target percentage) */}

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${item.barBg} transition-all duration-500`}
                  style={{
                    width:
                      item.value > 0
                        ? `${Math.min(
                            (item.value /
                              Math.max(summary?.total_entries ?? 0, 1)) *
                              100,
                            100
                          )}%`
                        : "0%",
                  }}
                />
              </div>

            </div>
          );
        })}
      </div>

      {/* Footer */}

      <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
        <p className="text-xs leading-5 text-slate-600">
          Keep your daily performance records updated to maintain an accurate
          overview of your work.
        </p>
      </div>

    </section>
  );
}
