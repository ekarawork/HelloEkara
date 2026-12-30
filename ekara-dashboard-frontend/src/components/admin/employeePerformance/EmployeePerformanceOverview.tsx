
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

import { Poppins } from "next/font/google";

import type {
  AllEmployeesMonthlyPerformanceData,
} from "@/src/types/admin/employeePerformance.types";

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
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)] sm:p-4";

const shineClassName =
  "pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-slate-100/70 blur-2xl transition-all duration-300 group-hover:bg-indigo-100/60";

/* =========================================================
   LOADING SKELETON
========================================================= */

const OverviewSkeleton = () => {
  return (
    <div className={`${poppins.className} w-full min-w-0 space-y-5`}>

      {/* MAIN STATS SKELETON */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="h-3 w-28 rounded bg-slate-100" />
                <div className="h-8 w-20 rounded bg-slate-100" />
                <div className="h-3 w-36 max-w-full rounded bg-slate-100" />
              </div>

              <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-100" />
            </div>

            <div className="mt-5 h-1 overflow-hidden rounded-full bg-slate-100" />
          </div>
        ))}
      </div>

      {/* PERFORMANCE RATE SKELETON */}

      <div>
        <div className="mb-4 space-y-2">
          <div className="h-5 w-40 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="h-3 w-28 rounded bg-slate-100" />
                <div className="h-11 w-11 rounded-xl bg-slate-100" />
              </div>

              <div className="h-8 w-20 rounded bg-slate-100" />

              <div className="mt-5 h-2 rounded-full bg-slate-100" />

              <div className="mt-3 h-3 w-28 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>

      {/* TASK BREAKDOWN SKELETON */}

      <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-5 space-y-2">
          <div className="h-5 w-40 rounded bg-slate-100" />
          <div className="h-3 w-52 rounded bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-[68px] rounded-xl bg-slate-100"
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
  iconBg: string;
  iconColor: string;
  accent: string;
}

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconBg,
  iconColor,
  accent,
}: StatCardProps) => {
  return (
    <div className={cardClassName}>

      {/* TOP ACCENT */}

      <div
        className={`
          absolute left-0 top-0 h-[3px] w-full origin-left
          scale-x-0 transition-transform duration-300
          group-hover:scale-x-100 ${accent}
        `}
      />

      {/* BACKGROUND DECORATION */}

      <div className={shineClassName} />

      <div className="relative flex items-start justify-between gap-3">

        {/* INFORMATION */}

        <div className="min-w-0">

          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:text-xs">
            {title}
          </p>

          <h3 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
            {value}
          </h3>

          <p className="mt-2 text-[11px] font-medium leading-5 text-slate-500 sm:text-xs">
            {description}
          </p>

        </div>

        {/* ICON */}

        <div
          className={`
            flex h-11 w-11 shrink-0 items-center justify-center
            rounded-xl ${iconBg} ${iconColor}
            transition-all duration-300
            group-hover:scale-110 group-hover:rotate-3
          `}
        >
          <Icon
            size={21}
            strokeWidth={1.9}
          />
        </div>

      </div>

      {/* BOTTOM DECORATIVE LINE */}

      <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`
            h-full w-1/3 rounded-full opacity-70
            transition-all duration-500 group-hover:w-2/3
            ${accent}
          `}
        />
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
  iconBg: string;
  iconColor: string;
  accent: string;
  progressColor: string;
}

const RateCard = ({
  title,
  value,
  icon: Icon,
  iconBg,
  iconColor,
  accent,
  progressColor,
}: RateCardProps) => {
  const safeValue = Math.min(
    100,
    Math.max(0, Number.isFinite(value) ? value : 0)
  );

  return (
    <div className={cardClassName}>

      {/* TOP ACCENT */}

      <div
        className={`
          absolute left-0 top-0 h-[3px] w-full origin-left
          scale-x-0 transition-transform duration-300
          group-hover:scale-x-100 ${accent}
        `}
      />

      {/* BACKGROUND DECORATION */}

      <div className={shineClassName} />

      <div className="relative">

        {/* CARD HEADER */}

        <div className="mb-5 flex items-center justify-between gap-3">

          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400 sm:text-xs">
            {title}
          </p>

          <div
            className={`
              flex h-11 w-11 shrink-0 items-center justify-center
              rounded-xl ${iconBg} ${iconColor}
              transition-all duration-300
              group-hover:scale-110 group-hover:rotate-3
            `}
          >
            <Icon
              size={21}
              strokeWidth={1.9}
            />
          </div>

        </div>

        {/* VALUE */}

        <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
          {formatPercentage(value)}
        </p>

        {/* PROGRESS */}

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`
              h-full rounded-full transition-all duration-700
              ${progressColor}
            `}
            style={{
              width: `${safeValue}%`,
            }}
          />
        </div>

        <p className="mt-3 text-[11px] font-medium text-slate-500 sm:text-xs">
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
  iconBg: string;
  iconColor: string;
  accent: string;
}

