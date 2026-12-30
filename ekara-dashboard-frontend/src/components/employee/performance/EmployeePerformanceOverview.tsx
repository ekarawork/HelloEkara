"use client";

import { Poppins } from "next/font/google";

import {
  Activity,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Target,
  TrendingUp,
  CalendarCheck,
  Ban,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";

import type {
  EmployeeMonthlyPerformanceData,
  EmployeePerformanceSummary,
} from "@/src/types/employee/employeePerformance.types";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

interface EmployeePerformanceOverviewProps {
  performance: EmployeeMonthlyPerformanceData | null;
  isLoading: boolean;
}

type AccentColor = "slate" | "blue" | "emerald" | "amber" | "rose";

interface OverviewStatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description: string;
  percentage?: number;
  accent: AccentColor;
}

interface PerformanceRateCardProps {
  title: string;
  percentage: number;
  description: string;
  icon: LucideIcon;
  accent: AccentColor;
}

interface CompletionDetailProps {
  label: string;
  value: number;
  icon: LucideIcon;
  accent: AccentColor;
}

const accentStyles: Record<
  AccentColor,
  {
    iconBg: string;
    iconColor: string;
    topLine: string;
    progress: string;
    softBg: string;
    decoration: string;
  }
> = {
  slate: {
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    topLine: "bg-slate-500",
    progress: "bg-slate-500",
    softBg: "bg-slate-50",
    decoration: "bg-slate-100",
  },
  blue: {
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    topLine: "bg-blue-500",
    progress: "bg-blue-500",
    softBg: "bg-blue-50/60",
    decoration: "bg-blue-100",
  },
  emerald: {
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    topLine: "bg-emerald-500",
    progress: "bg-emerald-500",
    softBg: "bg-emerald-50/60",
    decoration: "bg-emerald-100",
  },
  amber: {
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    topLine: "bg-amber-500",
    progress: "bg-amber-500",
    softBg: "bg-amber-50/60",
    decoration: "bg-amber-100",
  },
  rose: {
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    topLine: "bg-rose-500",
    progress: "bg-rose-500",
    softBg: "bg-rose-50/60",
    decoration: "bg-rose-100",
  },
};

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]";

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-IN").format(value);

const formatPercentage = (value: number) =>
  `${Number(value || 0).toFixed(1)}%`;

