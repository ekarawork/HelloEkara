
"use client";

import {
  CheckCircle2,
  Clock3,
  AlertCircle,
  Target,
  TrendingUp,
  CalendarClock,
} from "lucide-react";

import type {
  EmployeePerformanceSummary,
} from "@/src/types/employee/employeePerformance.types";

/* =========================================================
   COMPONENT PROPS
========================================================= */

interface EmployeePerformanceProgressProps {
  summary: EmployeePerformanceSummary | null;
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

function getProgressWidth(value: number): string {
  const percentage = Number(value || 0);

  return `${Math.min(100, Math.max(0, percentage))}%`;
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

function EmployeePerformanceProgressSkeleton() {
  return (
    <section className="w-full animate-pulse">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-6">

        <div className="h-5 w-48 rounded bg-slate-200" />

        <div className="mt-2 h-3 w-72 max-w-full rounded bg-slate-100" />

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="h-4 w-32 rounded bg-slate-200" />
              <div className="mt-4 h-8 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-2 w-full rounded-full bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="h-3 w-20 rounded bg-slate-100" />
              <div className="mt-3 h-6 w-12 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-24 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   PROGRESS ITEM
========================================================= */

interface ProgressItemProps {
  label: string;
  value: number;
  description: string;
  color: string;
}

function ProgressItem({
  label,
  value,
  description,
  color,
}: ProgressItemProps) {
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
              {formatPercentage(value)}
            </h3>
          </div>

          <div className={iconClassName}>
            <Target size={21} strokeWidth={1.8} />
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${color}`}
            style={{
              width: getProgressWidth(value),
            }}
          />
        </div>

        <p className="mt-3 text-xs font-medium text-emerald-600">
          {description}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   METRIC CARD
========================================================= */

interface MetricCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  description?: string;
}

function MetricCard({
  label,
  value,
  icon: Icon,
  description,
}: MetricCardProps) {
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

        {description && (
          <p className="mt-3 text-xs font-medium text-emerald-600">
            {description}
          </p>
        )}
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

export default function EmployeePerformanceProgress({
  summary,
  isLoading,
}: EmployeePerformanceProgressProps) {
  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <EmployeePerformanceProgressSkeleton />;
  }

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (!summary) {
    return (
      <section className="w-full">
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
          <Target className="mx-auto h-9 w-9 text-slate-300" />

          <h3 className="mt-3 text-sm font-semibold text-slate-700">
            Performance data unavailable
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Your task performance data will appear here.
          </p>
        </div>
      </section>
    );
  }

  /* =======================================================
     SUMMARY VALUES
  ======================================================= */

  const totalAssigned = summary.totalAssigned || 0;
  const completed = summary.completed || 0;
  const pending = summary.pending || 0;
  const overdue = summary.overdue || 0;
  const cancelled = summary.cancelled || 0;
  const onTime = summary.onTime || 0;
  const lateCompleted = summary.lateCompleted || 0;

  const completionTimingUnknown =
    summary.completionTimingUnknown || 0;

  const completionRate = summary.completionRate || 0;
  const onTimeRate = summary.onTimeRate || 0;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-wrap items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">

          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#1E3A8A]" />

              <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Performance Progress
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Track your task completion and overall work progress.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <TrendingUp className="h-4 w-4 text-slate-500" />

            <span className="text-xs font-semibold text-slate-700">
              Monthly Overview
            </span>
          </div>
        </div>

        {/* =================================================
            MAIN PROGRESS
        ================================================= */}

        <div className="grid grid-cols-1 gap-4 px-5 pb-5 pt-5 sm:px-6 lg:grid-cols-2">

          <ProgressItem
            label="Task Completion Rate"
            value={completionRate}
            description={`${formatNumber(completed)} completed out of ${formatNumber(
              totalAssigned - cancelled
            )} non-cancelled assigned tasks.`}
            color="bg-indigo-500"
          />

          <ProgressItem
            label="On-Time Completion Rate"
            value={onTimeRate}
            description={`${formatNumber(onTime)} tasks completed on or before their due date.`}
            color="bg-emerald-500"
          />

        </div>

        {/* =================================================
            TASK METRICS
        ================================================= */}

        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">

          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800">
              Task Breakdown
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Detailed overview of your assigned tasks.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <MetricCard
              label="Total Assigned"
              value={totalAssigned}
              icon={Target}
              description="Tasks assigned this month"
            />

            <MetricCard
              label="Completed"
              value={completed}
              icon={CheckCircle2}
              description="Successfully completed"
            />

            <MetricCard
              label="Pending"
              value={pending}
              icon={Clock3}
              description="Awaiting completion"
            />

            <MetricCard
              label="Overdue"
              value={overdue}
              icon={AlertCircle}
              description="Past due date"
            />

          </div>
        </div>

        {/* =================================================
            COMPLETION DETAILS
        ================================================= */}

        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">

          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800">
              Completion Details
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Detailed breakdown of your completed tasks.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <CompletionDetail
              label="On Time"
              value={onTime}
              icon={CheckCircle2}
            />

            <CompletionDetail
              label="Late Completed"
              value={lateCompleted}
              icon={CalendarClock}
            />

            <CompletionDetail
              label="Cancelled"
              value={cancelled}
              icon={AlertCircle}
            />

            <CompletionDetail
              label="Timing Unknown"
              value={completionTimingUnknown}
              icon={Clock3}
            />

          </div>
        </div>

      </div>
    </section>
  );
}
