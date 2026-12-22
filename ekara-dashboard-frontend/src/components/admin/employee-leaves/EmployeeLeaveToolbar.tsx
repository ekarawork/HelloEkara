
"use client";

import {
  Search,
  RotateCcw,
  Filter,
  X,
} from "lucide-react";

import type {
  EmployeeLeaveStatus,
  EmployeeLeaveType,
} from "@/src/types/admin/employeeLeave.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveToolbarProps {
  search: string;
  status: EmployeeLeaveStatus | "ALL";
  type: EmployeeLeaveType | "ALL";

  isLoading?: boolean;

  onSearchChange: (value: string) => void;
  onStatusChange: (
    value: EmployeeLeaveStatus | "ALL"
  ) => void;
  onTypeChange: (
    value: EmployeeLeaveType | "ALL"
  ) => void;

  onRefresh: () => void;
}

/* =========================================================
   CONSTANTS
========================================================= */

const STATUS_OPTIONS = [
  { label: "All Status", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Cancelled", value: "CANCELLED" },
] as const;

const TYPE_OPTIONS = [
  { label: "All Types", value: "ALL" },
  { label: "Casual Leave", value: "CASUAL" },
  { label: "Sick Leave", value: "SICK" },
  { label: "Earned Leave", value: "EARNED" },
  { label: "Unpaid Leave", value: "UNPAID" },
  { label: "Emergency Leave", value: "EMERGENCY" },
  { label: "Other", value: "OTHER" },
] as const;

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveToolbar({
  search,
  status,
  type,
  isLoading = false,
  onSearchChange,
  onStatusChange,
  onTypeChange,
  onRefresh,
}: EmployeeLeaveToolbarProps) {

  /* =======================================================
     FILTER CHECK
  ======================================================= */

  const hasActiveFilters =
    search.trim() !== "" ||
    status !== "ALL" ||
    type !== "ALL";

  const clearFilters = () => {
    onSearchChange("");
    onStatusChange("ALL");
    onTypeChange("ALL");
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:p-4">

      {/* HEADER */}

      <div className="mb-3 flex items-center justify-between gap-3">

        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
            <Filter
              size={16}
              className="text-indigo-600"
            />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Leave Requests
            </h3>

            <p className="text-[11px] text-slate-500">
              Search and filter employee leaves
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw
            size={14}
            className={isLoading ? "animate-spin" : ""}
          />

          <span className="hidden sm:inline">
            Refresh
          </span>
        </button>

      </div>

      {/* FILTERS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_minmax(160px,1fr)_minmax(160px,1fr)_auto]">

        {/* SEARCH */}

        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            placeholder="Search employee or reason..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50"
          />

          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* STATUS FILTER */}

        <select
          value={status}
          onChange={(event) =>
            onStatusChange(
              event.target.value as EmployeeLeaveStatus | "ALL"
            )
          }
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50"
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

        {/* TYPE FILTER */}

        <select
          value={type}
          onChange={(event) =>
            onTypeChange(
              event.target.value as EmployeeLeaveType | "ALL"
            )
          }
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50"
        >
          {TYPE_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>

        {/* CLEAR FILTERS */}

        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={14} />
          Clear Filters
        </button>

      </div>

    </div>
  );
}
