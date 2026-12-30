
"use client";

import { Poppins } from "next/font/google";

import {
  Eye,
  Clock3,
  CalendarCheck,
  CalendarX,
  Users,
  ArrowUpRight,
  RefreshCw,
  Timer,
  UserRound,
} from "lucide-react";

import type {
  AdminAttendanceStatus,
  AdminAttendanceTableRecord,
} from "@/src/types/admin/attendance.types";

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

interface AdminAttendanceTableProps {
  records?: AdminAttendanceTableRecord[];
  isLoading?: boolean;
  onViewDetails?: (record: AdminAttendanceTableRecord) => void;
  onRefresh?: () => void;
}

/* =========================================================
   STATUS CONFIGURATION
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
        <td key={index} className="px-4 py-5 sm:px-5">
          <div className="h-4 w-full max-w-28 rounded-md bg-slate-100" />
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
    <section className={`${poppins.className} w-full`}>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]">

        {/* =====================================================
            TABLE HEADER
        ===================================================== */}

        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">

          {/* TITLE */}

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
              <CalendarCheck
                size={20}
                strokeWidth={1.8}
              />
            </div>

            <div className="min-w-0">

              <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Employee Attendance
              </h2>

              <p className="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-xs">
                Daily attendance, approved leaves and working sessions
              </p>

            </div>

          </div>

          {/* HEADER ACTIONS */}

          <div className="flex items-center gap-2">

            <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 text-[11px] font-semibold text-slate-600">
              <Users
                size={14}
                className="text-[#2E3192]"
              />

              {isLoading ? "Loading..." : `${records.length} Records`}
            </span>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading || !onRefresh}
              aria-label="Refresh attendance"
              title="Refresh attendance"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-[#2E3192] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={isLoading ? "animate-spin" : ""}
              />
            </button>

          </div>

        </div>

        {/* =====================================================
            TABLE
        ===================================================== */}

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1050px] text-left">

            {/* TABLE HEAD */}

            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">

                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.07em] text-slate-500 sm:px-5">
                  Employee
                </th>

                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.07em] text-slate-500">
                  Check In
                </th>

                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.07em] text-slate-500">
                  Check Out
                </th>

                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.07em] text-slate-500">
                  Working Hours
                </th>

                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.07em] text-slate-500">
                  Sessions
                </th>

                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.07em] text-slate-500">
                  Status
                </th>

                <th className="px-4 py-3.5 text-right text-[10px] font-bold uppercase tracking-[0.07em] text-slate-500">
                  Action
                </th>

              </tr>
            </thead>

            {/* TABLE BODY */}

            <tbody className="divide-y divide-slate-100">

              {isLoading ? (

                Array.from({ length: 5 }).map((_, index) => (
                  <LoadingRow key={index} />
                ))

              ) : records.length === 0 ? (

                /* =================================================
                   EMPTY STATE
                ================================================= */

                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#2E3192]">
                      <CalendarX size={25} strokeWidth={1.7} />
                    </div>

                    <h3 className="mt-4 text-sm font-bold text-slate-800">
                      No attendance records found
                    </h3>

                    <p className="mx-auto mt-1.5 max-w-md text-[11px] leading-5 text-slate-500 sm:text-xs">
                      No employee attendance records are available for the selected filters.
                    </p>

                    {onRefresh && (
                      <button
                        type="button"
                        onClick={onRefresh}
                        className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl bg-[#2E3192]/5 px-4 text-[11px] font-semibold text-[#2E3192] transition-all hover:bg-[#2E3192]/10 active:scale-[0.98]"
                      >
                        <RefreshCw size={13} />
                        Refresh Records
                      </button>
                    )}

                  </td>
                </tr>

              ) : (

                /* =================================================
                   ATTENDANCE RECORDS
                ================================================= */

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
                      className="group transition-colors duration-200 hover:bg-indigo-50/30"
                    >

                      {/* EMPLOYEE */}

                      <td className="px-4 py-4 sm:px-5">

                        <div className="flex min-w-[220px] items-center gap-3">

                          {employee.profile_image ? (

                            <img
                              src={employee.profile_image}
                              alt={fullName || "Employee"}
                              className="h-10 w-10 shrink-0 rounded-xl border border-slate-100 object-cover"
                            />

                          ) : (

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-xs font-bold text-[#2E3192]">
                              {getInitials(
                                employee.first_name,
                                employee.last_name
                              )}
                            </div>

                          )}

                          <div className="min-w-0">

                            <p className="truncate text-xs font-bold text-slate-800 sm:text-[13px]">
                              {fullName || "Unknown Employee"}
                            </p>

                            <p className="mt-0.5 truncate text-[10px] font-medium text-slate-500">
                              {employee.employee_code || "—"}
                            </p>

                            {employee.email && (
                              <p className="mt-0.5 truncate text-[10px] text-slate-400">
                                {employee.email}
                              </p>
                            )}

                          </div>

                        </div>

                      </td>

                      {/* CHECK IN */}

                      <td className="px-4 py-4">

                        <div className="inline-flex items-center gap-2 text-xs font-semibold tabular-nums text-slate-700">

                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                            <Clock3 size={14} />
                          </span>

                          {formatTime(record.first_check_in_at)}

                        </div>

                      </td>

                      {/* CHECK OUT */}

                      <td className="px-4 py-4">

                        <div className="inline-flex items-center gap-2 text-xs font-semibold tabular-nums text-slate-700">

                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                            <Clock3 size={14} />
                          </span>

                          {formatTime(record.last_check_out_at)}

                        </div>

                      </td>

                      {/* WORKING HOURS */}

                      <td className="px-4 py-4">

                        <div className="inline-flex items-center gap-2">

                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                            <Timer size={14} />
                          </span>

                          <p className="text-xs font-bold tabular-nums text-slate-800">
                            {formatWorkingTime(record.total_working_seconds)}
                          </p>

                        </div>

                      </td>

                      {/* SESSIONS */}

                      <td className="px-4 py-4">

                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[10px] font-semibold text-slate-600">
                          <Clock3
                            size={12}
                            className="text-slate-400"
                          />

                          {record.sessions?.length || 0} Sessions
                        </span>

                      </td>

                      {/* STATUS */}

                      <td className="px-4 py-4">

                        <div className="flex flex-col items-start gap-1.5">

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${status.className}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                            />

                            {status.label}
                          </span>

                          {isLeave && record.leave && (
                            <span className="text-[10px] font-medium text-slate-500">
                              {formatLeaveType(record.leave.leave_type)}

                              {record.leave.duration_type === "HALF_DAY" &&
                                ` · ${formatHalfDaySession(record.leave.half_day_session)}`}

                              {record.leave.duration_type === "HOURLY" &&
                                ` · ${record.leave.hours ?? 0} hrs`}
                            </span>
                          )}

                        </div>

                      </td>

                      {/* ACTION */}

                      <td className="px-4 py-4 text-right">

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
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 text-[10px] font-bold text-[#2E3192] transition-all duration-200 hover:border-[#2E3192] hover:bg-[#2E3192] hover:text-white active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Eye size={13} />

                          View Details

                          <ArrowUpRight size={12} />

                        </button>

                      </td>

                    </tr>
                  );
                })

              )}

            </tbody>

          </table>

        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        {!isLoading && records.length > 0 && (

          <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:flex-row sm:items-center sm:px-5">

            <p className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
              Showing{" "}
              <span className="font-bold text-slate-700">
                {records.length}
              </span>{" "}
              attendance records
            </p>

            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-400 sm:text-[11px]">
              <UserRound size={13} />
              Employee attendance overview
            </div>

          </div>

        )}

      </div>
    </section>
  );
}
