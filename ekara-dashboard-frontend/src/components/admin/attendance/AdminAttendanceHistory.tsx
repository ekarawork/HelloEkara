
"use client";

import { useEffect, useMemo, useState } from "react";

import {
  History,
  Search,
  Clock3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  CalendarX,
  RotateCcw,
} from "lucide-react";
import type {
  AdminAttendanceStatus,
  AdminAttendanceLeave,
  AdminAttendanceHistoryRecord,
} from "@/src/types/admin/attendance.types";
/* =========================================================
   TYPES
========================================================= */

export type AdminAttendanceHistoryStatus =
  | "WORKING"
  | "COMPLETED"
  | "ABSENT"
  | "LEAVE"
  | "HALF_DAY_LEAVE"
  | "PARTIAL_LEAVE";

export interface AdminAttendanceHistoryLeave {
  id: number;
  uuid?: string;
  leave_type:
    | "CASUAL"
    | "SICK"
    | "EARNED"
    | "UNPAID"
    | "EMERGENCY"
    | "OTHER";
  duration_type: "FULL_DAY" | "HALF_DAY" | "HOURLY";
  start_date: string;
  end_date: string;
  half_day_session?: "FIRST_HALF" | "SECOND_HALF" | null;
  start_time?: string | null;
  end_time?: string | null;
  hours?: number | null;
  total_days?: number | null;
  status?: "APPROVED";
  approved_at?: string | null;
}

interface AdminAttendanceHistoryProps {
  records: AdminAttendanceHistoryRecord[];
  loading?: boolean;
  onViewDetails?: (record: AdminAttendanceHistoryRecord) => void;
}

const ITEMS_PER_PAGE = 8;

/* =========================================================
   STATUS CONFIG
========================================================= */

const STATUS_CONFIG: Record<
  AdminAttendanceStatus,
  {
    label: string;
    className: string;
    dot: string;
  }
> = {
  WORKING: {
    label: "Working",
    className: "bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },

  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },

  ABSENT: {
    label: "Absent",
    className: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },

  LEAVE: {
    label: "Full Day Leave",
    className: "bg-purple-50 text-purple-700",
    dot: "bg-purple-500",
  },

  HALF_DAY_LEAVE: {
    label: "Half Day Leave",
    className: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },

  PARTIAL_LEAVE: {
    label: "Hourly Leave",
    className: "bg-cyan-50 text-cyan-700",
    dot: "bg-cyan-500",
  },
};

