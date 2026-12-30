"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Poppins } from "next/font/google";

import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  AlertCircle,
  History,
  ChevronDown,
  Target,
  CalendarCheck,
  Ban,
  Activity,
  type LucideIcon,
} from "lucide-react";

import type {
  EmployeeMonthlyHistoryData,
  EmployeeMonthlyHistoryItem,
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
   PROPS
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
  return new Date(2000, month - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
  });
}

function getProgressWidth(value: number): string {
  return `${Math.min(100, Math.max(0, Number(value) || 0))}%`;
}

/* =========================================================
   ACCENT STYLES
========================================================= */

type AccentColor = "slate" | "emerald" | "amber" | "rose";

const accentStyles: Record<
  AccentColor,
  {
    iconBg: string;
    iconColor: string;
    topLine: string;
    decoration: string;
  }
> = {
  slate: {
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    topLine: "bg-slate-500",
    decoration: "bg-slate-100",
  },
  emerald: {
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    topLine: "bg-emerald-500",
    decoration: "bg-emerald-100",
  },
  amber: {
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    topLine: "bg-amber-500",
    decoration: "bg-amber-100",
  },
  rose: {
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    topLine: "bg-rose-500",
    decoration: "bg-rose-100",
  },
};

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]";

/* =========================================================
   CUSTOM SELECT
========================================================= */

interface CustomSelectOption {
  label: string;
  value: number;
}

interface CustomSelectProps {
  value: number;
  options: CustomSelectOption[];
  onChange: (value: number) => void;
  ariaLabel: string;
  placeholder?: string;
}

