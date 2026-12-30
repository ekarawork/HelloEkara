"use client";

import { Poppins } from "next/font/google";

import {
  CheckCircle2,
  Clock3,
  AlertCircle,
  Target,
  TrendingUp,
  CalendarClock,
  Ban,
  Activity,
  type LucideIcon,
} from "lucide-react";

import type {
  EmployeePerformanceSummary,
} from "@/src/types/employee/employeePerformance.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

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
   TYPES
========================================================= */

type AccentColor = "slate" | "blue" | "emerald" | "amber" | "rose";

interface AccentStyle {
  iconBg: string;
  iconColor: string;
  topLine: string;
  progress: string;
  decoration: string;
}

const accentStyles: Record<AccentColor, AccentStyle> = {
  slate: {
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    topLine: "bg-slate-500",
    progress: "bg-slate-500",
    decoration: "bg-slate-100",
  },
  blue: {
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    topLine: "bg-blue-500",
    progress: "bg-blue-500",
    decoration: "bg-blue-100",
  },
  emerald: {
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    topLine: "bg-emerald-500",
    progress: "bg-emerald-500",
    decoration: "bg-emerald-100",
  },
  amber: {
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    topLine: "bg-amber-500",
    progress: "bg-amber-500",
    decoration: "bg-amber-100",
  },
  rose: {
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    topLine: "bg-rose-500",
    progress: "bg-rose-500",
    decoration: "bg-rose-100",
  },
};

/* =========================================================
   SHARED CARD STYLES
========================================================= */

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]";

/* =========================================================
   SKELETON
========================================================= */

function EmployeePerformanceProgressSkeleton() {
  return (
    <section className={`${poppins.className} w-full animate-pulse`}>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]">

        {/* Header Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="space-y-2">
            <div className="h-5 w-48 rounded-lg bg-slate-100" />
            <div className="h-3 w-64 max-w-full rounded-lg bg-slate-100" />
          </div>

          <div className="h-9 w-36 rounded-xl bg-slate-100" />
        </div>

        {/* Progress Skeleton */}
        <div className="grid grid-cols-1 gap-4 p-5 sm:p-6 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-36 rounded bg-slate-100" />
                <div className="h-10 w-10 rounded-xl bg-slate-100" />
              </div>

              <div className="mt-6 h-8 w-24 rounded-lg bg-slate-100" />
              <div className="mt-4 h-2 w-full rounded-full bg-slate-100" />
              <div className="mt-4 h-3 w-48 rounded bg-slate-100" />
            </div>
          ))}
        </div>

        {/* Metrics Skeleton */}
        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
          <div className="mb-4 h-4 w-36 rounded bg-slate-100" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 p-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="h-3 w-24 rounded bg-slate-100" />
                  <div className="h-10 w-10 rounded-xl bg-slate-100" />
                </div>

                <div className="h-8 w-16 rounded-lg bg-slate-100" />
                <div className="mt-4 h-3 w-32 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>

        {/* Completion Skeleton */}
        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
          <div className="mb-4 h-4 w-40 rounded bg-slate-100" />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"
              >
                <div className="h-10 w-10 rounded-xl bg-slate-100" />
                <div className="space-y-2">
                  <div className="h-3 w-20 rounded bg-slate-100" />
                  <div className="h-5 w-12 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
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
  color: AccentColor;
  icon: LucideIcon;
}

