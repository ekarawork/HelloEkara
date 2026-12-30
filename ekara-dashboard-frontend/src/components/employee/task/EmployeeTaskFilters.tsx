
"use client";

import {
  useState,
} from "react";

import {
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Hash,
  Circle,
  Clock3,
  Eye,
  CheckCircle2,
  AlertCircle,
  ListTodo,
  Flag,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

export type EmployeeTaskStatusFilter =
  | "ALL"
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "OVERDUE";

export type EmployeeTaskPriorityFilter =
  | "ALL"
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

export interface EmployeeTaskFiltersValue {
  status: EmployeeTaskStatusFilter;
  priority: EmployeeTaskPriorityFilter;
  clientId: number | "ALL";
}

interface EmployeeTaskFiltersProps {
  value: EmployeeTaskFiltersValue;
  onChange: (value: EmployeeTaskFiltersValue) => void;
  loading?: boolean;
}

/* =========================================================
   CONSTANTS
========================================================= */

export const DEFAULT_TASK_FILTERS: EmployeeTaskFiltersValue = {
  status: "ALL",
  priority: "ALL",
  clientId: "ALL",
};

const STATUS_OPTIONS = [
  {
    label: "All Tasks",
    value: "ALL" as const,
    icon: ListTodo,
    iconClass: "bg-slate-100 text-slate-500",
  },
  {
    label: "To Do",
    value: "TODO" as const,
    icon: Circle,
    iconClass: "bg-slate-100 text-slate-500",
  },
  {
    label: "In Progress",
    value: "IN_PROGRESS" as const,
    icon: Clock3,
    iconClass: "bg-blue-50 text-blue-600",
  },
  {
    label: "In Review",
    value: "IN_REVIEW" as const,
    icon: Eye,
    iconClass: "bg-amber-50 text-amber-600",
  },
  {
    label: "Completed",
    value: "COMPLETED" as const,
    icon: CheckCircle2,
    iconClass: "bg-emerald-50 text-emerald-600",
  },
  {
    label: "Overdue",
    value: "OVERDUE" as const,
    icon: AlertCircle,
    iconClass: "bg-rose-50 text-rose-600",
  },
];

const PRIORITY_OPTIONS = [
  {
    label: "All Priorities",
    value: "ALL" as const,
    icon: ListTodo,
    iconClass: "bg-slate-100 text-slate-500",
  },
  {
    label: "Low",
    value: "LOW" as const,
    icon: Flag,
    iconClass: "bg-slate-100 text-slate-500",
  },
  {
    label: "Medium",
    value: "MEDIUM" as const,
    icon: Flag,
    iconClass: "bg-blue-50 text-blue-600",
  },
  {
    label: "High",
    value: "HIGH" as const,
    icon: Flag,
    iconClass: "bg-orange-50 text-orange-600",
  },
  {
    label: "Urgent",
    value: "URGENT" as const,
    icon: Flag,
    iconClass: "bg-rose-50 text-rose-600",
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskFilters({
  value,
  onChange,
  loading = false,
}: EmployeeTaskFiltersProps) {
  const [statusOpen, setStatusOpen] = useState(true);
  const [priorityOpen, setPriorityOpen] = useState(true);

  const hasActiveFilters =
    value.status !== "ALL" ||
    value.priority !== "ALL" ||
    value.clientId !== "ALL";

  /* =========================================================
     HANDLERS
  ========================================================= */

  const handleStatusChange = (
    status: EmployeeTaskStatusFilter
  ) => {
    if (loading) return;

    onChange({
      ...value,
      status,
    });
  };

  const handlePriorityChange = (
    priority: EmployeeTaskPriorityFilter
  ) => {
    if (loading) return;

    onChange({
      ...value,
      priority,
    });
  };

  const handleReset = () => {
    if (loading) return;

    onChange({
      ...DEFAULT_TASK_FILTERS,
    });
  };

  /* =========================================================
     FILTER ROW
  ========================================================= */

  const renderFilterRow = ({
    label,
    selected,
    icon: Icon,
    iconClass,
    onClick,
  }: {
    label: string;
    selected: boolean;
    icon: React.ElementType;
    iconClass: string;
    onClick: () => void;
  }) => (
    <button
      key={label}
      type="button"
      disabled={loading}
      onClick={onClick}
      aria-pressed={selected}
      className={`
        group
        flex
        min-h-[34px]
        w-full
        items-center
        gap-2
        rounded-lg
        px-2
        text-left
        transition-all
        duration-150
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${
          selected
            ? "bg-indigo-50 text-[#2E3192]"
            : "text-slate-600 hover:bg-slate-50"
        }
      `}
    >
      <Hash
        size={13}
        strokeWidth={1.8}
        className="shrink-0 text-slate-400"
      />

      <span
        className={`
          flex
          h-[21px]
          w-[21px]
          shrink-0
          items-center
          justify-center
          rounded-md
          ${iconClass}
        `}
      >
        <Icon size={12} strokeWidth={2} />
      </span>

      <span
        className={`
          min-w-0
          flex-1
          truncate
          text-[11px]
          ${
            selected
              ? "font-semibold"
              : "font-medium"
          }
        `}
      >
        {label}
      </span>

      {selected && (
        <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-white text-[#2E3192] shadow-sm">
          <Check size={11} strokeWidth={2.7} />
        </span>
      )}
    </button>
  );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <section className={`${poppins.className} w-full`}>
      <div
        className="
          w-full
          overflow-hidden
          rounded-xl
          border
          border-slate-200
          bg-white
          p-2
          shadow-[0_2px_10px_rgba(15,23,42,0.035)]
        "
      >
        {/* HEADER */}

        <div className="mb-2 flex items-center justify-between px-1 py-1">
          <button
            type="button"
            onClick={() => {
              setStatusOpen(!statusOpen);
              setPriorityOpen(!priorityOpen);
            }}
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 transition-colors hover:text-[#2E3192]"
          >
            FILTERS
            <ChevronDown size={12} />
          </button>

          {hasActiveFilters && (
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[8px] font-semibold text-[#2E3192]">
              Active
            </span>
          )}
        </div>

        {/* STATUS SECTION */}

        <div className="border-t border-slate-100 pt-2">
          <button
            type="button"
            onClick={() => setStatusOpen(!statusOpen)}
            className="mb-1 flex w-full items-center gap-1.5 px-1 py-1 text-[9px] font-semibold uppercase tracking-wide text-slate-400 hover:text-slate-600"
          >
            {statusOpen ? (
              <ChevronDown size={12} />
            ) : (
              <ChevronRight size={12} />
            )}

            STATUS
          </button>

          {statusOpen && (
            <div className="space-y-0.5">
              {STATUS_OPTIONS.map((option) =>
                renderFilterRow({
                  label: option.label,
                  selected: value.status === option.value,
                  icon: option.icon,
                  iconClass: option.iconClass,
                  onClick: () =>
                    handleStatusChange(option.value),
                })
              )}
            </div>
          )}
        </div>

        {/* PRIORITY SECTION */}

        <div className="mt-2 border-t border-slate-100 pt-2">
          <button
            type="button"
            onClick={() => setPriorityOpen(!priorityOpen)}
            className="mb-1 flex w-full items-center gap-1.5 px-1 py-1 text-[9px] font-semibold uppercase tracking-wide text-slate-400 hover:text-slate-600"
          >
            {priorityOpen ? (
              <ChevronDown size={12} />
            ) : (
              <ChevronRight size={12} />
            )}

            PRIORITY
          </button>

          {priorityOpen && (
            <div className="space-y-0.5">
              {PRIORITY_OPTIONS.map((option) =>
                renderFilterRow({
                  label: option.label,
                  selected: value.priority === option.value,
                  icon: option.icon,
                  iconClass: option.iconClass,
                  onClick: () =>
                    handlePriorityChange(option.value),
                })
              )}
            </div>
          )}
        </div>

        {/* RESET */}

        {hasActiveFilters && (
          <div className="mt-2 border-t border-slate-100 pt-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="
                flex
                h-8
                w-full
                items-center
                justify-center
                gap-1.5
                rounded-lg
                text-[10px]
                font-semibold
                text-slate-500
                transition-all
                hover:bg-indigo-50
                hover:text-[#2E3192]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <RotateCcw size={12} />
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