/* =========================================================
   HELPERS
========================================================= */

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(`${value.slice(0, 10)}T12:00:00+05:30`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function formatTime(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}

function formatDuration(seconds = 0) {
  const safeSeconds = Math.max(0, seconds);

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  return `${String(hours).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getInitials(firstName = "", lastName = "") {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "E";
}

function formatLeaveType(value?: string) {
  if (!value) return "—";

  return value
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
}

function formatLeaveDuration(leave?: AdminAttendanceLeave | null) {
  if (!leave) return "—";

  if (leave.duration_type === "FULL_DAY") {
    return "Full Day";
  }

  if (leave.duration_type === "HALF_DAY") {
    const session =
      leave.half_day_session === "FIRST_HALF"
        ? "First Half"
        : leave.half_day_session === "SECOND_HALF"
          ? "Second Half"
          : "";

    return session ? `Half Day (${session})` : "Half Day";
  }

  if (leave.duration_type === "HOURLY") {
    return `${leave.hours ?? 0} Hours`;
  }

  return "—";
}

function LoadingRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 7 }).map((_, index) => (
        <td key={index} className="px-5 py-5">
          <div className="h-4 w-full max-w-28 rounded bg-gray-100" />
        </td>
      ))}
    </tr>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdminAttendanceHistory({
  records = [],
  loading: isLoading = false,
  onViewDetails,
}: AdminAttendanceHistoryProps) {
  const [search, setSearch] = useState("");

const [statusFilter, setStatusFilter] = useState<
  AdminAttendanceStatus | "ALL"
>("ALL");

  const [currentPage, setCurrentPage] = useState(1);

  /* =========================================================
     FILTER RECORDS
  ========================================================= */

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return records.filter((record) => {
      const employeeName = record.employee
        ? `${record.employee.first_name} ${record.employee.last_name}`
        : "";

      const employeeCode = record.employee?.employee_code || "";
      const employeeEmail = record.employee?.email || "";

      const searchMatch =
        !normalizedSearch ||
        employeeName.toLowerCase().includes(normalizedSearch) ||
        employeeCode.toLowerCase().includes(normalizedSearch) ||
        employeeEmail.toLowerCase().includes(normalizedSearch);

      const statusMatch =
        statusFilter === "ALL" ||
        record.status === statusFilter;

      return searchMatch && statusMatch;
    });
  }, [records, search, statusFilter]);

  /* =========================================================
     PAGINATION
  ========================================================= */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / ITEMS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRecords = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;

    return filteredRecords.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredRecords, safeCurrentPage]);

  useEffect(() => {
    setCurrentPage((previous) =>
      Math.min(previous, totalPages)
    );
  }, [totalPages]);

  /* =========================================================
     RESET FILTERS
  ========================================================= */

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  /* =========================================================
     SEARCH
  ========================================================= */

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  /* =========================================================
     STATUS FILTER
  ========================================================= */

const handleStatusChange = (value: string) => {
  setStatusFilter(value as AdminAttendanceStatus | "ALL");
  setCurrentPage(1);
};

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

      {/* Header */}

      <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
            <History size={20} />
          </div>

          <div>
            <h2 className="text-base font-bold text-gray-900">
              Attendance History
            </h2>

            <p className="mt-0.5 text-xs text-gray-500">
              Review employee attendance and approved leave records
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-[#2E3192]/5 px-3 py-2 text-xs font-semibold text-[#2E3192]">
            {isLoading
              ? "Loading..."
              : `${filteredRecords.length} Records`}
          </span>
        </div>
      </div>

      {/* Filters */}

      <div className="flex flex-col gap-3 border-b border-gray-100 bg-gray-50/40 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              handleSearch(event.target.value)
            }
            placeholder="Search employee name, email or code..."
            aria-label="Search attendance history"
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(event) =>
              handleStatusChange(event.target.value)
            }
            aria-label="Filter attendance history by status"
            className="h-10 min-w-[160px] rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
          >
            <option value="ALL">All Status</option>
            <option value="WORKING">Working</option>
            <option value="COMPLETED">Completed</option>
            <option value="ABSENT">Absent</option>
            <option value="LEAVE">Full Day Leave</option>
            <option value="HALF_DAY_LEAVE">Half Day Leave</option>
            <option value="PARTIAL_LEAVE">Hourly Leave</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-600 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/5 hover:text-[#2E3192]"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </div>

      {/* Table */}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/70">
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Employee
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Attendance Date
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Check In
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Check Out
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Working Hours
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Status
              </th>

              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <LoadingRow key={index} />
              ))
            ) : paginatedRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400">
                    <CalendarX size={23} />
                  </div>

                  <h3 className="mt-3 text-sm font-semibold text-gray-800">
                    No attendance history found
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Try changing your search or status filter.
                  </p>
                </td>
              </tr>
            ) : (
              paginatedRecords.map((record) => {
                const employee = record.employee;
                const status = STATUS_CONFIG[record.status];

                const isLeave = [
                  "LEAVE",
                  "HALF_DAY_LEAVE",
                  "PARTIAL_LEAVE",
                ].includes(record.status);

                const canViewDetails = Boolean(
  onViewDetails &&
  (
    record.uuid ||
    record.employee_uuid ||
    record.employee?.uuid ||
    record.employee?.id
  )
);

                return (
                  <tr
                    key={`${record.employee_uuid || record.employee?.id || record.id}-${record.attendance_date}`}
                    className="transition-colors hover:bg-[#2E3192]/[0.025]"
                  >
                    {/* Employee */}

                    <td className="px-5 py-4">
                      <div className="flex min-w-[200px] items-center gap-3">
                        {employee?.profile_image ? (
                          <img
                            src={employee.profile_image}
                            alt={`${employee.first_name} ${employee.last_name}`}
                            className="h-9 w-9 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2E3192]/10 text-xs font-bold text-[#2E3192]">
                            {getInitials(
                              employee?.first_name,
                              employee?.last_name
                            )}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-800">
                            {employee
                              ? `${employee.first_name} ${employee.last_name}`
                              : "Employee"}
                          </p>

                          <p className="mt-0.5 text-xs text-gray-400">
                            {employee?.employee_code || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Date */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <CalendarDays
                          size={15}
                          className="text-[#2E3192]"
                        />

                        {formatDate(record.attendance_date)}
                      </div>
                    </td>

                    {/* Check In */}

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {isLeave ? (
                        "—"
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3
                            size={14}
                            className="text-emerald-600"
                          />

                          {formatTime(record.first_check_in_at)}
                        </span>
                      )}
                    </td>

                    {/* Check Out */}

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {isLeave ? (
                        "—"
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3
                            size={14}
                            className="text-rose-500"
                          />

                          {formatTime(record.last_check_out_at)}
                        </span>
                      )}
                    </td>

                    {/* Duration */}

                    <td className="px-5 py-4">
                      {isLeave ? (
                        <div>
                          <span className="text-sm font-medium text-gray-700">
                            {formatLeaveDuration(record.leave)}
                          </span>

                          {record.leave?.leave_type && (
                            <p className="mt-1 text-xs text-gray-400">
                              {formatLeaveType(record.leave.leave_type)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm font-semibold tabular-nums text-gray-800">
                          {formatDuration(record.total_working_seconds)}
                        </span>
                      )}
                    </td>

                    {/* Status */}

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                        />

                        {status.label}
                      </span>
                    </td>

                    {/* Action */}

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        disabled={!canViewDetails}
                        onClick={() => {
                          if (!canViewDetails) return;
                          onViewDetails?.(record);
                        }}
                        title={
                          !canViewDetails
                            ? "Employee information is missing"
                            : "View details"
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3192]/20 bg-[#2E3192]/5 px-3 py-2 text-xs font-semibold text-[#2E3192] transition hover:bg-[#2E3192] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Eye size={14} />
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer / Pagination */}

      {!isLoading && (
        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 bg-gray-50/40 px-5 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            Showing{" "}
            {filteredRecords.length === 0
              ? 0
              : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}
            {" "}to{" "}
            {Math.min(
              safeCurrentPage * ITEMS_PER_PAGE,
              filteredRecords.length
            )}
            {" "}of {filteredRecords.length} records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeCurrentPage === 1}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.max(1, page - 1)
                )
              }
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:border-[#2E3192]/30 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="min-w-[75px] text-center text-xs font-medium text-gray-600">
              Page {safeCurrentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:border-[#2E3192]/30 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