const getMonthName = (month: number, year: number) => {
  const date = new Date(year, month - 1, 1);

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const getSafePercentage = (value: number) =>
  Math.min(100, Math.max(0, Number(value) || 0));

/* -------------------------------------------------------------------------- */
/*                                Skeleton                                    */
/* -------------------------------------------------------------------------- */

export function EmployeePerformanceOverviewSkeleton() {
  return (
    <div className={`${poppins.className} space-y-6`}>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-5 w-48 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-3 w-64 max-w-full animate-pulse rounded-lg bg-slate-100" />
          </div>

          <div className="h-9 w-36 animate-pulse rounded-xl bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              </div>

              <div className="mb-3 h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-2 w-full animate-pulse rounded-full bg-slate-100" />
              <div className="mt-4 h-3 w-32 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="mt-8 space-y-4">
          <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 p-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
                  <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
                </div>
                <div className="mb-4 h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-2 w-full animate-pulse rounded-full bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             Overview Stat Card                             */
/* -------------------------------------------------------------------------- */

function OverviewStatCard({
  label,
  value,
  icon: Icon,
  description,
  percentage,
  accent,
}: OverviewStatCardProps) {
  const style = accentStyles[accent];
  const safePercentage =
    percentage !== undefined ? getSafePercentage(percentage) : undefined;

  return (
    <div className={cardClassName}>
      <div
        className={`absolute left-0 top-0 h-1 w-0 ${style.topLine} transition-all duration-300 group-hover:w-full`}
      />

      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full ${style.decoration} opacity-40 transition-transform duration-500 group-hover:scale-125`}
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

        <div className="mt-5">
          <h3 className="text-3xl font-bold tracking-tight text-slate-800">
            {typeof value === "number" ? formatNumber(value) : value}
          </h3>
        </div>

        {safePercentage !== undefined && (
          <div className="mt-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${style.progress} transition-all duration-700`}
                style={{ width: `${safePercentage}%` }}
              />
            </div>
          </div>
        )}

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

/* -------------------------------------------------------------------------- */
/*                           Performance Rate Card                            */
/* -------------------------------------------------------------------------- */

function PerformanceRateCard({
  title,
  percentage,
  description,
  icon: Icon,
  accent,
}: PerformanceRateCardProps) {
  const style = accentStyles[accent];
  const safePercentage = getSafePercentage(percentage);

  return (
    <div className={cardClassName}>
      <div
        className={`absolute left-0 top-0 h-1 w-0 ${style.topLine} transition-all duration-300 group-hover:w-full`}
      />

      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full ${style.decoration} opacity-30 transition-transform duration-500 group-hover:scale-125`}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-700">{title}</p>
            <p className="mt-1 text-[11px] font-medium text-slate-400">
              Monthly performance
            </p>
          </div>

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.iconBg} ${style.iconColor} transition-transform duration-300 group-hover:scale-110`}
          >
            <Icon size={20} strokeWidth={2.2} />
          </div>
        </div>

        <div className="mt-6 flex items-end justify-between gap-3">
          <h3 className="text-3xl font-bold tracking-tight text-slate-800">
            {formatPercentage(percentage)}
          </h3>

          <span
            className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${style.iconBg} ${style.iconColor}`}
          >
            {safePercentage >= 80
              ? "Excellent"
              : safePercentage >= 50
                ? "Good"
                : "Needs improvement"}
          </span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${style.progress} transition-all duration-700`}
            style={{ width: `${safePercentage}%` }}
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

/* -------------------------------------------------------------------------- */
/*                           Completion Detail                                */
/* -------------------------------------------------------------------------- */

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
          <Icon size={18} strokeWidth={2.2} />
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

/* -------------------------------------------------------------------------- */
/*                           Main Overview Component                          */
/* -------------------------------------------------------------------------- */

export default function EmployeePerformanceOverview({
  performance,
  isLoading,
}: EmployeePerformanceOverviewProps) {
  if (isLoading) {
    return <EmployeePerformanceOverviewSkeleton />;
  }

  if (!performance?.summary) {
    return (
      <div
        className={`${poppins.className} rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center shadow-sm`}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Activity size={26} />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-700">
          No Performance Data
        </h3>

        <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
          Performance information will appear here once tasks are assigned to
          you.
        </p>
      </div>
    );
  }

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

  const monthLabel = getMonthName(performance.month, performance.year);
  const activeTasks = Math.max(0, totalAssigned - cancelled);

  return (
    <div className={`${poppins.className} space-y-6`}>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Activity size={21} strokeWidth={2.2} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800">
                Performance Overview
              </h2>

              <p className="mt-1 text-[11px] font-medium text-slate-400">
                Your monthly task performance summary
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <CalendarDays size={15} className="text-slate-500" />

            <span className="text-xs font-semibold text-slate-600">
              {monthLabel}
            </span>
          </div>
        </div>

        <div className="space-y-8 p-5 sm:p-6">
          {/* Overview Stats */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Target size={16} className="text-slate-500" />

              <h3 className="text-sm font-bold text-slate-700">
                Task Statistics
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <OverviewStatCard
                label="Total Assigned"
                value={totalAssigned}
                icon={Target}
                description="Total tasks assigned this month"
                percentage={100}
                accent="slate"
              />

              <OverviewStatCard
                label="Completed Tasks"
                value={completed}
                icon={CheckCircle2}
                description="Tasks successfully completed"
                percentage={
                  activeTasks > 0 ? (completed / activeTasks) * 100 : 0
                }
                accent="emerald"
              />

              <OverviewStatCard
                label="Pending Tasks"
                value={pending}
                icon={Clock3}
                description="Tasks awaiting completion"
                percentage={
                  activeTasks > 0 ? (pending / activeTasks) * 100 : 0
                }
                accent="amber"
              />

              <OverviewStatCard
                label="Overdue Tasks"
                value={overdue}
                icon={AlertCircle}
                description="Tasks that crossed their due date"
                percentage={overdueRate}
                accent="rose"
              />
            </div>
          </div>

          {/* Performance Rates */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-slate-500" />

              <h3 className="text-sm font-bold text-slate-700">
                Performance Rates
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <PerformanceRateCard
                title="Completion Rate"
                percentage={completionRate}
                description="Percentage of non-cancelled tasks completed."
                icon={TrendingUp}
                accent="blue"
              />

              <PerformanceRateCard
                title="On-Time Completion"
                percentage={onTimeRate}
                description="Percentage of completed tasks finished within their deadline."
                icon={CalendarCheck}
                accent="emerald"
              />
            </div>
          </div>

          {/* Completion Breakdown */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-slate-500" />

              <h3 className="text-sm font-bold text-slate-700">
                Completion Breakdown
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <CompletionDetail
                label="On-Time Completed"
                value={onTime}
                icon={CheckCircle2}
                accent="emerald"
              />

              <CompletionDetail
                label="Late Completed"
                value={lateCompleted}
                icon={Clock3}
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
                icon={AlertCircle}
                accent="rose"
              />
            </div>
          </div>

          {/* Footer Note */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3.5">
            <div className="mt-0.5 shrink-0 text-slate-400">
              <Activity size={15} />
            </div>

            <p className="text-[11px] font-medium leading-relaxed text-slate-500">
              Performance is calculated using tasks assigned during{" "}
              <span className="font-semibold text-slate-700">
                {monthLabel}
              </span>
              . Cancelled tasks are excluded from the completion rate.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}