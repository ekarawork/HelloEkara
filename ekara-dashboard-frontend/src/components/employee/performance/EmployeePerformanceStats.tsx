
"use client";

import { Poppins } from "next/font/google";

import {
  ClipboardList,
  CheckCircle2,
  ListTodo,
  AlertCircle,
  Target,
  Clock3,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
  EmployeePerformanceSummary,
} from "@/src/types/employee/employeePerformance.types";

import EmployeeDashboardStatsSkeleton from "./EmployeeDashboardStatsSkeleton";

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

interface EmployeePerformanceStatsProps {
  summary: EmployeePerformanceSummary | null;
  isLoading: boolean;
}

/* =========================================================
   STAT ITEM
========================================================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  accent: string;
}

/* =========================================================
   HELPERS
========================================================= */

const formatNumber = (value?: number): string => {
  return Number(value || 0).toLocaleString("en-IN");
};

const formatPercentage = (value?: number): string => {
  return `${Number(value || 0).toFixed(1)}%`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeePerformanceStats({
  summary,
  isLoading,
}: EmployeePerformanceStatsProps) {
  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <EmployeeDashboardStatsSkeleton />;
  }

  /* =======================================================
     STATS
  ======================================================= */

  const statItems: StatItem[] = [
    {
      title: "Assigned Tasks",
      value: formatNumber(summary?.totalAssigned),
      description: "Tasks assigned this month",
      icon: ClipboardList,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      accent: "bg-blue-500",
    },
    {
      title: "Completed",
      value: formatNumber(summary?.completed),
      description: "Successfully completed tasks",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },
    {
      title: "Pending",
      value: formatNumber(summary?.pending),
      description: "Tasks awaiting completion",
      icon: ListTodo,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "bg-amber-500",
    },
    {
      title: "Overdue",
      value: formatNumber(summary?.overdue),
      description: "Tasks past their due date",
      icon: AlertCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-700",
      accent: "bg-rose-500",
    },
    {
      title: "Completion Rate",
      value: formatPercentage(summary?.completionRate),
      description: "Completed vs non-cancelled tasks",
      icon: Target,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-700",
      accent: "bg-indigo-500",
    },
    {
      title: "On-Time Rate",
      value: formatPercentage(summary?.onTimeRate),
      description: "Completed tasks finished on time",
      icon: Clock3,
      iconBg: "bg-slate-100",
      iconColor: "text-slate-700",
      accent: "bg-slate-500",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full`}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]"
            >
              {/* TOP ACCENT */}

              <div
                className={`absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${stat.accent}`}
              />

              {/* BACKGROUND DECORATION */}

              <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-slate-100/70 blur-2xl transition-all duration-300 group-hover:bg-slate-200/60" />

              <div className="relative flex items-start justify-between gap-3">
                {/* STAT INFORMATION */}

                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:text-xs">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-[11px] font-medium leading-5 text-slate-500 sm:text-xs">
                    {stat.description}
                  </p>
                </div>

                {/* STAT ICON */}

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
                >
                  <Icon size={21} strokeWidth={1.9} />
                </div>
              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full w-1/3 rounded-full opacity-70 transition-all duration-500 group-hover:w-2/3 ${stat.accent}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
