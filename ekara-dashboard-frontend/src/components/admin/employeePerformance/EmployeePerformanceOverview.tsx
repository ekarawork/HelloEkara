
"use client";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ListTodo,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";

import type {
  AllEmployeesMonthlyPerformanceData,
} from "@/src/types/admin/employeePerformance.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeePerformanceOverviewProps {
  data: AllEmployeesMonthlyPerformanceData | null;
  isLoading?: boolean;
}

/* =========================================================
   HELPERS
========================================================= */

const formatPercentage = (value: number): string => {
  if (!Number.isFinite(value)) return "0.0%";

  return `${value.toFixed(1)}%`;
};

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("en-IN").format(
    Number.isFinite(value) ? value : 0
  );
};

/* =========================================================
   CARD STYLE
========================================================= */

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]";

const shineClassName =
  "pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50";

/* =========================================================
   LOADING SKELETON
========================================================= */

const OverviewSkeleton = () => {
  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="h-4 w-28 rounded bg-slate-100" />
                <div className="h-8 w-20 rounded bg-slate-100" />
                <div className="h-3 w-36 rounded bg-slate-100" />
              </div>

              <div className="h-11 w-11 rounded-xl bg-slate-100" />
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-4 space-y-2">
          <div className="h-5 w-40 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="mb-4 flex justify-between">
                <div className="h-4 w-28 rounded bg-slate-100" />
                <div className="h-10 w-10 rounded-xl bg-slate-100" />
              </div>
              <div className="h-8 w-20 rounded bg-slate-100" />
              <div className="mt-4 h-2 rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      </div>

      <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-5 space-y-2">
          <div className="h-5 w-40 rounded bg-slate-100" />
          <div className="h-3 w-52 rounded bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-16 rounded-xl bg-slate-100"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   STAT CARD
========================================================= */

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
}

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
}: StatCardProps) => {
  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative flex items-start justify-between gap-4">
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

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A] transition-transform duration-300 group-hover:scale-105">
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   PERFORMANCE RATE CARD
========================================================= */

interface RateCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
}

const RateCard = ({
  title,
  value,
  icon: Icon,
  color,
}: RateCardProps) => {
  const safeValue = Math.min(
    100,
    Math.max(0, Number.isFinite(value) ? value : 0)
  );

  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative">
        <div className="mb-4 flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A] transition-transform duration-300 group-hover:scale-105">
            <Icon size={21} strokeWidth={1.8} />
          </div>
        </div>

        <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {formatPercentage(value)}
        </p>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${color}`}
            style={{
              width: `${safeValue}%`,
            }}
          />
        </div>

        <p className="mt-2 text-xs font-medium text-slate-400">
          Team performance
        </p>
      </div>
    </div>
  );
};

/* =========================================================
   TASK SUMMARY ITEM
========================================================= */

interface SummaryItemProps {
  label: string;
  value: number;
  icon: React.ElementType;
}

const SummaryItem = ({
  label,
  value,
  icon: Icon,
}: SummaryItemProps) => {
  return (
    <div className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_6px_18px_rgba(15,23,42,0.05)]">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A] transition-transform duration-300 group-hover:scale-105">
        <Icon size={19} strokeWidth={1.8} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <p className="mt-0.5 text-lg font-bold tracking-tight text-slate-900">
          {formatNumber(value)}
        </p>
      </div>
    </div>
  );
};

/* =========================================================
   COMPONENT
========================================================= */

const EmployeePerformanceOverview = ({
  data,
  isLoading = false,
}: EmployeePerformanceOverviewProps) => {
  /* ================= LOADING ================= */

  if (isLoading) {
    return <OverviewSkeleton />;
  }

  /* ================= EMPTY ================= */

  if (!data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
          <Activity size={23} strokeWidth={1.8} />
        </div>

        <h3 className="mt-3 text-base font-semibold text-slate-800">
          No Performance Data
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Apply the month and year filters to view employee performance.
        </p>
      </div>
    );
  }

  const { summary, rates, totalEmployees } = data;

  /* ================= MAIN STATS ================= */

  const statCards: StatCardProps[] = [
    {
      title: "Total Assigned",
      value: formatNumber(summary.assigned),
      description: `${formatNumber(totalEmployees)} employees with tasks`,
      icon: ListTodo,
    },
    {
      title: "Completed Tasks",
      value: formatNumber(summary.completed),
      description: `${formatPercentage(rates.completionRate)} completion rate`,
      icon: CheckCircle2,
    },
    {
      title: "Pending Tasks",
      value: formatNumber(summary.pending),
      description: "Tasks awaiting completion",
      icon: Clock,
    },
    {
      title: "Overdue Tasks",
      value: formatNumber(summary.overdue),
      description: `${formatPercentage(rates.overdueRate)} overdue rate`,
      icon: AlertTriangle,
    },
  ];

  /* ================= RATE CARDS ================= */

  const rateCards: RateCardProps[] = [
    {
      title: "Completion Rate",
      value: rates.completionRate,
      icon: Target,
      color: "bg-blue-600",
    },
    {
      title: "On-Time Rate",
      value: rates.onTimeRate,
      icon: CheckCircle2,
      color: "bg-emerald-600",
    },
    {
      title: "Late Completion Rate",
      value: rates.lateRate,
      icon: TrendingUp,
      color: "bg-orange-500",
    },
    {
      title: "Overdue Rate",
      value: rates.overdueRate,
      icon: AlertCircle,
      color: "bg-red-500",
    },
  ];

  /* ================= SUMMARY ITEMS ================= */

  const summaryItems: SummaryItemProps[] = [
    {
      label: "Eligible Tasks",
      value: summary.eligibleTasks,
      icon: Target,
    },
    {
      label: "On-Time Completed",
      value: summary.onTime,
      icon: CheckCircle2,
    },
    {
      label: "Late Completed",
      value: summary.lateCompleted,
      icon: AlertCircle,
    },
    {
      label: "Cancelled",
      value: summary.cancelled,
      icon: XCircle,
    },
    {
      label: "Timing Unknown",
      value: summary.completionTimingUnknown,
      icon: Clock,
    },
  ];

  /* ================= RENDER ================= */

  return (
    <div className="w-full space-y-6">

      {/* ================= HEADER ================= */}

      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Team Performance Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Overall employee task performance for{" "}
            {new Date(data.year, data.month - 1).toLocaleDateString(
              "en-IN",
              {
                month: "long",
                year: "numeric",
              }
            )}
          </p>
        </div>

        <div className="text-sm text-slate-500">
          <span className="font-semibold text-slate-900">
            {formatNumber(totalEmployees)}
          </span>{" "}
          employees with assigned tasks
        </div>
      </div>

      {/* ================= MAIN STATS ================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard
            key={card.title}
            {...card}
          />
        ))}
      </div>

      {/* ================= PERFORMANCE RATES ================= */}

      <div>
        <div className="mb-4">
          <h3 className="text-base font-bold tracking-tight text-slate-900">
            Performance Rates
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Team-wide task performance percentages
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {rateCards.map((card) => (
            <RateCard
              key={card.title}
              {...card}
            />
          ))}
        </div>
      </div>

      {/* ================= TASK BREAKDOWN ================= */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
        <div className="mb-5">
          <h3 className="text-base font-bold tracking-tight text-slate-900">
            Task Breakdown
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Detailed distribution of team tasks
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {summaryItems.map((item) => (
            <SummaryItem
              key={item.label}
              {...item}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmployeePerformanceOverview;