const SummaryItem = ({
  label,
  value,
  icon: Icon,
  iconBg,
  iconColor,
  accent,
}: SummaryItemProps) => {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_4px_15px_rgba(15,23,42,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_8px_22px_rgba(46,49,146,0.07)]">

      {/* TOP ACCENT */}

      <div
        className={`
          absolute left-0 top-0 h-[2px] w-full origin-left
          scale-x-0 transition-transform duration-300
          group-hover:scale-x-100 ${accent}
        `}
      />

      <div className="flex min-w-0 items-center gap-3">

        <div
          className={`
            flex h-10 w-10 shrink-0 items-center justify-center
            rounded-xl ${iconBg} ${iconColor}
            transition-all duration-300
            group-hover:scale-110
          `}
        >
          <Icon
            size={19}
            strokeWidth={1.9}
          />
        </div>

        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
            {label}
          </p>

          <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">
            {formatNumber(value)}
          </p>
        </div>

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
      <div className={`${poppins.className} relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-[0_4px_20px_rgba(15,23,42,0.035)]`}>

        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-50/70 blur-3xl" />

        <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
          <Activity
            size={23}
            strokeWidth={1.8}
          />
        </div>

        <h3 className="relative mt-3 text-base font-bold text-slate-800">
          No Performance Data
        </h3>

        <p className="relative mt-1 text-xs text-slate-500 sm:text-sm">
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
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
      accent: "bg-blue-600",
    },
    {
      title: "Completed Tasks",
      value: formatNumber(summary.completed),
      description: `${formatPercentage(rates.completionRate)} completion rate`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-600",
    },
    {
      title: "Pending Tasks",
      value: formatNumber(summary.pending),
      description: "Tasks awaiting completion",
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "bg-amber-500",
    },
    {
      title: "Overdue Tasks",
      value: formatNumber(summary.overdue),
      description: `${formatPercentage(rates.overdueRate)} overdue rate`,
      icon: AlertTriangle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-700",
      accent: "bg-rose-500",
    },
  ];

  /* ================= RATE CARDS ================= */

  const rateCards: RateCardProps[] = [
    {
      title: "Completion Rate",
      value: rates.completionRate,
      icon: Target,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      accent: "bg-blue-600",
      progressColor: "bg-blue-600",
    },
    {
      title: "On-Time Rate",
      value: rates.onTimeRate,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-600",
      progressColor: "bg-emerald-600",
    },
    {
      title: "Late Completion Rate",
      value: rates.lateRate,
      icon: TrendingUp,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-700",
      accent: "bg-orange-500",
      progressColor: "bg-orange-500",
    },
    {
      title: "Overdue Rate",
      value: rates.overdueRate,
      icon: AlertCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-700",
      accent: "bg-rose-500",
      progressColor: "bg-rose-500",
    },
  ];

  /* ================= SUMMARY ITEMS ================= */

  const summaryItems: SummaryItemProps[] = [
    {
      label: "Eligible Tasks",
      value: summary.eligibleTasks,
      icon: Target,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      accent: "bg-blue-600",
    },
    {
      label: "On-Time Completed",
      value: summary.onTime,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-600",
    },
    {
      label: "Late Completed",
      value: summary.lateCompleted,
      icon: AlertCircle,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-700",
      accent: "bg-orange-500",
    },
    {
      label: "Cancelled",
      value: summary.cancelled,
      icon: XCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-700",
      accent: "bg-rose-500",
    },
    {
      label: "Timing Unknown",
      value: summary.completionTimingUnknown,
      icon: Clock,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
      accent: "bg-violet-500",
    },
  ];

  /* ================= PERIOD LABEL ================= */

  const periodLabel = new Date(
    data.year,
    data.month - 1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  /* ================= RENDER ================= */

  return (
    <div className={`${poppins.className} w-full min-w-0 space-y-5`}>

      {/* ================= HEADER ================= */}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

        <div className="min-w-0">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Team Performance Overview
          </h2>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Overall employee task performance for {periodLabel}
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-xs font-medium text-slate-600">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
            <Activity size={15} />
          </div>

          <span>
            <span className="font-bold text-slate-900">
              {formatNumber(totalEmployees)}
            </span>{" "}
            employees with assigned tasks
          </span>
        </div>

      </div>

      {/* ================= MAIN STATS ================= */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Team-wide task performance percentages
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {rateCards.map((card) => (
            <RateCard
              key={card.title}
              {...card}
            />
          ))}
        </div>

      </div>

      {/* ================= TASK BREAKDOWN ================= */}

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] sm:p-5">

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-50/60 blur-3xl" />

        {/* HEADER */}

        <div className="relative mb-5">
          <h3 className="text-base font-bold tracking-tight text-slate-900">
            Task Breakdown
          </h3>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Detailed distribution of team tasks
          </p>
        </div>

        {/* SUMMARY GRID */}

        <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
