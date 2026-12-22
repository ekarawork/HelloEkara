
"use client";

import {
  Eye,
  Clock3,
  CalendarCheck,
  CalendarX,
  Users,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import type {
  AdminAttendanceStatus,
  AdminAttendanceTableRecord,
} from "@/src/types/admin/attendance.types";

interface AdminAttendanceTableProps {
  records?: AdminAttendanceTableRecord[];
  isLoading?: boolean;
  onViewDetails?: (record: AdminAttendanceTableRecord) => void;
  onRefresh?: () => void;
}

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
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dot: "bg-emerald-500",
  },

  COMPLETED: {
    label: "Completed",
    className: "bg-blue-50 text-blue-700 ring-blue-600/20",
    dot: "bg-blue-500",
  },

  ABSENT: {
    label: "Absent",
    className: "bg-rose-50 text-rose-700 ring-rose-600/20",
    dot: "bg-rose-500",
  },

  LEAVE: {
    label: "On Leave",
    className: "bg-violet-50 text-violet-700 ring-violet-600/20",
    dot: "bg-violet-500",
  },

  HALF_DAY_LEAVE: {
    label: "Half Day Leave",
    className: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dot: "bg-amber-500",
  },

  PARTIAL_LEAVE: {
    label: "Partial Leave",
    className: "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
    dot: "bg-cyan-500",
  },
};

/* =========================================================
   FORMAT HELPERS
========================================================= */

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

function formatWorkingTime(seconds = 0) {
  const safeSeconds = Math.max(0, seconds);

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  return `${String(hours).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getInitials(firstName?: string, lastName?: string) {
  return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`
    .toUpperCase() || "E";
}

function formatLeaveType(value?: string) {
  if (!value) return "Leave";

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatHalfDaySession(value?: string | null) {
  if (value === "FIRST_HALF") return "First Half";
  if (value === "SECOND_HALF") return "Second Half";

  return "";
}

/* =========================================================
   LOADING ROW
========================================================= */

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

export default function AdminAttendanceTable({
  records = [],
  isLoading = false,
  onViewDetails,
  onRefresh,
}: AdminAttendanceTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
            <CalendarCheck size={18} />
          </div>

          <div>
            <h2 className="text-base font-bold text-gray-900">
              Employee Attendance
            </h2>

            <p className="mt-0.5 text-xs text-gray-500">
              Daily attendance, approved leaves and working sessions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600">
            {isLoading ? "Loading..." : `${records.length} Records`}
          </span>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading || !onRefresh}
            aria-label="Refresh attendance"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/5 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/80">
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Employee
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
                Sessions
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
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400">
                    <CalendarX size={23} />
                  </div>

                  <h3 className="mt-3 text-sm font-semibold text-gray-800">
                    No attendance records found
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    No employee attendance records are available for the selected filters.
                  </p>

                  {onRefresh && (
                    <button
                      type="button"
                      onClick={onRefresh}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2E3192]/5 px-3 py-2 text-xs font-semibold text-[#2E3192] transition hover:bg-[#2E3192]/10"
                    >
                      <RefreshCw size={13} />
                      Refresh Records
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              records.map((record) => {
                const employee = record.employee;
                const status = STATUS_CONFIG[record.status];

                const fullName = `${employee.first_name || ""} ${
                  employee.last_name || ""
                }`.trim();

                const isLeave =
                  record.status === "LEAVE" ||
                  record.status === "HALF_DAY_LEAVE" ||
                  record.status === "PARTIAL_LEAVE";

                const canViewDetails =
                  Boolean(record.uuid || record.employee_uuid || employee.uuid);

                return (
                  <tr
                    key={`${record.employee_uuid || employee.id}-${record.attendance_date || record.id}`}
                    className="transition-colors hover:bg-[#2E3192]/[0.025]"
                  >
                    {/* Employee */}
                    <td className="px-5 py-4">
                      <div className="flex min-w-[220px] items-center gap-3">
                        {employee.profile_image ? (
                          <img
                            src={employee.profile_image}
                            alt={fullName || "Employee"}
                            className="h-10 w-10 shrink-0 rounded-full border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2E3192]/10 text-xs font-bold text-[#2E3192]">
                            {getInitials(
                              employee.first_name,
                              employee.last_name
                            )}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-800">
                            {fullName || "Unknown Employee"}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {employee.employee_code || "—"}
                          </p>

                          {employee.email && (
                            <p className="mt-0.5 truncate text-xs text-gray-400">
                              {employee.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Check In */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Clock3 size={15} className="text-emerald-600" />
                        {formatTime(record.first_check_in_at)}
                      </div>
                    </td>

                    {/* Check Out */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Clock3 size={15} className="text-rose-500" />
                        {formatTime(record.last_check_out_at)}
                      </div>
                    </td>

                    {/* Working Hours */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold tabular-nums text-gray-800">
                        {formatWorkingTime(record.total_working_seconds)}
                      </p>
                    </td>

                    {/* Sessions */}
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                        <Clock3 size={13} />
                        {record.sessions?.length || 0} Sessions
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${status.className}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                          />
                          {status.label}
                        </span>

                        {isLeave && record.leave && (
                          <span className="text-[11px] text-gray-500">
                            {formatLeaveType(record.leave.leave_type)}
                            {record.leave.duration_type === "HALF_DAY" &&
                              ` · ${formatHalfDaySession(record.leave.half_day_session)}`}
                            {record.leave.duration_type === "HOURLY" &&
                              ` · ${record.leave.hours ?? 0} hrs`}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (!canViewDetails) return;
                          onViewDetails?.(record);
                        }}
                        disabled={!onViewDetails || !canViewDetails}
                        title={
                          !canViewDetails
                            ? "Employee details are unavailable"
                            : "View attendance details"
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3192]/20 bg-[#2E3192]/5 px-3 py-2 text-xs font-semibold text-[#2E3192] transition hover:bg-[#2E3192] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Eye size={14} />
                        View Details
                        <ArrowUpRight size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {!isLoading && records.length > 0 && (
        <div className="flex flex-col justify-between gap-2 border-t border-gray-100 bg-gray-50/50 px-5 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            Showing {records.length} attendance records
          </p>

          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Users size={14} />
            Employee attendance overview
          </div>
        </div>
      )}
    </div>
  );
}