function ProgressItem({
  label,
  value,
  description,
  color,
  icon: Icon,
}: ProgressItemProps) {
  const style = accentStyles[color];
  const safePercentage = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className={cardClassName}>
      <div
        className={`absolute left-0 top-0 h-1 w-0 ${style.topLine} transition-all duration-300 group-hover:w-full`}
      />

      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full ${style.decoration} opacity-40 transition-transform duration-500 group-hover:scale-125`}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-slate-500">
              {label}
            </p>

            <h3 className="mt-4 text-3xl font-bold tracking-tight text-slate-800">
              {formatPercentage(value)}
            </h3>
          </div>

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.iconBg} ${style.iconColor} transition-transform duration-300 group-hover:scale-110`}
          >
            <Icon size={20} strokeWidth={2.2} />
          </div>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${style.progress} transition-all duration-700`}
            style={{
              width: getProgressWidth(value),
            }}
          />
        </div>

        <p className="mt-4 text-[11px] font-medium leading-relaxed text-slate-400">
          {description}
        </p>
      </div>

      <div
        className={`absolute bottom-0 left-5 right-5 h-px ${style.topLine} opacity-0 transition-opacity duration-300 group-hover:opacity-30`}
      />
    </div>
  );
}

/* =========================================================
   METRIC CARD
========================================================= */

interface MetricCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  description?: string;
  accent: AccentColor;
}

function MetricCard({
  label,
  value,
  icon: Icon,
  description,
  accent,
}: MetricCardProps) {
  const style = accentStyles[accent];

  return (
    <div className={cardClassName}>
      <div
        className={`absolute left-0 top-0 h-1 w-0 ${style.topLine} transition-all duration-300 group-hover:w-full`}
      />

      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full ${style.decoration} opacity-35 transition-transform duration-500 group-hover:scale-125`}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            {label}
          </p>

          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconBg} ${style.iconColor} transition-transform duration-300 group-hover:scale-110`}
          >
            <Icon size={19} strokeWidth={2.2} />
          </div>
        </div>

        <h3 className="mt-5 text-3xl font-bold tracking-tight text-slate-800">
          {formatNumber(value)}
        </h3>

        {description && (
          <p className="mt-4 text-[11px] font-medium leading-relaxed text-slate-400">
            {description}
          </p>
        )}
      </div>

      <div
        className={`absolute bottom-0 left-5 right-5 h-px ${style.topLine} opacity-0 transition-opacity duration-300 group-hover:opacity-30`}
      />
    </div>
  );
}

/* =========================================================
   COMPLETION DETAIL
========================================================= */

interface CompletionDetailProps {
  label: string;
  value: number;
  icon: LucideIcon;
  accent: AccentColor;
}

function CompletionDetail({
  label,
  value,
  icon: Icon,
  accent,
}: CompletionDetailProps) {
  const style = accentStyles[accent];

  return (
    <div className="group flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-white p-4 transition-all duration-300 hover:border-slate-200 hover:bg-slate-50/70">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconBg} ${style.iconColor} transition-transform duration-300 group-hover:scale-105`}
        >
          <Icon size={19} strokeWidth={2.2} />
        </div>

        <p className="truncate text-xs font-semibold text-slate-600">
          {label}
        </p>
      </div>

      <span className="text-lg font-bold tabular-nums text-slate-800">
        {formatNumber(value)}
      </span>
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
      <section className={`${poppins.className} w-full`}>
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Target size={26} />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-slate-700">
            Performance data unavailable
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">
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
    <section className={`${poppins.className} w-full`}>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]">

        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <TrendingUp size={21} strokeWidth={2.2} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800">
                Performance Progress
              </h2>

              <p className="mt-1 text-[11px] font-medium text-slate-400">
                Track your task completion and overall work progress.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <Activity size={15} className="text-slate-500" />

            <span className="text-xs font-semibold text-slate-600">
              Monthly Overview
            </span>
          </div>
        </div>

        {/* MAIN PROGRESS */}
        <div className="grid grid-cols-1 gap-4 p-5 sm:p-6 lg:grid-cols-2">
          <ProgressItem
            label="Task Completion Rate"
            value={completionRate}
            description={`${formatNumber(completed)} completed out of ${formatNumber(
              totalAssigned - cancelled
            )} non-cancelled assigned tasks.`}
            color="blue"
            icon={TrendingUp}
          />

          <ProgressItem
            label="On-Time Completion Rate"
            value={onTimeRate}
            description={`${formatNumber(onTime)} tasks completed on or before their due date.`}
            color="emerald"
            icon={CalendarClock}
          />
        </div>

        {/* TASK METRICS */}
        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
          <div className="mb-4 flex items-center gap-2">
            <Target size={16} className="text-slate-500" />

            <div>
              <h3 className="text-sm font-bold text-slate-700">
                Task Breakdown
              </h3>

              <p className="mt-1 text-[11px] font-medium text-slate-400">
                Detailed overview of your assigned tasks.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Total Assigned"
              value={totalAssigned}
              icon={Target}
              description="Tasks assigned this month"
              accent="slate"
            />

            <MetricCard
              label="Completed"
              value={completed}
              icon={CheckCircle2}
              description="Successfully completed"
              accent="emerald"
            />

            <MetricCard
              label="Pending"
              value={pending}
              icon={Clock3}
              description="Awaiting completion"
              accent="amber"
            />

            <MetricCard
              label="Overdue"
              value={overdue}
              icon={AlertCircle}
              description="Past due date"
              accent="rose"
            />
          </div>
        </div>

        {/* COMPLETION DETAILS */}
        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
          <div className="mb-4 flex items-center gap-2">
            <CheckCircle2 size={16} className="text-slate-500" />

            <div>
              <h3 className="text-sm font-bold text-slate-700">
                Completion Details
              </h3>

              <p className="mt-1 text-[11px] font-medium text-slate-400">
                Detailed breakdown of your completed tasks.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <CompletionDetail
              label="On Time"
              value={onTime}
              icon={CheckCircle2}
              accent="emerald"
            />

            <CompletionDetail
              label="Late Completed"
              value={lateCompleted}
              icon={CalendarClock}
              accent="amber"
            />

            <CompletionDetail
              label="Cancelled"
              value={cancelled}
              icon={Ban}
              accent="slate"
            />

            <CompletionDetail
              label="Timing Unknown"
              value={completionTimingUnknown}
              icon={Clock3}
              accent="rose"
            />
          </div>
        </div>

      </div>
    </section>
  );
}