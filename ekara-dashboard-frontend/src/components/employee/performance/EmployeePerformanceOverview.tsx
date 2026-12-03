
"use client";

import {
  Activity,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Target,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  CalendarCheck,
  Ban,
} from "lucide-react";

import type {
  EmployeeMonthlyPerformanceData,
  EmployeePerformanceSummary,
} from "@/src/types/employee/employeePerformance.types";

/* =========================================================
   COMPONENT PROPS
========================================================= */

interface EmployeePerformanceOverviewProps {
  performance: EmployeeMonthlyPerformanceData | null;
  isLoading: boolean;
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

function getMonthName(month: number, year: number): string {
  return new Date(year, month - 1, 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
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

function EmployeePerformanceOverviewSkeleton() {
  return (
    <section className="w-full animate-pulse">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-6">

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="h-5 w-48 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-64 max-w-full rounded bg-slate-100" />
          </div>

          <div className="h-10 w-10 rounded-xl bg-slate-200" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="h-3 w-24 rounded bg-slate-100" />
              <div className="mt-4 h-8 w-16 rounded bg-slate-200" />
              <div className="mt-4 h-2 w-full rounded-full bg-slate-100" />
              <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="h-4 w-36 rounded bg-slate-200" />
              <div className="mt-4 h-8 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-2 w-full rounded-full bg-slate-100" />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

interface OverviewStatCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  description: string;
  percentage?: number;
  progressColor?: string;
}

function OverviewStatCard({
  label,
  value,
  icon: Icon,
  description,
  percentage,
  progressColor,
}: OverviewStatCardProps) {
  const safePercentage = Math.min(
    100,
    Math.max(0, Number(percentage || 0))
  );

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

        {percentage !== undefined && (
          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                style={{
                  width: `${safePercentage}%`,
                }}
              />
            </div>
          </div>
        )}

        <p className="mt-3 text-xs font-medium text-emerald-600">
          {description}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   PERFORMANCE RATE CARD
========================================================= */

interface PerformanceRateCardProps {
  title: string;
  percentage: number;
  description: string;
  icon: React.ElementType;
  progressColor: string;
}

function PerformanceRateCard({
  title,
  percentage,
  description,
  icon: Icon,
  progressColor,
}: PerformanceRateCardProps) {
  const safePercentage = Math.min(
    100,
    Math.max(0, Number(percentage || 0))
  );

  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className={iconClassName}>
              <Icon size={21} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800">
                {title}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {description}
              </p>
            </div>
          </div>

          <p className="shrink-0 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {formatPercentage(percentage)}
          </p>
        </div>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
            style={{
              width: `${safePercentage}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   COMPLETION DETAIL
========================================================= */

interface CompletionDetailProps {
  label: string;
  value: number;
  icon: React.ElementType;
}

function CompletionDetail({
  label,
  value,
  icon: Icon,
}: CompletionDetailProps) {
  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative flex items-center gap-3">
        <div className={iconClassName}>
          <Icon size={19} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">
            {formatNumber(value)}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeePerformanceOverview({
  performance,
  isLoading,
}: EmployeePerformanceOverviewProps) {
  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <EmployeePerformanceOverviewSkeleton />;
  }

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (!performance || !performance.summary) {
    return (
      <section className="w-full">
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
          <Activity className="mx-auto h-9 w-9 text-slate-300" />

          <h3 className="mt-3 text-sm font-semibold text-slate-700">
            No performance overview available
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Performance information will appear here once task data is available.
          </p>
        </div>
      </section>
    );
  }

  /* =======================================================
     PERFORMANCE DATA
  ======================================================= */

  const summary: EmployeePerformanceSummary = performance.summary;

  const {
    totalAssigned = 0,
    completed = 0,
    pending = 0,
    overdue = 0,
    cancelled = 0,
    onTime = 0,
    lateCompleted = 0,
    completionTimingUnknown = 0,
    completionRate = 0,
    onTimeRate = 0,
    overdueRate = 0,
  } = summary;

  const monthLabel = getMonthName(
    performance.month,
    performance.year
  );

  const activeTasks = Math.max(
    0,
    totalAssigned - cancelled
  );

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
              <Activity className="h-5 w-5 text-[#1E3A8A]" />

              <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Performance Overview
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Your overall task performance and productivity summary.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <CalendarDays className="h-4 w-4 text-slate-500" />

            <span className="text-xs font-semibold text-slate-700">
              {monthLabel}
            </span>
          </div>

        </div>

        {/* =================================================
            MAIN STATISTICS
        ================================================= */}

        <div className="grid grid-cols-1 gap-4 px-5 pb-5 pt-5 sm:grid-cols-2 sm:px-6 xl:grid-cols-4">

          <OverviewStatCard
            label="Total Assigned"
            value={totalAssigned}
            icon={Target}
            description="Tasks assigned during this month"
            percentage={100}
            progressColor="bg-blue-500"
          />

          <OverviewStatCard
            label="Completed Tasks"
            value={completed}
            icon={CheckCircle2}
            description="Successfully completed tasks"
            percentage={
              activeTasks > 0
                ? (completed / activeTasks) * 100
                : 0
            }
            progressColor="bg-emerald-500"
          />

          <OverviewStatCard
            label="Pending Tasks"
            value={pending}
            icon={Clock3}
            description="Tasks awaiting completion"
            percentage={
              activeTasks > 0
                ? (pending / activeTasks) * 100
                : 0
            }
            progressColor="bg-amber-500"
          />

          <OverviewStatCard
            label="Overdue Tasks"
            value={overdue}
            icon={AlertCircle}
            description="Tasks past their due date"
            percentage={overdueRate}
            progressColor="bg-rose-500"
          />

        </div>

        {/* =================================================
            PERFORMANCE RATES
        ================================================= */}

        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">

          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800">
              Performance Rates
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Understand your completion and deadline performance.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

            <PerformanceRateCard
              title="Completion Rate"
              percentage={completionRate}
              description="Percentage of non-cancelled tasks completed"
              icon={TrendingUp}
              progressColor="bg-blue-500"
            />

            <PerformanceRateCard
              title="On-Time Completion"
              percentage={onTimeRate}
              description="Completed tasks finished within their due dates"
              icon={CalendarCheck}
              progressColor="bg-emerald-500"
            />

          </div>
        </div>

        {/* =================================================
            COMPLETION BREAKDOWN
        ================================================= */}

        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">

          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800">
              Completion Breakdown
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Detailed breakdown of completed and cancelled tasks.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <CompletionDetail
              label="On-Time Completed"
              value={onTime}
              icon={CheckCircle2}
            />

            <CompletionDetail
              label="Late Completed"
              value={lateCompleted}
              icon={TrendingDown}
            />

            <CompletionDetail
              label="Cancelled"
              value={cancelled}
              icon={Ban}
            />

            <CompletionDetail
              label="Timing Unknown"
              value={completionTimingUnknown}
              icon={Clock3}
            />

          </div>
        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
          <p className="text-[11px] leading-relaxed text-slate-400">
            Performance is calculated using tasks assigned during {monthLabel}.
            Cancelled tasks are excluded from the completion rate.
          </p>
        </div>

      </div>
    </section>
  );
}
