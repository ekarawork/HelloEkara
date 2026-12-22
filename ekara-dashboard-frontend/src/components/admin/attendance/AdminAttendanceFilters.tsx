
"use client";

import {
  Search,
  CalendarDays,
  Filter,
  RotateCcw,
  ChevronDown,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

export type AdminAttendanceFilterStatus =
  | "ALL"
  | "WORKING"
  | "COMPLETED"
  | "ABSENT"
  | "LEAVE"
  | "HALF_DAY_LEAVE"
  | "PARTIAL_LEAVE";

interface AdminAttendanceFiltersProps {
  search?: string;
  selectedDate?: string;
  status?: AdminAttendanceFilterStatus;
  onSearchChange?: (value: string) => void;
  onDateChange?: (value: string) => void;
  onStatusChange?: (value: string) => void;
  onReset?: () => void;
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdminAttendanceFilters({
  search = "",
  selectedDate = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  }),
  status = "ALL",
  onSearchChange,
  onDateChange,
  onStatusChange,
  onReset,
}: AdminAttendanceFiltersProps) {
  const statuses: {
    label: string;
    value: AdminAttendanceFilterStatus;
  }[] = [
    { label: "All Status", value: "ALL" },
    { label: "Working", value: "WORKING" },
    { label: "Completed / Present", value: "COMPLETED" },
    { label: "Absent", value: "ABSENT" },
    { label: "Full Day Leave", value: "LEAVE" },
    { label: "Half Day Leave", value: "HALF_DAY_LEAVE" },
    { label: "Hourly Leave", value: "PARTIAL_LEAVE" },
  ];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
      {/* Header */}
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
            <Filter size={16} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-800">
              Attendance Filters
            </h3>

            <p className="text-xs text-gray-400">
              Search and filter employee attendance records
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!onReset}
          className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-gray-500 transition-colors hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RotateCcw size={13} />
          Reset Filters
        </button>
      </div>

      {/* Filter Fields */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {/* Search */}
        <div>
          <label
            htmlFor="attendance-search"
            className="mb-1.5 block text-xs font-semibold text-gray-600"
          >
            Search Employee
          </label>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="attendance-search"
              type="text"
              value={search}
              onChange={(event) =>
                onSearchChange?.(event.target.value)
              }
              placeholder="Name, email or employee code..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none transition-all placeholder:text-gray-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            />
          </div>
        </div>

        {/* Date */}
        <div>
          <label
            htmlFor="attendance-date"
            className="mb-1.5 block text-xs font-semibold text-gray-600"
          >
            Attendance Date
          </label>

          <div className="relative">
            <CalendarDays
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="attendance-date"
              type="date"
              value={selectedDate}
              onChange={(event) =>
                onDateChange?.(event.target.value)
              }
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none transition-all focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            />
          </div>
        </div>

        {/* Status */}
        <div>
          <label
            htmlFor="attendance-status"
            className="mb-1.5 block text-xs font-semibold text-gray-600"
          >
            Attendance Status
          </label>

          <div className="relative">
            <select
              id="attendance-status"
              value={status}
              onChange={(event) =>
                onStatusChange?.(event.target.value)
              }
              className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 pr-9 text-sm text-gray-700 outline-none transition-all focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            >
              {statuses.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