function CustomSelect({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = "Select option",
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(
    (option) => option.value === value
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative w-full">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((previous) => !previous)}
        className={`
          flex h-11 w-full items-center justify-between gap-3
          rounded-xl border bg-white px-4 text-left text-sm font-semibold
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-indigo-100
          ${
            isOpen
              ? "border-[#2E3192] shadow-[0_0_0_1px_#2E3192]"
              : "border-slate-200 hover:border-slate-300"
          }
        `}
      >
        <span className="truncate text-slate-700">
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown
          size={19}
          strokeWidth={2.2}
          className={`shrink-0 text-slate-500 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="
            absolute left-0 top-[calc(100%+8px)] z-50
            max-h-72 w-full min-w-[190px] overflow-y-auto
            rounded-2xl border border-slate-200 bg-white p-2
            shadow-[0_12px_40px_rgba(15,23,42,0.16)]
            animate-in fade-in zoom-in-95 duration-150
          "
        >
          {options.map((option) => {
            const isSelected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`
                  flex min-h-11 w-full items-center gap-3 rounded-xl
                  px-3 py-3 text-left text-sm font-semibold
                  transition-colors duration-150
                  ${
                    isSelected
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50"
                  }
                `}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {isSelected && (
                    <Check
                      size={18}
                      strokeWidth={3}
                      className="text-[#2E3192]"
                    />
                  )}
                </span>

                <span className="truncate">{option.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   SKELETON
========================================================= */

function EmployeePerformanceHistorySkeleton() {
  return (
    <section className={`${poppins.className} w-full animate-pulse`}>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="h-11 w-11 rounded-xl bg-slate-100" />

          <div className="space-y-2">
            <div className="h-4 w-44 rounded bg-slate-100" />
            <div className="h-3 w-64 max-w-full rounded bg-slate-100" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 p-5"
            >
              <div className="mb-5 flex justify-between">
                <div className="h-3 w-24 rounded bg-slate-100" />
                <div className="h-10 w-10 rounded-xl bg-slate-100" />
              </div>

              <div className="h-8 w-16 rounded bg-slate-100" />
              <div className="mt-4 h-3 w-32 rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
          <div className="mb-5 flex flex-wrap justify-between gap-3">
            <div className="h-5 w-40 rounded bg-slate-100" />
            <div className="flex gap-3">
              <div className="h-11 w-36 rounded-xl bg-slate-100" />
              <div className="h-11 w-28 rounded-xl bg-slate-100" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 p-5">
            <div className="h-5 w-40 rounded bg-slate-100" />
            <div className="mt-6 h-3 w-full rounded-full bg-slate-100" />
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 rounded-xl bg-slate-100"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   YEAR SUMMARY CARD
========================================================= */

interface HistorySummaryCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  description: string;
  accent: AccentColor;
}

function HistorySummaryCard({
  label,
  value,
  icon: Icon,
  description,
  accent,
}: HistorySummaryCardProps) {
  const style = accentStyles[accent];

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

        <h3 className="mt-5 text-3xl font-bold tracking-tight text-slate-800">
          {formatNumber(value)}
        </h3>

        <p className="mt-4 text-[11px] font-medium leading-relaxed text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   MONTHLY METRIC CARD
========================================================= */

interface MonthlyMetricCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  accent: AccentColor;
}

function MonthlyMetricCard({
  label,
  value,
  icon: Icon,
  accent,
}: MonthlyMetricCardProps) {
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

/* =========================================================
   MONTHLY PERFORMANCE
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

  const activeTasks = Math.max(0, totalAssigned - cancelled);

  const pendingWidth =
    activeTasks > 0 ? (pending / activeTasks) * 100 : 0;

  const overdueWidth =
    activeTasks > 0 ? (overdue / activeTasks) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* MONTH HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <CalendarDays size={21} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-800">
                {getMonthName(item.month)} {item.year}
              </h3>

              {isCurrentMonth && (
                <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                  Current Month
                </span>
              )}
            </div>

            <p className="mt-1 text-[11px] font-medium text-slate-400">
              {formatNumber(totalAssigned)} tasks assigned
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-2.5 text-right">
          <p className="text-2xl font-bold tracking-tight text-slate-800">
            {formatPercentage(completionRate)}
          </p>

          <p className="text-[10px] font-semibold text-emerald-600">
            Completion Rate
          </p>
        </div>
      </div>

      {/* MONTHLY PROGRESS */}

      <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-slate-700">
              Monthly Progress
            </h4>

            <p className="mt-1 text-[11px] font-medium text-slate-400">
              Completed tasks versus assigned tasks
            </p>
          </div>

          <p className="text-xs font-bold text-slate-700">
            {formatNumber(completed)} / {formatNumber(activeTasks)}
          </p>
        </div>

        <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="flex h-full w-full">
            <div
              className="h-full bg-emerald-500 transition-all duration-700"
              style={{ width: getProgressWidth(completionRate) }}
            />

            <div
              className="h-full bg-amber-400 transition-all duration-700"
              style={{ width: getProgressWidth(pendingWidth) }}
            />

            <div
              className="h-full bg-rose-500 transition-all duration-700"
              style={{ width: getProgressWidth(overdueWidth) }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {[
            { label: "Completed", color: "bg-emerald-500" },
            { label: "Pending", color: "bg-amber-400" },
            { label: "Overdue", color: "bg-rose-500" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
              <span className="text-[10px] font-semibold text-slate-500">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* TASK STATISTICS */}

      <div>
        <h4 className="mb-3 text-xs font-bold text-slate-600">
          Task Statistics
        </h4>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MonthlyMetricCard
            label="Completed"
            value={completed}
            icon={CheckCircle2}
            accent="emerald"
          />

          <MonthlyMetricCard
            label="Pending"
            value={pending}
            icon={Clock3}
            accent="amber"
          />

          <MonthlyMetricCard
            label="Overdue"
            value={overdue}
            icon={AlertCircle}
            accent="rose"
          />

          <MonthlyMetricCard
            label="Cancelled"
            value={cancelled}
            icon={Ban}
            accent="slate"
          />
        </div>
      </div>

      {/* COMPLETION DETAILS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <CalendarCheck size={18} />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">
                On-Time Completion
              </p>

              <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                Completed within deadline
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-lg font-bold text-emerald-700">
              {formatNumber(summary.onTime || 0)}
            </p>

            <p className="text-[10px] font-semibold text-emerald-600">
              {formatPercentage(summary.onTimeRate || 0)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Clock3 size={18} />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">
                Late Completed
              </p>

              <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                Completed after deadline
              </p>
            </div>
          </div>

          <p className="text-lg font-bold text-amber-700">
            {formatNumber(summary.lateCompleted || 0)}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   EMPTY MONTH STATE
========================================================= */

function EmptyMonthState({
  month,
  year,
}: {
  month: number;
  year: number;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
        <CalendarDays size={23} />
      </div>

      <h4 className="mt-4 text-sm font-semibold text-slate-700">
        No Performance Data
      </h4>

      <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
        No performance records are available for {getMonthName(month)}{" "}
        {year}. Please select another month.
      </p>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function EmployeePerformanceHistory({
  history,
  isLoading,
  onYearChange,
}: EmployeePerformanceHistoryProps) {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const [selectedYear, setSelectedYear] = useState<number>(
    history?.year || currentYear
  );

  const [selectedMonth, setSelectedMonth] = useState<number>(
    currentMonth
  );

  /* =======================================================
     HISTORY DATA
  ======================================================= */

  const historyItems = history?.history || [];

  const sortedHistory = useMemo(() => {
    return [...historyItems].sort((a, b) => b.month - a.month);
  }, [historyItems]);

  const selectedYearItems = useMemo(() => {
    return sortedHistory.filter(
      (item) => item.year === selectedYear
    );
  }, [sortedHistory, selectedYear]);

  /* =======================================================
     SYNC YEAR AND MONTH WHEN API DATA CHANGES
  ======================================================= */

  useEffect(() => {
    if (history?.year) {
      setSelectedYear(history.year);
    }

    if (sortedHistory.length > 0) {
      const availableCurrentMonth = sortedHistory.find(
        (item) =>
          item.month === currentMonth &&
          item.year === (history?.year || selectedYear)
      );

      setSelectedMonth(
        availableCurrentMonth?.month ?? sortedHistory[0].month
      );
    } else {
      setSelectedMonth(currentMonth);
    }
  }, [history?.year, sortedHistory]);

  /* =======================================================
     YEAR OPTIONS
  ======================================================= */

  const yearOptions = useMemo(() => {
    const years = new Set<number>();

    for (let index = 0; index <= 10; index++) {
      years.add(currentYear - index);
    }

    if (history?.year) {
      years.add(history.year);
    }

    years.add(selectedYear);

    return Array.from(years)
      .sort((a, b) => b - a)
      .map((year) => ({
        label: String(year),
        value: year,
      }));
  }, [currentYear, history?.year, selectedYear]);

  /* =======================================================
     MONTH OPTIONS
  ======================================================= */

  const monthOptions = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => ({
      value: index + 1,
      label: getMonthName(index + 1),
    }));
  }, []);

  /* =======================================================
     SELECTED MONTH DATA
  ======================================================= */

  const selectedHistory = useMemo(() => {
    return (
      selectedYearItems.find(
        (item) => item.month === selectedMonth
      ) || null
    );
  }, [selectedYearItems, selectedMonth]);

  /* =======================================================
     YEAR SUMMARY
  ======================================================= */

  const yearlySummary = useMemo(() => {
    return selectedYearItems.reduce(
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
  }, [selectedYearItems]);

  /* =======================================================
     HANDLERS
  ======================================================= */

  const handleYearChange = (year: number) => {
    if (year === selectedYear) return;

    setSelectedYear(year);
    onYearChange?.(year);
  };

  const handleMonthChange = (month: number) => {
    setSelectedMonth(month);
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <EmployeePerformanceHistorySkeleton />;
  }

  /* =======================================================
     EMPTY HISTORY
  ======================================================= */

  if (!history || historyItems.length === 0) {
    return (
      <section className={`${poppins.className} w-full`}>
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <History size={26} />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-slate-700">
            No performance history found
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
            Your monthly performance history will appear here once task
            data is available.
          </p>
        </div>
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full`}>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
        {/* HEADER */}

        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <History size={21} strokeWidth={2.2} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800">
              Performance History
            </h2>

            <p className="mt-1 text-[11px] font-medium text-slate-400">
              Review your monthly task performance over time.
            </p>
          </div>
        </div>

        {/* YEARLY SUMMARY */}

        <div className="px-5 py-5 sm:px-6">
          <div className="mb-4 flex items-center gap-2">
            <Activity size={16} className="text-slate-500" />

            <h3 className="text-sm font-bold text-slate-700">
              Yearly Summary
            </h3>

            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
              {selectedYear}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <HistorySummaryCard
              label="Total Assigned"
              value={yearlySummary.totalAssigned}
              icon={Target}
              description="Yearly assigned tasks"
              accent="slate"
            />

            <HistorySummaryCard
              label="Completed"
              value={yearlySummary.completed}
              icon={CheckCircle2}
              description="Tasks completed"
              accent="emerald"
            />

            <HistorySummaryCard
              label="Pending"
              value={yearlySummary.pending}
              icon={Clock3}
              description="Tasks awaiting completion"
              accent="amber"
            />

            <HistorySummaryCard
              label="Overdue"
              value={yearlySummary.overdue}
              icon={AlertCircle}
              description="Tasks past due date"
              accent="rose"
            />
          </div>
        </div>

        {/* MONTHLY BREAKDOWN */}

        <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="text-slate-500" />

                <h3 className="text-sm font-bold text-slate-700">
                  Monthly Breakdown
                </h3>
              </div>

              <p className="mt-1 text-[11px] font-medium text-slate-400">
                Select a month and year to view its performance.
              </p>
            </div>

            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-500">
              {selectedYearItems.length} Available Months
            </span>
          </div>

          {/* MONTH AND YEAR FILTERS */}

          <div className="mb-5 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-[11px] font-semibold text-slate-500">
                Select Month
              </label>

              <CustomSelect
                value={selectedMonth}
                options={monthOptions}
                onChange={handleMonthChange}
                ariaLabel="Select performance month"
              />
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-semibold text-slate-500">
                Select Year
              </label>

              <CustomSelect
                value={selectedYear}
                options={yearOptions}
                onChange={handleYearChange}
                ariaLabel="Select performance year"
              />
            </div>
          </div>

          {/* SELECTED MONTH PERFORMANCE */}

          {selectedHistory ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] sm:p-6">
              <MonthHistoryItem
                item={selectedHistory}
                isCurrentMonth={
                  selectedHistory.month === currentMonth &&
                  selectedHistory.year === currentYear
                }
              />
            </div>
          ) : (
            <EmptyMonthState
              month={selectedMonth}
              year={selectedYear}
            />
          )}
        </div>

        {/* FOOTER */}

        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
          <p className="text-[11px] leading-relaxed text-slate-400">
            Historical performance reflects the current task records for
            each assignment month. Past figures may change if task
            statuses are updated.
          </p>
        </div>
      </div>
    </section>
  );
}