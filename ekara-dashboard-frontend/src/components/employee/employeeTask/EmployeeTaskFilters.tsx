
"use client";

import {
  RotateCcw,
  SlidersHorizontal,
  Search,
  X,
} from "lucide-react";

import type {
  EmployeeTaskStatus,
  EmployeeTaskPriority,
} from "@/src/types/employee/employeeTask.types";

/* =========================================================
   TYPES
========================================================= */

export type EmployeeTaskStatusFilter =
  | "ALL"
  | EmployeeTaskStatus;

export type EmployeeTaskPriorityFilter =
  | "ALL"
  | EmployeeTaskPriority;

export interface EmployeeTaskFiltersValue {
  search: string;
  status: EmployeeTaskStatusFilter;
  priority: EmployeeTaskPriorityFilter;
}

/* =========================================================
   DEFAULT FILTERS
========================================================= */

export const DEFAULT_EMPLOYEE_TASK_FILTERS: EmployeeTaskFiltersValue = {
  search: "",
  status: "ALL",
  priority: "ALL",
};

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskFiltersProps {
  value: EmployeeTaskFiltersValue;
  onChange: (value: EmployeeTaskFiltersValue) => void;
  loading?: boolean;
}

/* =========================================================
   OPTIONS
========================================================= */

const STATUS_OPTIONS: {
  label: string;
  value: EmployeeTaskStatusFilter;
}[] = [
  { label: "All Statuses", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Overdue", value: "OVERDUE" },
  { label: "Cancelled", value: "CANCELLED" },
];

const PRIORITY_OPTIONS: {
  label: string;
  value: EmployeeTaskPriorityFilter;
}[] = [
  { label: "All Priorities", value: "ALL" },
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
  { label: "Urgent", value: "URGENT" },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskFilters({
  value,
  onChange,
  loading = false,
}: EmployeeTaskFiltersProps) {
  /* ========================= ACTIVE FILTER CHECK ========================= */

  const hasActiveFilters =
    value.search.trim() !== "" ||
    value.status !== "ALL" ||
    value.priority !== "ALL";

  /* ========================= HANDLERS ========================= */

  const handleSearchChange = (search: string) => {
    onChange({
      ...value,
      search,
    });
  };

  const handleStatusChange = (
    status: EmployeeTaskStatusFilter
  ) => {
    onChange({
      ...value,
      status,
    });
  };

  const handlePriorityChange = (
    priority: EmployeeTaskPriorityFilter
  ) => {
    onChange({
      ...value,
      priority,
    });
  };

  const handleReset = () => {
    onChange({
      ...DEFAULT_EMPLOYEE_TASK_FILTERS,
    });
  };

  /* ========================= RENDER ========================= */

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

      {/* ========================= HEADER ========================= */}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E3192]/[0.07] text-[#2E3192]">
            <SlidersHorizontal size={15} />
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-800">
              Filter Tasks
            </h3>

            <p className="mt-0.5 text-[10px] text-slate-400">
              Search and organize your tasks
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#2E3192]/[0.07] px-2.5 py-1 text-[10px] font-semibold text-[#2E3192]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2E3192]" />
            Filters Active
          </span>
        )}
      </div>

      {/* ========================= FILTER FIELDS ========================= */}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

        {/* ========================= SEARCH ========================= */}

        <div className="space-y-1.5">
          <label
            htmlFor="employee-task-search"
            className="block text-[11px] font-semibold text-slate-600"
          >
            Search Tasks
          </label>

          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="employee-task-search"
              type="text"
              value={value.search}
              placeholder="Search by task title..."
              disabled={loading}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
              className="h-9 w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-9 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
            />

            {value.search && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                disabled={loading}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700 disabled:cursor-not-allowed"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* ========================= STATUS ========================= */}

        <div className="space-y-1.5">
          <label
            htmlFor="employee-task-status-filter"
            className="block text-[11px] font-semibold text-slate-600"
          >
            Status
          </label>

          <select
            id="employee-task-status-filter"
            value={value.status}
            disabled={loading}
            onChange={(event) =>
              handleStatusChange(
                event.target.value as EmployeeTaskStatusFilter
              )
            }
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
          >
            {STATUS_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* ========================= PRIORITY ========================= */}

        <div className="space-y-1.5">
          <label
            htmlFor="employee-task-priority-filter"
            className="block text-[11px] font-semibold text-slate-600"
          >
            Priority
          </label>

          <select
            id="employee-task-priority-filter"
            value={value.priority}
            disabled={loading}
            onChange={(event) =>
              handlePriorityChange(
                event.target.value as EmployeeTaskPriorityFilter
              )
            }
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* ========================= ACTIONS ========================= */}

      {hasActiveFilters && (
        <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-600 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/[0.04] hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw size={13} />
            Reset Filters
          </button>
        </div>
      )}

    </div>
  );
}
