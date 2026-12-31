
"use client";

import type { ReactNode } from "react";

import {
  CalendarDays,
  Clock,
  FileText,
  User,
  Paperclip,
  CheckCircle2,
  XCircle,
  Ban,
  X,
  Download,
  MessageSquare,
  CalendarCheck,
  ClipboardList,
  UserRound,
} from "lucide-react";

import { Poppins } from "next/font/google";

import EmployeeLeaveStatusBadge from "@/src/components/employee/employeeLeave/EmployeeLeaveStatusBadge";

import type {
  EmployeeLeave,
} from "@/src/types/employee/employeeLeave.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveDetailsProps {
  leave: EmployeeLeave;
  isLoading?: boolean;
  isCancelling?: boolean;
  onCancel?: (uuid: string) => void;
  onBack?: () => void;
}

/* =========================================================
   CONSTANTS
========================================================= */

const leaveTypeLabels: Record<string, string> = {
  CASUAL: "Casual Leave",
  SICK: "Sick Leave",
  EARNED: "Earned Leave",
  UNPAID: "Unpaid Leave",
  EMERGENCY: "Emergency Leave",
  OTHER: "Other",
};

const durationLabels: Record<string, string> = {
  FULL_DAY: "Full Day",
  HALF_DAY: "Half Day",
  HOURLY: "Hourly",
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date?: string | null): string => {
  if (!date) return "-";

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (date?: string | null): string => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getEmployeeName = (
  leave: EmployeeLeave
): string => {
  const firstName = leave.employee?.first_name || "";
  const lastName = leave.employee?.last_name || "";

  return `${firstName} ${lastName}`.trim() || "Employee";
};

const getEmployeeInitials = (
  leave: EmployeeLeave
): string => {
  const name = getEmployeeName(leave);

  const words = name.split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
};

const getDurationText = (leave: EmployeeLeave): string => {
  if (leave.duration_type === "FULL_DAY") {
    return `${leave.total_days} Day${leave.total_days === 1 ? "" : "s"}`;
  }

  if (leave.duration_type === "HALF_DAY") {
    return "Half Day";
  }

  if (leave.duration_type === "HOURLY") {
    return `${leave.hours ?? 0} Hour${leave.hours === 1 ? "" : "s"}`;
  }

  return "-";
};

/* =========================================================
   LOADING
========================================================= */

const DetailsSkeleton = () => (
  <div className="space-y-5">

    <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />

    <div className="space-y-3">
      <div className="h-7 w-40 animate-pulse rounded-lg bg-slate-100" />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-[76px] animate-pulse rounded-xl bg-slate-100"
          />
        ))}
      </div>
    </div>

    <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />

    <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />

  </div>
);

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveDetails({
  leave,
  isLoading = false,
  isCancelling = false,
  onCancel,
  onBack,
}: EmployeeLeaveDetailsProps) {

  const canCancel = leave.status === "PENDING" && !!onCancel;

  const leaveType =
    leaveTypeLabels[leave.leave_type] || leave.leave_type;

  const durationType =
    durationLabels[leave.duration_type] || leave.duration_type;

  const employeeName = getEmployeeName(leave);

  return (
    <div
      className={`
        ${poppins.className}
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-slate-900/45
        px-3 py-4
        backdrop-blur-[2px]
        sm:px-5
      `}
    >

      <div
        className="
          flex
          max-h-[calc(100vh-32px)]
          w-full max-w-[760px]
          flex-col
          overflow-hidden
          rounded-2xl
          border border-slate-200
          bg-white
          shadow-2xl
        "
      >

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
              <CalendarCheck size={19} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">

              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                Leave Details
              </h2>

              <p className="mt-0.5 text-[10px] font-medium text-slate-400 sm:text-[11px]">
                View your leave application information
              </p>

            </div>

          </div>

          <div className="flex shrink-0 items-center gap-2">

            {!isLoading && (
              <EmployeeLeaveStatusBadge status={leave.status} />
            )}

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                disabled={isCancelling}
                className="
                  flex h-9 w-9 items-center justify-center
                  rounded-xl border border-slate-200
                  bg-white text-slate-500
                  transition-all duration-200
                  hover:border-indigo-200
                  hover:bg-indigo-50
                  hover:text-[#2E3192]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
                aria-label="Close leave details"
                title="Close"
              >
                <X size={16} />
              </button>
            )}

          </div>

        </div>

        {/* =====================================================
            BODY
        ===================================================== */}

        <div className="task-scroll min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-5">

          {isLoading ? (

            <DetailsSkeleton />

          ) : (

            <div className="space-y-5">

              {/* =================================================
                  LEAVE SUMMARY HEADER
              ================================================= */}

              <div
                className="
                  relative
                  box-border
                  w-full min-w-0
                  overflow-hidden
                  rounded-2xl
                  border border-indigo-100
                  bg-gradient-to-br
                  from-indigo-50/80 via-white to-blue-50/60
                  p-3.5
                  sm:p-5
                "
              >

                <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

                <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

                <div className="relative flex min-w-0 items-center gap-3">

                  {/* ICON */}

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm sm:h-14 sm:w-14">
                    <CalendarDays size={21} strokeWidth={1.8} />
                  </div>

                  {/* LEAVE DETAILS */}

                  <div className="min-w-0 flex-1">

                    <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
                      {leaveType}
                    </h3>

                    <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">

                      <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                        {durationType}
                      </span>

                      <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />

                      <span className="text-[10px] font-medium text-[#2E3192]">
                        Leave Application
                      </span>

                    </div>

                    <p className="mt-1.5 break-all text-[9px] font-medium text-slate-400">
                      Leave ID: {leave.uuid}
                    </p>

                  </div>

                  {/* APPLIED DATE */}

                  <div className="hidden shrink-0 rounded-xl border border-indigo-100/80 bg-white/80 px-3 py-2.5 sm:block">

                    <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                      Applied On
                    </p>

                    <p className="mt-1 text-[10px] font-semibold text-slate-700">
                      {formatDateTime(leave.createdAt)}
                    </p>

                  </div>

                </div>

                {/* MOBILE APPLIED DATE */}

                <div className="relative mt-3 border-t border-indigo-100/70 pt-2.5 sm:hidden">

                  <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                    Applied On
                  </p>

                  <p className="mt-1 text-[10px] font-semibold text-slate-700">
                    {formatDateTime(leave.createdAt)}
                  </p>

                </div>

              </div>

              {/* =================================================
                  LEAVE INFORMATION
              ================================================= */}

              <DetailSection
                title="Leave Information"
                icon={<ClipboardList size={16} />}
              >

                <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">

                  <DetailItem
                    icon={<CalendarDays size={16} />}
                    label="Leave Type"
                    value={leaveType}
                  />

                  <DetailItem
                    icon={<Clock size={16} />}
                    label="Duration Type"
                    value={durationType}
                  />

                  <DetailItem
                    icon={<CalendarCheck size={16} />}
                    label="Total Duration"
                    value={getDurationText(leave)}
                  />

                  <DetailItem
                    icon={<CalendarDays size={16} />}
                    label="Start Date"
                    value={formatDate(leave.start_date)}
                  />

                  <DetailItem
                    icon={<CalendarDays size={16} />}
                    label="End Date"
                    value={formatDate(leave.end_date)}
                  />

                  {leave.duration_type === "HALF_DAY" && (
                    <DetailItem
                      icon={<Clock size={16} />}
                      label="Half Day Session"
                      value={
                        leave.half_day_session === "FIRST_HALF"
                          ? "First Half"
                          : "Second Half"
                      }
                    />
                  )}

                  {leave.duration_type === "HOURLY" && (
                    <>
                      <DetailItem
                        icon={<Clock size={16} />}
                        label="Start Time"
                        value={leave.start_time || "-"}
                      />

                      <DetailItem
                        icon={<Clock size={16} />}
                        label="End Time"
                        value={leave.end_time || "-"}
                      />

                      <DetailItem
                        icon={<Clock size={16} />}
                        label="Total Hours"
                        value={`${leave.hours ?? 0} Hour${leave.hours === 1 ? "" : "s"}`}
                      />
                    </>
                  )}

                </div>

              </DetailSection>

              {/* =================================================
                  EMPLOYEE INFORMATION
              ================================================= */}

              {leave.employee && (

                <DetailSection
                  title="Employee Information"
                  icon={<UserRound size={16} />}
                >

                  <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

                    <DetailItem
                      icon={<User size={16} />}
                      label="Employee Name"
                      value={employeeName}
                    />

                    {leave.employee.employee_code && (
                      <DetailItem
                        icon={<ClipboardList size={16} />}
                        label="Employee Code"
                        value={leave.employee.employee_code}
                      />
                    )}

                    {leave.employee.email && (
                      <DetailItem
                        icon={<FileText size={16} />}
                        label="Email Address"
                        value={leave.employee.email}
                      />
                    )}

                  </div>

                </DetailSection>

              )}

              {/* =================================================
                  REASON FOR LEAVE
              ================================================= */}

              <DetailSection
                title="Reason for Leave"
                icon={<FileText size={16} />}
              >

                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:p-3.5">

                  <div className="flex min-w-0 items-start gap-2.5">

                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm">
                      <FileText size={16} />
                    </div>

                    <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-[11px] font-medium leading-6 text-slate-600">
                      {leave.reason || "No reason provided."}
                    </p>

                  </div>

                </div>

              </DetailSection>

              {/* =================================================
                  SUPPORTING DOCUMENT
              ================================================= */}

              {leave.attachment && (

                <DetailSection
                  title="Supporting Document"
                  icon={<Paperclip size={16} />}
                >

                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3">

                    <div className="flex min-w-0 items-center gap-2.5">

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                        <Paperclip size={17} />
                      </div>

                      <div className="min-w-0">

                        <p className="text-[11px] font-semibold text-slate-700">
                          Attached Document
                        </p>

                        <p className="mt-1 text-[9px] font-medium text-slate-400">
                          Supporting leave attachment
                        </p>

                      </div>

                    </div>

                    <a
                      href={leave.attachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        inline-flex h-9 shrink-0 items-center gap-1.5
                        rounded-xl border border-indigo-100
                        bg-indigo-50 px-3
                        text-[10px] font-semibold text-[#2E3192]
                        transition-all duration-200
                        hover:border-indigo-200
                        hover:bg-indigo-100
                      "
                    >
                      <Download size={13} />
                      View Attachment
                    </a>

                  </div>

                </DetailSection>

              )}

              {/* =================================================
                  ADMIN REMARKS
              ================================================= */}

              {leave.admin_remarks && (

                <DetailSection
                  title="Admin Remarks"
                  icon={<MessageSquare size={16} />}
                >

                  <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3 sm:p-3.5">

                    <div className="flex min-w-0 items-start gap-2.5">

                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-100 bg-white text-amber-600">
                        <MessageSquare size={15} />
                      </div>

                      <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-[11px] font-medium leading-6 text-slate-600">
                        {leave.admin_remarks}
                      </p>

                    </div>

                  </div>

                </DetailSection>

              )}

              {/* =================================================
                  APPROVAL INFORMATION
              ================================================= */}

              {leave.status === "APPROVED" && (

                <DetailSection
                  title="Approval Information"
                  icon={<CheckCircle2 size={16} />}
                >

                  <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

                    <DetailItem
                      icon={<User size={16} />}
                      label="Approved By"
                      value={
                        leave.approvedBy
                          ? `${leave.approvedBy.first_name} ${leave.approvedBy.last_name}`
                          : "Admin"
                      }
                    />

                    <DetailItem
                      icon={<CalendarCheck size={16} />}
                      label="Approved At"
                      value={formatDateTime(leave.approved_at)}
                    />

                  </div>

                </DetailSection>

              )}

              {/* =================================================
                  REJECTION INFORMATION
              ================================================= */}

              {leave.status === "REJECTED" && (

                <DetailSection
                  title="Rejection Information"
                  icon={<XCircle size={16} />}
                >

                  <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

                    <DetailItem
                      icon={<User size={16} />}
                      label="Rejected By"
                      value={
                        leave.rejectedBy
                          ? `${leave.rejectedBy.first_name} ${leave.rejectedBy.last_name}`
                          : "Admin"
                      }
                    />

                    <DetailItem
                      icon={<CalendarCheck size={16} />}
                      label="Rejected At"
                      value={formatDateTime(leave.rejected_at)}
                    />

                  </div>

                </DetailSection>

              )}

              {/* =================================================
                  PENDING INFORMATION
              ================================================= */}

              {leave.status === "PENDING" && (

                <StatusInformation
                  icon={<Clock size={17} />}
                  title="Awaiting Approval"
                  description="Your leave request is pending review by the admin. You will be notified once it has been processed."
                  variant="warning"
                />

              )}

              {/* =================================================
                  CANCELLED INFORMATION
              ================================================= */}

              {leave.status === "CANCELLED" && (

                <StatusInformation
                  icon={<Ban size={17} />}
                  title="Leave Request Cancelled"
                  description="This leave request has been cancelled and is no longer active."
                  variant="neutral"
                />

              )}

            </div>

          )}

        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">

          <p className="hidden text-[9px] font-medium text-slate-400 sm:block">
            Leave request information
          </p>

          <div className="flex items-center justify-end gap-2">

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                disabled={isCancelling}
                className="
                  inline-flex h-9 items-center justify-center
                  rounded-xl border border-slate-200
                  bg-white px-4
                  text-[10px] font-semibold text-slate-600
                  transition-all duration-200
                  hover:border-indigo-200
                  hover:bg-indigo-50
                  hover:text-[#2E3192]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                Close
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => onCancel(leave.uuid)}
                disabled={isCancelling}
                className="
                  inline-flex h-9 items-center justify-center gap-2
                  rounded-xl border border-red-200
                  bg-white px-4
                  text-[10px] font-semibold text-red-600
                  transition-all duration-200
                  hover:bg-red-50
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {isCancelling ? (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
                ) : (
                  <Ban size={13} />
                )}

                {isCancelling ? "Cancelling..." : "Cancel Leave Request"}
              </button>
            )}

          </div>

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
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="w-full min-w-0 max-w-full">

      {/* SECTION HEADING */}

      <div className="mb-3 flex min-w-0 items-center gap-2">

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <h4 className="min-w-0 break-words text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600">
          {title}
        </h4>

      </div>

      {/* SECTION CONTENT */}

      <div
        className="
          box-border
          w-full min-w-0 max-w-full
          rounded-2xl
          border border-slate-200/80
          bg-white
          p-2
          shadow-[0_2px_10px_rgba(15,23,42,0.025)]
          transition-all duration-200
          hover:border-indigo-100
          sm:p-3
        "
      >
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
  value: ReactNode;
}) {
  return (
    <div
      className="
        group box-border
        flex w-full min-w-0 max-w-full
        items-start gap-2
        overflow-hidden
        rounded-xl
        border border-transparent
        bg-slate-50/70
        px-2.5 py-3
        transition-all duration-200
        hover:border-indigo-100
        hover:bg-indigo-50/40
        sm:gap-3 sm:px-3
      "
    >

      {/* ICON */}

      {icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm transition-colors duration-200 group-hover:border-indigo-100 group-hover:text-[#2E3192]">
          {icon}
        </div>
      )}

      {/* CONTENT */}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-medium text-slate-400">
          {label}
        </p>

        <div
          className="
            mt-1
            break-words
            text-xs font-semibold leading-5
            text-slate-700
            [overflow-wrap:anywhere]
          "
        >
          {value}
        </div>

      </div>

    </div>
  );
}

/* =========================================================
   STATUS INFORMATION
========================================================= */

function StatusInformation({
  icon,
  title,
  description,
  variant,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  variant: "warning" | "neutral";
}) {
  const styles = {
    warning: {
      wrapper: "border-amber-100 bg-amber-50/50",
      icon: "border-amber-100 bg-white text-amber-600",
      title: "text-amber-800",
      description: "text-amber-700",
    },
    neutral: {
      wrapper: "border-slate-200 bg-slate-50/70",
      icon: "border-slate-200 bg-white text-slate-500",
      title: "text-slate-700",
      description: "text-slate-500",
    },
  };

  const style = styles[variant];

  return (
    <div
      className={`
        flex min-w-0 items-start gap-2.5
        rounded-xl border p-3.5
        ${style.wrapper}
      `}
    >

      <div
        className={`
          flex h-9 w-9 shrink-0 items-center justify-center
          rounded-lg border
          ${style.icon}
        `}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">

        <p className={`text-[11px] font-semibold ${style.title}`}>
          {title}
        </p>

        <p className={`mt-1 text-[10px] font-medium leading-5 ${style.description}`}>
          {description}
        </p>

      </div>

    </div>
  );
}
