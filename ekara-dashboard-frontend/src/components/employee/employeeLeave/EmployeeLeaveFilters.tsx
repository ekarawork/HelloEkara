
"use client";

import {
  Filter,
  RotateCcw,
} from "lucide-react";

import type {
  EmployeeLeaveType,
  EmployeeLeaveDurationType,
  EmployeeLeaveStatus,
  EmployeeLeaveDashboardQuery,
} from "@/src/types/employee/employeeLeave.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveFiltersProps {
  filters: EmployeeLeaveDashboardQuery;

  onFilterChange: (
    filters: EmployeeLeaveDashboardQuery
  ) => void;

  onClearFilters: () => void;
}

/* =========================================================
   FILTER OPTIONS
========================================================= */

const leaveTypeOptions: {
  label: string;
  value: EmployeeLeaveType;
}[] = [
  { label: "Casual Leave", value: "CASUAL" },
  { label: "Sick Leave", value: "SICK" },
  { label: "Earned Leave", value: "EARNED" },
  { label: "Unpaid Leave", value: "UNPAID" },
  { label: "Emergency Leave", value: "EMERGENCY" },
  { label: "Other", value: "OTHER" },
];

const durationOptions: {
  label: string;
  value: EmployeeLeaveDurationType;
}[] = [
  { label: "Full Day", value: "FULL_DAY" },
  { label: "Half Day", value: "HALF_DAY" },
  { label: "Hourly", value: "HOURLY" },
];

const statusOptions: {
  label: string;
  value: EmployeeLeaveStatus;
}[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Cancelled", value: "CANCELLED" },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveFilters({
  filters,
  onFilterChange,
  onClearFilters,
}: EmployeeLeaveFiltersProps) {

  /* =======================================================
     UPDATE FILTER
  ======================================================= */

  const updateFilter = (
    key: keyof EmployeeLeaveDashboardQuery,
    value: string
  ) => {
    onFilterChange({
      ...filters,
      [key]: value || undefined,
    });
  };

  /* =======================================================
     ACTIVE FILTER CHECK
  ======================================================= */

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== undefined && value !== ""
  );

  /* =======================================================
     INPUT STYLES
  ======================================================= */

const inputClassName =
  "h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition-all focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10";
  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">

      {/* HEADER */}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
            <Filter
              size={16}
              className="text-[#2E3192]"
            />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Filter Leave Requests
            </h3>

            <p className="text-[11px] text-slate-400">
              Find leave requests using filters
            </p>
          </div>
        </div>

        {/* CLEAR FILTERS */}

        <button
          type="button"
          onClick={onClearFilters}
          disabled={!hasActiveFilters}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={13} />
          Clear Filters
        </button>
      </div>

      {/* FILTER FIELDS */}

      <div className="grid grid-cols-1 gap-3">

        {/* LEAVE TYPE */}

        <div>
          <label
            htmlFor="leave-type-filter"
            className="mb-1.5 block text-[11px] font-semibold text-slate-500"
          >
            Leave Type
          </label>

          <select
            id="leave-type-filter"
            value={filters.leave_type || ""}
            onChange={(event) =>
              updateFilter("leave_type", event.target.value)
            }
            className={inputClassName}
          >
            <option value="">All Leave Types</option>

            {leaveTypeOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* DURATION */}

        <div>
          <label
            htmlFor="leave-duration-filter"
            className="mb-1.5 block text-[11px] font-semibold text-slate-500"
          >
            Duration
          </label>

          <select
            id="leave-duration-filter"
            value={filters.duration_type || ""}
            onChange={(event) =>
              updateFilter("duration_type", event.target.value)
            }
            className={inputClassName}
          >
            <option value="">All Durations</option>

            {durationOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* STATUS */}

        <div>
          <label
            htmlFor="leave-status-filter"
            className="mb-1.5 block text-[11px] font-semibold text-slate-500"
          >
            Status
          </label>

          <select
            id="leave-status-filter"
            value={filters.status || ""}
            onChange={(event) =>
              updateFilter("status", event.target.value)
            }
            className={inputClassName}
          >
            <option value="">All Statuses</option>

            {statusOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* START DATE */}

        <div>
          <label
            htmlFor="leave-start-date-filter"
            className="mb-1.5 block text-[11px] font-semibold text-slate-500"
          >
            From Date
          </label>

          <input
            id="leave-start-date-filter"
            type="date"
            value={filters.start_date || ""}
            max={filters.end_date || undefined}
            onChange={(event) =>
              updateFilter("start_date", event.target.value)
            }
            className={inputClassName}
          />
        </div>

        {/* END DATE */}

        <div>
          <label
            htmlFor="leave-end-date-filter"
            className="mb-1.5 block text-[11px] font-semibold text-slate-500"
          >
            To Date
          </label>

          <input
            id="leave-end-date-filter"
            type="date"
            value={filters.end_date || ""}
            min={filters.start_date || undefined}
            onChange={(event) =>
              updateFilter("end_date", event.target.value)
            }
            className={inputClassName}
          />
        </div>

      </div>
    </div>
  );
}
