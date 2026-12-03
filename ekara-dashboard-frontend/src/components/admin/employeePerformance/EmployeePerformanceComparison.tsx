
"use client";

import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Minus,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import type {
  EmployeePerformanceComparisonData,
} from "@/src/types/admin/employeePerformance.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeePerformanceComparisonProps {
  data: EmployeePerformanceComparisonData | null;
  isLoading?: boolean;
  employeeName?: string | null;
  employeeEmail?: string | null;
}

/* =========================================================
   SHARED CARD STYLE
========================================================= */

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]";

const shineClassName =
  "pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50";

/* =========================================================
   HELPERS
========================================================= */

const formatPercentage = (value: number): string => {
  if (!Number.isFinite(value)) return "0.0%";

  return `${value.toFixed(1)}%`;
};

const formatChange = (value: number): string => {
  if (!Number.isFinite(value)) return "0.0%";

  const sign = value > 0 ? "+" : "";

  return `${sign}${value.toFixed(1)}%`;
};

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("en-IN").format(
    Number.isFinite(value) ? value : 0
  );
};

const getMonthLabel = (
  month: number,
  year: number
): string => {
  return new Date(year, month - 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    }
  );
};

/* =========================================================
   LOADING SKELETON
========================================================= */

const ComparisonSkeleton = () => {
  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
          >
            <div className="mb-5 flex justify-between">
              <div className="space-y-2">
                <div className="h-3 w-28 rounded bg-slate-100" />
                <div className="h-5 w-36 rounded bg-slate-100" />
              </div>

              <div className="h-7 w-16 rounded-full bg-slate-100" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, itemIndex) => (
                <div key={itemIndex}>
                  <div className="mb-2 h-3 w-24 rounded bg-slate-100" />
                  <div className="h-7 w-16 rounded bg-slate-100" />
                </div>
              ))}
            </div>

            <div className="my-5 border-t border-slate-100" />

            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, itemIndex) => (
                <div key={itemIndex}>
                  <div className="mb-2 h-3 w-full rounded bg-slate-100" />
                  <div className="h-2 rounded-full bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>

      <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
    </div>
  );
};

/* =========================================================
   MONTH PERFORMANCE CARD
========================================================= */

interface MonthPerformanceCardProps {
  title: string;
  monthLabel: string;
  summary: EmployeePerformanceComparisonData["currentMonth"]["summary"];
  rates: EmployeePerformanceComparisonData["currentMonth"]["rates"];
  variant: "current" | "previous";
}

