
"use client";

import {
  X,
  Mail,
  BriefcaseBusiness,
  Hash,
  CalendarDays,
  Clock3,
  LogIn,
  LogOut,
  Timer,
  Activity,
  CheckCircle2,
  CircleDot,
  CalendarCheck,
  CalendarClock,
  FileText,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

export type AdminEmployeeAttendanceStatus =
  | "WORKING"
  | "COMPLETED"
  | "ABSENT"
  | "LEAVE"
  | "HALF_DAY_LEAVE"
  | "PARTIAL_LEAVE";

export interface AdminEmployeeAttendanceSession {
  id: number;
  uuid?: string;
  check_in_at: string;
  check_out_at: string | null;
  working_seconds: number;
}

export interface AdminEmployeeAttendanceLeave {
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
  status: "APPROVED";
  approved_at?: string | null;
}

export interface AdminEmployeeAttendanceRecord {
  id: number;
  uuid: string;
  attendance_date: string;
  status: AdminEmployeeAttendanceStatus;
  total_working_seconds: number;
  first_check_in_at: string | null;
  last_check_out_at: string | null;
  sessions?: AdminEmployeeAttendanceSession[];
  leave?: AdminEmployeeAttendanceLeave | null;

  employee?: {
    id: number;
    uuid?: string;
    first_name: string;
    last_name: string;
    email?: string;
    employee_code?: string;
    designation?: string | null;
    department?: string | null;
    profile_image?: string | null;
  };
}

interface AdminEmployeeAttendanceDetailsProps {
  attendance: AdminEmployeeAttendanceRecord | null;
  isOpen: boolean;
  isLoading?: boolean;
  onClose: () => void;
}

/* =========================================================
   STATUS CONFIG
========================================================= */

const STATUS_CONFIG: Record<
  AdminEmployeeAttendanceStatus,
  {
    label: string;
    className: string;
    dot: string;
  }
> = {
  WORKING: {
    label: "Currently Working",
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
    className: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dot: "bg-amber-500",
  },
  HALF_DAY_LEAVE: {
    label: "Half Day Leave",
    className: "bg-orange-50 text-orange-700 ring-orange-600/20",
    dot: "bg-orange-500",
  },
  PARTIAL_LEAVE: {
    label: "Hourly Leave",
    className: "bg-violet-50 text-violet-700 ring-violet-600/20",
    dot: "bg-violet-500",
  },
};

/* =========================================================
   HELPERS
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

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(`${value.slice(0, 10)}T12:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDuration(seconds = 0) {
  const safeSeconds = Math.max(0, Number(seconds) || 0);

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = Math.floor(safeSeconds % 60);

  return `${String(hours).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getInitials(firstName = "", lastName = "") {
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`;

  return initials.toUpperCase() || "E";
}

function formatLeaveType(value?: string) {
  if (!value) return "—";

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatLeaveDuration(leave: AdminEmployeeAttendanceLeave) {
  if (leave.duration_type === "FULL_DAY") {
    return "Full Day";
  }

  if (leave.duration_type === "HALF_DAY") {
    return `Half Day${
      leave.half_day_session
        ? ` (${leave.half_day_session.replace("_", " ")})`
        : ""
    }`;
  }

  if (leave.duration_type === "HOURLY") {
    return `Hourly${leave.hours ? ` (${leave.hours} hours)` : ""}`;
  }

  return "—";
}

/* =========================================================
   LOADING COMPONENT
========================================================= */

function LoadingDetails() {
  return (
    <div className="animate-pulse space-y-5 p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 shrink-0 rounded-full bg-gray-100" />

        <div className="flex-1 space-y-2">
          <div className="h-5 w-40 rounded bg-gray-100" />
          <div className="h-3 w-52 rounded bg-gray-100" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-24 rounded-xl bg-gray-100"
          />
        ))}
      </div>

      <div className="h-40 rounded-xl bg-gray-100" />
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdminEmployeeAttendanceDetails({
  attendance,
  isOpen,
  isLoading = false,
  onClose,
}: AdminEmployeeAttendanceDetailsProps) {
  if (!isOpen) return null;

  const employee = attendance?.employee;
  const leave = attendance?.leave;

  const status = attendance
    ? STATUS_CONFIG[attendance.status]
    : null;

  const sessions = attendance?.sessions || [];

  const isLeave =
    attendance?.status === "LEAVE" ||
    attendance?.status === "HALF_DAY_LEAVE" ||
    attendance?.status === "PARTIAL_LEAVE";

  const employeeName = employee
    ? `${employee.first_name} ${employee.last_name}`.trim()
    : "Employee";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/40 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="attendance-details-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="attendance-details-title"
              className="text-lg font-bold text-gray-900"
            >
              Employee Attendance Details
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Attendance, leave and working session information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close attendance details"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto">
          {isLoading ? (
            <LoadingDetails />
          ) : !attendance ? (
            <div className="px-5 py-16 text-center">
              <CalendarDays
                size={30}
                className="mx-auto text-gray-300"
              />

              <p className="mt-3 text-sm font-semibold text-gray-700">
                Attendance details unavailable
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Please select an employee attendance record.
              </p>
            </div>
          ) : (
            <div className="space-y-5 p-5 sm:p-6">
              {/* Employee Profile */}
              <div className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-gray-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  {employee?.profile_image ? (
                    <img
                      src={employee.profile_image}
                      alt={employeeName}
                      className="h-14 w-14 shrink-0 rounded-full border border-white object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#2E3192]/10 text-lg font-bold text-[#2E3192]">
                      {getInitials(
                        employee?.first_name,
                        employee?.last_name
                      )}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-gray-900">
                      {employeeName}
                    </h3>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                      <Mail size={13} className="shrink-0" />

                      <span className="truncate">
                        {employee?.email || "Email unavailable"}
                      </span>
                    </p>
                  </div>
                </div>

                {status && (
                  <span
                    className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${status.className}`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${status.dot}`}
                    />

                    {status.label}
                  </span>
                )}
              </div>

              {/* Employee Information */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
                    <Hash size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] text-gray-400">
                      Employee Code
                    </p>

                    <p className="mt-0.5 truncate text-sm font-semibold text-gray-800">
                      {employee?.employee_code || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                    <BriefcaseBusiness size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] text-gray-400">
                      Designation / Department
                    </p>

                    <p className="mt-0.5 truncate text-sm font-semibold text-gray-800">
                      {employee?.designation || employee?.department || "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Attendance Date */}
              <div className="flex items-center gap-2 rounded-lg border border-[#2E3192]/10 bg-[#2E3192]/[0.035] px-4 py-3">
                <CalendarDays
                  size={17}
                  className="shrink-0 text-[#2E3192]"
                />

                <div>
                  <p className="text-[11px] text-gray-500">
                    Attendance Date
                  </p>

                  <p className="mt-0.5 text-sm font-semibold text-gray-800">
                    {formatDate(attendance.attendance_date)}
                  </p>
                </div>
              </div>

              {/* Approved Leave Details */}
              {isLeave && leave && (
                <div className="overflow-hidden rounded-xl border border-amber-200 bg-amber-50/50">
                  <div className="flex items-center gap-2 border-b border-amber-100 px-4 py-3">
                    <CalendarCheck
                      size={18}
                      className="text-amber-600"
                    />

                    <h3 className="text-sm font-bold text-amber-900">
                      Approved Leave Details
                    </h3>

                    <span className="ml-auto rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                      APPROVED
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-amber-100 bg-white p-3">
                      <p className="text-[11px] text-gray-400">
                        Leave Type
                      </p>

                      <p className="mt-1 text-sm font-bold text-gray-800">
                        {formatLeaveType(leave.leave_type)}
                      </p>
                    </div>

                    <div className="rounded-lg border border-amber-100 bg-white p-3">
                      <p className="text-[11px] text-gray-400">
                        Leave Duration
                      </p>

                      <p className="mt-1 text-sm font-bold text-gray-800">
                        {formatLeaveDuration(leave)}
                      </p>
                    </div>

                    <div className="rounded-lg border border-amber-100 bg-white p-3">
                      <p className="text-[11px] text-gray-400">
                        Leave Start Date
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        {formatDate(leave.start_date)}
                      </p>
                    </div>

                    <div className="rounded-lg border border-amber-100 bg-white p-3">
                      <p className="text-[11px] text-gray-400">
                        Leave End Date
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        {formatDate(leave.end_date)}
                      </p>
                    </div>

                    {leave.duration_type === "HOURLY" && (
                      <>
                        <div className="rounded-lg border border-amber-100 bg-white p-3">
                          <p className="text-[11px] text-gray-400">
                            Start Time
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-800">
                            {formatTime(leave.start_time)}
                          </p>
                        </div>

                        <div className="rounded-lg border border-amber-100 bg-white p-3">
                          <p className="text-[11px] text-gray-400">
                            End Time
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-800">
                            {formatTime(leave.end_time)}
                          </p>
                        </div>
                      </>
                    )}

                    {leave.total_days != null && (
                      <div className="rounded-lg border border-amber-100 bg-white p-3">
                        <p className="text-[11px] text-gray-400">
                          Total Leave Days
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {leave.total_days}
                        </p>
                      </div>
                    )}

                    {leave.approved_at && (
                      <div className="rounded-lg border border-amber-100 bg-white p-3">
                        <p className="text-[11px] text-gray-400">
                          Approved At
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {formatDate(leave.approved_at)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Attendance Statistics */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl border border-gray-100 bg-white p-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <LogIn size={17} />
                  </div>

                  <p className="mt-3 text-[11px] text-gray-400">
                    First Check In
                  </p>

                  <p className="mt-1 text-sm font-bold text-gray-800">
                    {formatTime(attendance.first_check_in_at)}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <LogOut size={17} />
                  </div>

                  <p className="mt-3 text-[11px] text-gray-400">
                    Last Check Out
                  </p>

                  <p className="mt-1 text-sm font-bold text-gray-800">
                    {formatTime(attendance.last_check_out_at)}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Timer size={17} />
                  </div>

                  <p className="mt-3 text-[11px] text-gray-400">
                    Total Working Time
                  </p>

                  <p className="mt-1 text-sm font-bold tabular-nums text-gray-800">
                    {formatDuration(attendance.total_working_seconds)}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                    <Activity size={17} />
                  </div>

                  <p className="mt-3 text-[11px] text-gray-400">
                    Total Sessions
                  </p>

                  <p className="mt-1 text-sm font-bold text-gray-800">
                    {sessions.length}
                  </p>
                </div>
              </div>

              {/* Session Timeline */}
              {!isLeave && (
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/70 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Clock3
                        size={17}
                        className="text-[#2E3192]"
                      />

                      <h3 className="text-sm font-bold text-gray-800">
                        Working Sessions
                      </h3>
                    </div>

                    <span className="rounded-md bg-[#2E3192]/10 px-2 py-1 text-[11px] font-semibold text-[#2E3192]">
                      {sessions.length} Sessions
                    </span>
                  </div>

                  {sessions.length === 0 ? (
                    <div className="px-4 py-10 text-center">
                      <Clock3
                        size={25}
                        className="mx-auto text-gray-300"
                      />

                      <p className="mt-2 text-xs text-gray-400">
                        No working sessions available.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {sessions.map((session, index) => (
                        <div
                          key={session.uuid || session.id}
                          className="p-4"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2E3192]/10 text-xs font-bold text-[#2E3192]">
                                {index + 1}
                              </div>

                              <span className="text-xs font-semibold text-gray-700">
                                Session {index + 1}
                              </span>
                            </div>

                            {session.check_out_at ? (
                              <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                                <CheckCircle2 size={13} />
                                Completed
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-[11px] font-medium text-amber-600">
                                <CircleDot size={13} />
                                Active Session
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="rounded-lg bg-gray-50 p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                                <LogIn
                                  size={13}
                                  className="text-emerald-600"
                                />
                                Check In
                              </div>

                              <p className="mt-1.5 text-sm font-semibold text-gray-800">
                                {formatTime(session.check_in_at)}
                              </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                                <LogOut
                                  size={13}
                                  className="text-rose-500"
                                />
                                Check Out
                              </div>

                              <p className="mt-1.5 text-sm font-semibold text-gray-800">
                                {formatTime(session.check_out_at)}
                              </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-3">
                              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                                <Timer
                                  size={13}
                                  className="text-blue-600"
                                />
                                Working Duration
                              </div>

                              <p className="mt-1.5 text-sm font-semibold tabular-nums text-gray-800">
                                {formatDuration(session.working_seconds)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-100 bg-gray-50/50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 bg-white px-5 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/5 hover:text-[#2E3192]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
