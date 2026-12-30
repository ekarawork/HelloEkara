
"use client";

import type { ReactNode } from "react";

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
  FileText,
  UserRound,
  Users,
  CalendarClock
} from "lucide-react";

import { Poppins } from "next/font/google";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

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
    className: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  ABSENT: {
    label: "Absent",
    className: "bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  LEAVE: {
    label: "On Leave",
    className: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  HALF_DAY_LEAVE: {
    label: "Half Day Leave",
    className: "bg-orange-50 text-orange-700",
    dot: "bg-orange-500",
  },
  PARTIAL_LEAVE: {
    label: "Hourly Leave",
    className: "bg-violet-50 text-violet-700",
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
    <div className="animate-pulse space-y-5 p-4 sm:p-5">

      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
        <div className="flex items-center gap-3">
          <div className="h-14 w-14 shrink-0 rounded-xl bg-slate-200" />

          <div className="flex-1 space-y-2">
            <div className="h-4 w-40 rounded bg-slate-200" />
            <div className="h-3 w-52 rounded bg-slate-200" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-20 rounded-xl bg-slate-100"
          />
        ))}
      </div>

      <div className="h-36 rounded-2xl bg-slate-100" />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 rounded-xl bg-slate-100"
          />
        ))}
      </div>

      <div className="h-40 rounded-2xl bg-slate-100" />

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
      className={`${poppins.className} fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-2 backdrop-blur-[3px] sm:p-4`}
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
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl"
      >

        {/* =====================================================
            MODAL HEADER
        ===================================================== */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3.5 sm:px-5 sm:py-4">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
              <CalendarCheck size={19} />
            </div>

            <div className="min-w-0">

              <h2
                id="attendance-details-title"
                className="text-sm font-bold tracking-tight text-slate-900 sm:text-base"
              >
                Employee Attendance Details
              </h2>

              <p className="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-[11px]">
                Attendance, leave and working session information
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close attendance details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95"
          >
            <X size={17} />
          </button>

        </div>

        {/* =====================================================
            MODAL CONTENT
        ===================================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto">

          {isLoading ? (

            <LoadingDetails />

          ) : !attendance ? (

            /* EMPTY STATE */

            <div className="px-5 py-16 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#2E3192]">
                <CalendarDays size={26} />
              </div>

              <p className="mt-3 text-sm font-bold text-slate-700">
                Attendance details unavailable
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                Please select an employee attendance record.
              </p>

            </div>

          ) : (

            <div className="task-scroll w-full min-w-0 space-y-5 overflow-x-clip p-3 sm:p-5">

              {/* =================================================
                  EMPLOYEE PROFILE HEADER
              ================================================= */}

              <div className="relative w-full overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/60 p-3 sm:p-4">

                <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

                <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

                <div className="relative flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                  <div className="flex min-w-0 items-center gap-3">

                    {/* PROFILE IMAGE */}

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-indigo-100 bg-white text-sm font-bold text-[#2E3192] shadow-sm sm:h-14 sm:w-14">

                      {employee?.profile_image ? (

                        <img
                          src={employee.profile_image}
                          alt={employeeName}
                          className="h-full w-full object-cover"
                        />

                      ) : (

                        getInitials(
                          employee?.first_name,
                          employee?.last_name
                        )

                      )}

                    </div>

                    {/* EMPLOYEE INFORMATION */}

                    <div className="min-w-0 flex-1">

                      <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
                        {employeeName}
                      </h3>

                      <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[10px] font-medium text-slate-500 sm:text-[11px]">

                        <Mail size={13} className="shrink-0" />

                        <span className="break-all">
                          {employee?.email || "Email unavailable"}
                        </span>

                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100/80 px-2.5 py-1 text-[10px] font-semibold text-[#2E3192]">

                          <span className="h-1.5 w-1.5 rounded-full bg-[#2E3192]" />

                          Employee Profile

                        </span>

                        {employee?.employee_code && (
                          <span className="rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-[10px] font-medium text-slate-500">
                            {employee.employee_code}
                          </span>
                        )}

                      </div>

                    </div>

                  </div>

                  {/* STATUS */}

                  {status && (
                    <span
                      className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ${status.className}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                      />

                      {status.label}
                    </span>
                  )}

                </div>

              </div>

              {/* =================================================
                  BASIC INFORMATION
              ================================================= */}

              <DetailSection
                title="Employee Information"
                icon={<UserRound size={16} />}
              >

                <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

                  <DetailItem
                    icon={<UserRound size={16} />}
                    label="Employee Name"
                    value={employeeName}
                  />

                  <DetailItem
                    icon={<Mail size={16} />}
                    label="Email Address"
                    value={employee?.email || "Not available"}
                  />

                  <DetailItem
                    icon={<Hash size={16} />}
                    label="Employee Code"
                    value={employee?.employee_code || "Not available"}
                  />

                  <DetailItem
                    icon={<BriefcaseBusiness size={16} />}
                    label="Designation / Department"
                    value={
                      employee?.designation ||
                      employee?.department ||
                      "Not available"
                    }
                  />

                </div>

              </DetailSection>

              {/* =================================================
                  ATTENDANCE DATE
              ================================================= */}

              <div className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/70 to-white p-3 sm:p-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">
                  <CalendarDays size={19} />
                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-[10px] font-medium text-slate-400">
                    Attendance Date
                  </p>

                  <p className="mt-1 break-words text-xs font-bold text-slate-800 sm:text-sm">
                    {formatDate(attendance.attendance_date)}
                  </p>

                </div>

                <CalendarCheck
                  size={19}
                  className="hidden shrink-0 text-[#2E3192]/50 sm:block"
                />

              </div>

              {/* =================================================
                  APPROVED LEAVE DETAILS
              ================================================= */}

              {isLeave && leave && (

                <DetailSection
                  title="Approved Leave Details"
                  icon={<CalendarCheck size={16} />}
                  accent="amber"
                  badge="APPROVED"
                >

                  <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

                    <DetailItem
                      icon={<FileText size={16} />}
                      label="Leave Type"
                      value={formatLeaveType(leave.leave_type)}
                    />

                    <DetailItem
                      icon={<CalendarClock size={16} />}
                      label="Leave Duration"
                      value={formatLeaveDuration(leave)}
                    />

                    <DetailItem
                      icon={<CalendarDays size={16} />}
                      label="Leave Start Date"
                      value={formatDate(leave.start_date)}
                    />

                    <DetailItem
                      icon={<CalendarDays size={16} />}
                      label="Leave End Date"
                      value={formatDate(leave.end_date)}
                    />

                    {leave.duration_type === "HOURLY" && (
                      <>
                        <DetailItem
                          icon={<LogIn size={16} />}
                          label="Start Time"
                          value={formatTime(leave.start_time)}
                        />

                        <DetailItem
                          icon={<LogOut size={16} />}
                          label="End Time"
                          value={formatTime(leave.end_time)}
                        />
                      </>
                    )}

                    {leave.total_days != null && (
                      <DetailItem
                        icon={<CalendarDays size={16} />}
                        label="Total Leave Days"
                        value={String(leave.total_days)}
                      />
                    )}

                    {leave.approved_at && (
                      <DetailItem
                        icon={<CheckCircle2 size={16} />}
                        label="Approved At"
                        value={formatDate(leave.approved_at)}
                      />
                    )}

                  </div>

                </DetailSection>

              )}

              {/* =================================================
                  ATTENDANCE STATISTICS
              ================================================= */}

              <DetailSection
                title="Attendance Overview"
                icon={<Activity size={16} />}
              >

                <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">

                  <StatCard
                    icon={<LogIn size={17} />}
                    label="First Check In"
                    value={formatTime(attendance.first_check_in_at)}
                    color="emerald"
                  />

                  <StatCard
                    icon={<LogOut size={17} />}
                    label="Last Check Out"
                    value={formatTime(attendance.last_check_out_at)}
                    color="rose"
                  />

                  <StatCard
                    icon={<Timer size={17} />}
                    label="Total Working Time"
                    value={formatDuration(attendance.total_working_seconds)}
                    color="blue"
                  />

                  <StatCard
                    icon={<Activity size={17} />}
                    label="Total Sessions"
                    value={String(sessions.length)}
                    color="violet"
                  />

                </div>

              </DetailSection>

              {/* =================================================
                  WORKING SESSIONS
              ================================================= */}

              {!isLeave && (

                <DetailSection
                  title="Working Sessions"
                  icon={<Clock3 size={16} />}
                  badge={`${sessions.length} Sessions`}
                >

                  {sessions.length === 0 ? (

                    <EmptyState
                      icon={<Clock3 size={20} />}
                      message="No working sessions available."
                    />

                  ) : (

                    <div className="w-full min-w-0 space-y-3">

                      {sessions.map((session, index) => (

                        <div
                          key={session.uuid || session.id}
                          className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white p-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20 hover:shadow-[0_5px_16px_rgba(46,49,146,0.04)] sm:p-4"
                        >

                          {/* SESSION HEADER */}

                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                            <div className="flex items-center gap-2">

                              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[11px] font-bold text-[#2E3192]">
                                {index + 1}
                              </div>

                              <p className="text-xs font-bold text-slate-800">
                                Session {index + 1}
                              </p>

                            </div>

                            {session.check_out_at ? (

                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                                <CheckCircle2 size={12} />
                                Completed
                              </span>

                            ) : (

                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                                <CircleDot size={12} />
                                Active Session
                              </span>

                            )}

                          </div>

                          {/* SESSION DETAILS */}

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">

                            <SessionInfo
                              icon={<LogIn size={14} />}
                              label="Check In"
                              value={formatTime(session.check_in_at)}
                              color="emerald"
                            />

                            <SessionInfo
                              icon={<LogOut size={14} />}
                              label="Check Out"
                              value={formatTime(session.check_out_at)}
                              color="rose"
                            />

                            <SessionInfo
                              icon={<Timer size={14} />}
                              label="Working Duration"
                              value={formatDuration(session.working_seconds)}
                              color="blue"
                            />

                          </div>

                        </div>

                      ))}

                    </div>

                  )}

                </DetailSection>

              )}

            </div>

          )}

        </div>

        {/* =====================================================
            MODAL FOOTER
        ===================================================== */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-5">

          <p className="hidden items-center gap-1.5 text-[10px] font-medium text-slate-400 sm:flex">
            <Users size={13} />
            Employee attendance overview
          </p>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3739A8] to-[#2E3192] px-5 text-[11px] font-semibold text-white shadow-sm shadow-indigo-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 sm:w-auto"
          >
            <X size={14} />
            Close Details
          </button>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  icon,
  children,
  badge,
  accent = "indigo",
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  badge?: string;
  accent?: "indigo" | "amber";
}) {

  const isAmber = accent === "amber";

  return (
    <section className="w-full min-w-0 max-w-full">

      {/* SECTION HEADING */}

      <div className="mb-3 flex min-w-0 items-center gap-2">

        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            isAmber
              ? "bg-amber-50 text-amber-600"
              : "bg-indigo-50 text-[#2E3192]"
          }`}
        >
          {icon}
        </div>

        <h4 className="min-w-0 flex-1 break-words text-[10px] font-bold uppercase tracking-[0.07em] text-slate-600 sm:text-[11px]">
          {title}
        </h4>

        {badge && (
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold ${
              isAmber
                ? "bg-emerald-100 text-emerald-700"
                : "bg-indigo-50 text-[#2E3192]"
            }`}
          >
            {badge}
          </span>
        )}

      </div>

      {/* SECTION CONTENT */}

      <div className="box-border w-full min-w-0 max-w-full rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_2px_10px_rgba(15,23,42,0.025)] transition-all duration-200 hover:border-indigo-100 sm:p-3">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
}) {

  return (
    <div className="group box-border flex w-full min-w-0 items-start gap-2 overflow-hidden rounded-xl border border-transparent bg-slate-50/70 px-2.5 py-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/40 sm:gap-3 sm:px-3">

      {icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm transition-colors group-hover:border-indigo-100 group-hover:text-[#2E3192]">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-medium text-slate-400">
          {label}
        </p>

        <p
          title={value}
          className="mt-1 break-words text-xs font-semibold leading-5 text-slate-700 [overflow-wrap:anywhere]"
        >
          {value}
        </p>

      </div>

    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  color: "emerald" | "rose" | "blue" | "violet";
}) {

  const colorConfig = {
    emerald: {
      icon: "bg-emerald-50 text-emerald-600",
      border: "hover:border-emerald-100",
    },
    rose: {
      icon: "bg-rose-50 text-rose-600",
      border: "hover:border-rose-100",
    },
    blue: {
      icon: "bg-blue-50 text-blue-600",
      border: "hover:border-blue-100",
    },
    violet: {
      icon: "bg-violet-50 text-violet-600",
      border: "hover:border-violet-100",
    },
  };

  const config = colorConfig[color];

  return (
    <div className={`min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${config.border}`}>

      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${config.icon}`}>
        {icon}
      </div>

      <p className="mt-3 text-[9px] font-medium leading-4 text-slate-400 sm:text-[10px]">
        {label}
      </p>

      <p className="mt-1 break-words text-xs font-bold tabular-nums text-slate-800 sm:text-sm">
        {value}
      </p>

    </div>
  );
}

/* =========================================================
   SESSION INFO
========================================================= */

function SessionInfo({
  icon,
  label,
  value,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  color: "emerald" | "rose" | "blue";
}) {

  const colorConfig = {
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-500",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/70 p-3">

      <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">

        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${colorConfig[color]}`}>
          {icon}
        </span>

        <span className="truncate">
          {label}
        </span>

      </div>

      <p className="mt-2 break-words text-xs font-bold tabular-nums text-slate-800">
        {value}
      </p>

    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  icon,
  message,
}: {
  icon: ReactNode;
  message: string;
}) {

  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-3 py-8 text-center">

      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
        {icon}
      </div>

      <p className="text-[11px] font-medium text-slate-500">
        {message}
      </p>

    </div>
  );
}
