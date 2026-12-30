
"use client";

import { useState } from "react";
import { Poppins } from "next/font/google";

import {
  RotateCcw,
  SlidersHorizontal,
  Search,
  X,
  ChevronDown,
  Check,
} from "lucide-react";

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
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "OVERDUE"
  | "CANCELLED";

export type EmployeeTaskPriorityFilter =
  | "ALL"
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

export interface EmployeeTaskFiltersValue {
  search: string;
  status: EmployeeTaskStatusFilter;
  priority: EmployeeTaskPriorityFilter;
}

export const DEFAULT_EMPLOYEE_TASK_FILTERS: EmployeeTaskFiltersValue = {
  search: "",
  status: "ALL",
  priority: "ALL",
};

interface EmployeeTaskFiltersProps {
  value: EmployeeTaskFiltersValue;
  onChange: (value: EmployeeTaskFiltersValue) => void;
  loading?: boolean;
}

/* =========================================================
   OPTIONS
========================================================= */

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
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);

  const hasActiveFilters =
    value.search.trim() !== "" ||
    value.priority !== "ALL";

  const handleSearchChange = (search: string) => {
    onChange({
      ...value,
      search,
      status: "ALL",
    });
  };

  const handlePriorityChange = (
    priority: EmployeeTaskPriorityFilter
  ) => {
    onChange({
      ...value,
      priority,
      status: "ALL",
    });

    setIsPriorityOpen(false);
  };

  const handleReset = () => {
    onChange({
      ...DEFAULT_EMPLOYEE_TASK_FILTERS,
    });

    setIsPriorityOpen(false);
  };

  const selectedPriority =
    PRIORITY_OPTIONS.find(
      (option) => option.value === value.priority
    )?.label || "All Priorities";

  return (
    <section className={`${poppins.className} w-full`}>
      <div className="relative overflow-visible rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-5 lg:p-6">

        {/* TOP ACCENT */}

        <div className="absolute left-0 top-0 h-[3px] w-full rounded-t-2xl bg-gradient-to-r from-slate-400 via-slate-300 to-slate-100" />

        {/* HEADER */}

        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
              <SlidersHorizontal size={19} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Filter Tasks
              </h3>

              <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                Search and filter tasks across all board columns.
              </p>
            </div>
          </div>

          {hasActiveFilters && (
            <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
              Filters Active
            </span>
          )}
        </div>

        {/* SEARCH + PRIORITY */}

        <div className="relative mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 md:grid-cols-2">

          {/* SEARCH */}

          <div className="group/search relative min-w-0">
            <label
              htmlFor="employee-task-search"
              className="mb-1.5 block text-[11px] font-semibold text-slate-600"
            >
              Search Tasks
            </label>

            <Search
              size={16}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3.5 top-[42px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within/search:text-slate-700"
            />

            <input
              id="employee-task-search"
              type="text"
              value={value.search}
              placeholder="Search by task title..."
              autoComplete="off"
              disabled={loading}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-10 text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-400 focus:bg-white focus:ring-[3px] focus:ring-slate-200/70 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            />

            {value.search && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                disabled={loading}
                aria-label="Clear search"
                className="absolute right-3 top-[42px] -translate-y-1/2 text-slate-400 transition hover:text-slate-700 disabled:cursor-not-allowed"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* PRIORITY */}

          <div className="relative min-w-0">
            <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
              Priority
            </label>

            <button
              type="button"
              disabled={loading}
              onClick={() => setIsPriorityOpen((previous) => !previous)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setIsPriorityOpen(false);
                }
              }}
              aria-label="Filter by priority"
              aria-haspopup="listbox"
              aria-expanded={isPriorityOpen}
              className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-4 text-left text-xs font-semibold outline-none transition-all disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm ${
                isPriorityOpen
                  ? "border-slate-400 bg-white ring-[3px] ring-slate-200/70"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <span className="truncate text-slate-600">
                {selectedPriority}
              </span>

              <ChevronDown
                size={17}
                strokeWidth={1.8}
                className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                  isPriorityOpen ? "rotate-180 text-slate-700" : ""
                }`}
              />
            </button>

            {isPriorityOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close priority dropdown"
                  onClick={() => setIsPriorityOpen(false)}
                  className="fixed inset-0 z-30 cursor-default"
                />

                <div
                  role="listbox"
                  aria-label="Priority options"
                  className="absolute left-0 top-[calc(100%+10px)] z-[100] max-h-[300px] w-full min-w-[200px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
                >
                  {PRIORITY_OPTIONS.map((option) => {
                    const isSelected =
                      option.value === value.priority;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() =>
                          handlePriorityChange(option.value)
                        }
                        className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-xs font-semibold transition sm:text-sm ${
                          isSelected
                            ? "bg-slate-100 text-slate-900"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                          {isSelected && (
                            <Check
                              size={16}
                              strokeWidth={2.5}
                              className="text-slate-700"
                            />
                          )}
                        </span>

                        <span className="min-w-0 flex-1 truncate">
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* FOOTER ACTIONS */}

        <div className="relative mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400 sm:text-xs">
            <SlidersHorizontal size={14} strokeWidth={1.8} />
            <span>Filter tasks without hiding board columns</span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={14} strokeWidth={1.9} />
              Reset Filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
