
"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertCircle,
  TrendingUp,
  History,
  ChevronDown,
  Target,
} from "lucide-react";

import type {
  EmployeeMonthlyHistoryData,
  EmployeeMonthlyHistoryItem,
} from "@/src/types/employee/employeePerformance.types";

/* =========================================================
   COMPONENT PROPS
========================================================= */

interface EmployeePerformanceHistoryProps {
  history: EmployeeMonthlyHistoryData | null;
  isLoading: boolean;
  onYearChange?: (year: number) => void;
}

/* =========================================================
   HELPERS
========================================================= */

function formatNumber(value: number): string {
  return Number(value || 0).toLocaleString("en-IN");
}

function formatPercentage(value: number): string {
  return `${Number(value || 0).toFixed(1)}%`;
}

function getMonthName(month: number): string {
  return new Date(2000, month - 1, 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
    }
  );
}

/* =========================================================
   SHARED CARD STYLES
========================================================= */

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]";

const shineClassName =
  "pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50";

const iconClassName =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A] transition-transform duration-300 group-hover:scale-105";

/* =========================================================
   SKELETON
========================================================= */

function EmployeePerformanceHistorySkeleton() {
  return (
    <section className="w-full animate-pulse">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

        <div className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <div>
            <div className="h-5 w-44 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-64 max-w-full rounded bg-slate-100" />
          </div>

          <div className="h-9 w-24 rounded-lg bg-slate-200" />
        </div>

        <div className="grid grid-cols-2 gap-3 px-5 py-5 sm:grid-cols-4 sm:px-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="h-3 w-20 rounded bg-slate-100" />
              <div className="mt-3 h-7 w-14 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-24 rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="space-y-4 px-5 pb-6 sm:px-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-4 w-16 rounded bg-slate-100" />
              </div>

              <div className="mt-4 h-2 w-full rounded-full bg-slate-100" />

              <div className="mt-4 grid grid-cols-3 gap-3">
                {Array.from({ length: 3 }).map((_, metricIndex) => (
                  <div
                    key={metricIndex}
                    className="h-8 rounded bg-slate-100"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

/* =========================================================
   SUMMARY CARD
========================================================= */

interface HistorySummaryCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  description: string;
}

function HistorySummaryCard({
  label,
  value,
  icon: Icon,
  description,
}: HistorySummaryCardProps) {
  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">
              {label}
            </p>

            <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formatNumber(value)}
            </h3>
          </div>

          <div className={iconClassName}>
            <Icon size={21} strokeWidth={1.8} />
          </div>
        </div>

        <p className="mt-3 text-xs font-medium text-emerald-600">
          {description}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   MONTH HISTORY ITEM
========================================================= */

interface MonthHistoryItemProps {
  item: EmployeeMonthlyHistoryItem;
  isCurrentMonth: boolean;
}

function MonthHistoryItem({
  item,
  isCurrentMonth,
}: MonthHistoryItemProps) {
  const summary = item.summary;

  const totalAssigned = summary.totalAssigned || 0;
  const completed = summary.completed || 0;
  const pending = summary.pending || 0;
  const overdue = summary.overdue || 0;
  const cancelled = summary.cancelled || 0;

  const completionRate = Math.min(
    100,
    Math.max(0, summary.completionRate || 0)
  );

  const activeTasks = Math.max(
    0,
    totalAssigned - cancelled
  );

  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative">

        {/* Month Header */}

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-3">
            <div className={iconClassName}>
              <CalendarDays size={21} strokeWidth={1.8} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {getMonthName(item.month)}
                </h3>

                {isCurrentMonth && (
                  <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-[#1E3A8A]">
                    Current Month
                  </span>
                )}
              </div>

              <p className="mt-0.5 text-xs text-slate-400">
                {formatNumber(totalAssigned)} assigned tasks
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xl font-bold tracking-tight text-slate-900">
              {formatPercentage(completionRate)}
            </p>

            <p className="text-[11px] font-medium text-emerald-600">
              Completion rate
            </p>
          </div>

        </div>

        {/* Progress Bar */}

        <div className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-500">
              Monthly Progress
            </span>

            <span className="text-xs font-semibold text-slate-700">
              {formatNumber(completed)} / {formatNumber(activeTasks)}
            </span>
          </div>

          <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-l-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${completionRate}%`,
              }}
            />

            <div
              className="h-full bg-amber-400 transition-all duration-500"
              style={{
                width: `${
                  activeTasks > 0
                    ? (pending / activeTasks) * 100
                    : 0
                }%`,
              }}
            />

            <div
              className="h-full rounded-r-full bg-rose-500 transition-all duration-500"
              style={{
                width: `${
                  activeTasks > 0
                    ? (overdue / activeTasks) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Task Metrics */}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-400">
              Completed
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {formatNumber(completed)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-400">
              Pending
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-amber-600">
              <Clock3 className="h-3.5 w-3.5" />
              {formatNumber(pending)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-400">
              Overdue
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-rose-600">
              <AlertCircle className="h-3.5 w-3.5" />
              {formatNumber(overdue)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-400">
              Cancelled
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-600">
              <Target className="h-3.5 w-3.5" />
              {formatNumber(cancelled)}
            </p>
          </div>

        </div>

        {/* On-Time Details */}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <p className="text-xs font-medium text-slate-500">
            On-time completion
          </p>

          <p className="text-xs font-semibold text-emerald-600">
            {formatNumber(summary.onTime || 0)} tasks
            <span className="mx-1 text-slate-300">|</span>
            {formatPercentage(summary.onTimeRate || 0)}
          </p>
        </div>

      </div>
    </div>
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeePerformanceHistory({
  history,
  isLoading,
  onYearChange,
}: EmployeePerformanceHistoryProps) {
  /* =======================================================
     YEAR STATE
  ======================================================= */

  const [selectedYear, setSelectedYear] = useState<number>(
    history?.year || new Date().getFullYear()
  );

  /* =======================================================
     SYNC SELECTED YEAR
  ======================================================= */

  const historyYear = history?.year;

  useMemo(() => {
    if (historyYear) {
      setSelectedYear(historyYear);
    }
  }, [historyYear]);

  /* =======================================================
     HISTORY ITEMS
  ======================================================= */

  const historyItems = history?.history || [];

  const sortedHistory = useMemo(() => {
    return [...historyItems].sort(
      (a, b) => b.month - a.month
    );
  }, [historyItems]);

  /* =======================================================
     YEAR OPTIONS
  ======================================================= */

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();

    return Array.from(
      { length: 5 },
      (_, index) => currentYear - index
    );
  }, []);

  /* =======================================================
     YEAR CHANGE
  ======================================================= */

  const handleYearChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const year = Number(event.target.value);

    setSelectedYear(year);
    onYearChange?.(year);
  };

  /* =======================================================
     YEAR SUMMARY
  ======================================================= */

  const yearlySummary = useMemo(() => {
    return historyItems.reduce(
      (result, item) => {
        result.totalAssigned += item.summary.totalAssigned || 0;
        result.completed += item.summary.completed || 0;
        result.pending += item.summary.pending || 0;
        result.overdue += item.summary.overdue || 0;
        result.cancelled += item.summary.cancelled || 0;

        return result;
      },
      {
        totalAssigned: 0,
        completed: 0,
        pending: 0,
        overdue: 0,
        cancelled: 0,
      }
    );
  }, [historyItems]);

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <EmployeePerformanceHistorySkeleton />;
  }

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (!history || historyItems.length === 0) {
    return (
      <section className="w-full">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

          <History className="mx-auto h-9 w-9 text-slate-300" />

          <h3 className="mt-3 text-sm font-semibold text-slate-700">
            No performance history found
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Your monthly performance history will appear here once task data is available.
          </p>

        </div>
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">

          <div>
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-[#1E3A8A]" />

              <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Performance History
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Review your monthly task performance over time.
            </p>
          </div>

          {/* Year Filter */}

          <div className="relative">
            <select
              value={selectedYear}
              onChange={handleYearChange}
              className="h-10 appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-9 text-xs font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

        </div>

        {/* =================================================
            YEAR SUMMARY
        ================================================= */}

        <div className="grid grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6 xl:grid-cols-4">

          <HistorySummaryCard
            label="Total Assigned"
            value={yearlySummary.totalAssigned}
            icon={Target}
            description="Yearly assigned tasks"
          />

          <HistorySummaryCard
            label="Completed"
            value={yearlySummary.completed}
            icon={CheckCircle2}
            description="Tasks completed"
          />

          <HistorySummaryCard
            label="Pending"
            value={yearlySummary.pending}
            icon={Clock3}
            description="Tasks awaiting completion"
          />

          <HistorySummaryCard
            label="Overdue"
            value={yearlySummary.overdue}
            icon={AlertCircle}
            description="Tasks past due date"
          />

        </div>

        {/* =================================================
            MONTHLY HISTORY
        ================================================= */}

        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Monthly Breakdown
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Month-wise task completion and productivity.
              </p>
            </div>

            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600">
              {historyItems.length} Months
            </span>
          </div>

          <div className="space-y-4">

            {sortedHistory.map((item) => (
              <MonthHistoryItem
                key={`${item.year}-${item.month}`}
                item={item}
                isCurrentMonth={
                  item.month === new Date().getMonth() + 1 &&
                  item.year === new Date().getFullYear()
                }
              />
            ))}

          </div>

        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
          <p className="text-[11px] leading-relaxed text-slate-400">
            Historical performance reflects the current task records for each assignment month. Past figures may change if task statuses are updated.
          </p>
        </div>

      </div>
    </section>
  );
}