const MonthPerformanceCard = ({
  title,
  monthLabel,
  summary,
  rates,
  variant,
}: MonthPerformanceCardProps) => {
  const isCurrent = variant === "current";

  const metrics = [
    {
      label: "Assigned",
      value: summary.assigned,
      icon: Target,
    },
    {
      label: "Completed",
      value: summary.completed,
      icon: CheckCircle2,
    },
    {
      label: "Pending",
      value: summary.pending,
      icon: Clock,
    },
    {
      label: "Overdue",
      value: summary.overdue,
      icon: AlertTriangle,
    },
  ];

  const rateItems = [
    {
      label: "Completion Rate",
      value: rates.completionRate,
      color: "bg-blue-600",
    },
    {
      label: "On-Time Rate",
      value: rates.onTimeRate,
      color: "bg-emerald-600",
    },
    {
      label: "Late Rate",
      value: rates.lateRate,
      color: "bg-orange-500",
    },
    {
      label: "Overdue Rate",
      value: rates.overdueRate,
      color: "bg-red-500",
    },
  ];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)] ${
        isCurrent
          ? "border-[#1E3A8A]/30 hover:border-[#1E3A8A]/50"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className={shineClassName} />

      <div className="relative">

        {/* HEADER */}

        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {title}
            </p>

            <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
              {monthLabel}
            </h3>
          </div>

          {isCurrent && (
            <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1E3A8A]">
              Current
            </span>
          )}
        </div>

        {/* METRICS */}

        <div className="grid grid-cols-2 gap-3">
          {metrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <div
                key={metric.label}
                className="rounded-xl border border-slate-200 bg-white p-3 transition-all duration-200 hover:border-slate-300 hover:shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1E3A8A]">
                    <Icon
                      size={15}
                      strokeWidth={1.8}
                    />
                  </div>

                  <p className="text-xs font-medium text-slate-500">
                    {metric.label}
                  </p>
                </div>

                <p className="mt-2 text-xl font-bold tracking-tight text-slate-900">
                  {formatNumber(metric.value)}
                </p>
              </div>
            );
          })}
        </div>

        <div className="my-5 border-t border-slate-100" />

        {/* PERFORMANCE RATES */}

        <div>
          <h4 className="mb-4 text-sm font-bold tracking-tight text-slate-900">
            Performance Rates
          </h4>

          <div className="space-y-4">
            {rateItems.map((item) => {
              const safeValue = Math.min(
                100,
                Math.max(
                  0,
                  Number.isFinite(item.value) ? item.value : 0
                )
              );

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">
                      {item.label}
                    </span>

                    <span className="text-sm font-bold text-slate-900">
                      {formatPercentage(item.value)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{
                        width: `${safeValue}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   CHANGE CARD
========================================================= */

interface ChangeCardProps {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
  invert?: boolean;
}

const ChangeCard = ({
  title,
  value,
  description,
  icon: Icon,
  invert = false,
}: ChangeCardProps) => {
  const isPositive = invert
    ? value < 0
    : value > 0;

  const isNegative = invert
    ? value > 0
    : value < 0;

  const colorClass = isPositive
    ? "text-emerald-600"
    : isNegative
      ? "text-red-600"
      : "text-slate-500";

  const TrendIcon = isPositive
    ? ArrowUpRight
    : isNegative
      ? ArrowDownRight
      : Minus;

  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">
              {title}
            </p>

            <h3 className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl ${colorClass}`}>
              {formatChange(value)}
            </h3>
          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A] transition-transform duration-300 group-hover:scale-105">
            <Icon
              size={21}
              strokeWidth={1.8}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <TrendIcon
            size={16}
            className={colorClass}
          />

          <p className="text-xs font-medium text-slate-500">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   TREND CARD
========================================================= */

const TrendCard = ({
  trend,
}: {
  trend: EmployeePerformanceComparisonData["trend"];
}) => {
  const config = {
    IMPROVING: {
      title: "Performance Improving",
      description:
        "Employee performance is improving compared to the previous month.",
      icon: TrendingUp,
      color: "text-emerald-600",
    },
    DECLINING: {
      title: "Performance Declining",
      description:
        "Employee performance has declined compared to the previous month.",
      icon: TrendingDown,
      color: "text-red-600",
    },
    STABLE: {
      title: "Performance Stable",
      description:
        "Employee performance remains stable compared to the previous month.",
      icon: Activity,
      color: "text-[#1E3A8A]",
    },
  };

  const selected = config[trend];
  const Icon = selected.icon;

  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A] transition-transform duration-300 group-hover:scale-105">
            <Icon
              size={23}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Overall Trend
            </p>

            <h3 className={`mt-1 text-lg font-bold tracking-tight ${selected.color}`}>
              {selected.title}
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {selected.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   COMPONENT
========================================================= */

const EmployeePerformanceComparison = ({
  data,
  isLoading = false,
  employeeName,
  employeeEmail,
}: EmployeePerformanceComparisonProps) => {
  /* ================= LOADING ================= */

  if (isLoading) {
    return <ComparisonSkeleton />;
  }

  /* ================= EMPTY ================= */

  if (!data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
          <Activity
            size={23}
            strokeWidth={1.8}
          />
        </div>

        <h3 className="mt-3 text-base font-semibold text-slate-800">
          No Comparison Data
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Select an employee to view their monthly performance comparison.
        </p>
      </div>
    );
  }

  const {
    currentMonth,
    previousMonth,
    changes,
    trend,
  } = data;

  /* ================= CHANGE METRICS ================= */

  const changeCards: ChangeCardProps[] = [
    {
      title: "Completion Rate Change",
      value: changes.completionRateChange,
      description: "Compared to previous month",
      icon: Target,
    },
    {
      title: "On-Time Rate Change",
      value: changes.onTimeRateChange,
      description: "Compared to previous month",
      icon: CheckCircle2,
    },
    {
      title: "Overdue Change",
      value: changes.overdueChange,
      description: "Lower overdue rate is better",
      icon: AlertTriangle,
      invert: true,
    },
  ];

  /* ================= RENDER ================= */

  return (
    <div className="w-full space-y-6">


{/* ================= HEADER ================= */}

<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
  <div className="min-w-0">
    <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
      Monthly Performance Comparison
    </h2>

    <p className="mt-1 text-sm font-medium text-slate-700">
      {employeeName?.trim() || `Employee #${data.employeeId}`}
    </p>

    <p className="mt-0.5 text-xs text-slate-500">
      {employeeEmail?.trim() || "Email not available"}
    </p>

    <p className="mt-2 text-sm text-slate-500">
      Current month vs previous month
    </p>
  </div>
</div>


      {/* ================= MONTH CARDS ================= */}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MonthPerformanceCard
          title="Current Month"
          monthLabel={getMonthLabel(
            currentMonth.month,
            currentMonth.year
          )}
          summary={currentMonth.summary}
          rates={currentMonth.rates}
          variant="current"
        />

        <MonthPerformanceCard
          title="Previous Month"
          monthLabel={getMonthLabel(
            previousMonth.month,
            previousMonth.year
          )}
          summary={previousMonth.summary}
          rates={previousMonth.rates}
          variant="previous"
        />
      </div>

      {/* ================= CHANGES ================= */}

      <div>
        <div className="mb-4">
          <h3 className="text-base font-bold tracking-tight text-slate-900">
            Performance Changes
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Difference between current and previous month
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {changeCards.map((card) => (
            <ChangeCard
              key={card.title}
              {...card}
            />
          ))}
        </div>
      </div>

      {/* ================= OVERALL TREND ================= */}

      <TrendCard trend={trend} />
    </div>
  );
};

export default EmployeePerformanceComparison;
