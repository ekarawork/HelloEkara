
"use client";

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
   CARD STYLE
========================================================= */

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]";

const shineClassName =
  "pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50";

/* =========================================================
   STAT CARD
========================================================= */

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
}: StatItem) => {
  return (
    <div className={cardClassName}>
      {/* Subtle Shine */}

      <div className={shineClassName} />

      <div className="relative flex items-start justify-between gap-4">
        {/* Content */}

        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </h3>

          <p className="mt-1.5 text-xs font-medium text-emerald-600">
            {description}
          </p>
        </div>

        {/* Icon */}

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A] transition-transform duration-300 group-hover:scale-105">
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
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
    },
    {
      title: "Completed",
      value: formatNumber(summary?.completed),
      description: "Successfully completed tasks",
      icon: CheckCircle2,
    },
    {
      title: "Pending",
      value: formatNumber(summary?.pending),
      description: "Tasks awaiting completion",
      icon: ListTodo,
    },
    {
      title: "Overdue",
      value: formatNumber(summary?.overdue),
      description: "Tasks past their due date",
      icon: AlertCircle,
    },
    {
      title: "Completion Rate",
      value: formatPercentage(summary?.completionRate),
      description: "Completed vs non-cancelled tasks",
      icon: Target,
    },
    {
      title: "On-Time Rate",
      value: formatPercentage(summary?.onTimeRate),
      description: "Completed tasks finished on time",
      icon: Clock3,
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statItems.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}
      </div>
    </section>
  );
}
