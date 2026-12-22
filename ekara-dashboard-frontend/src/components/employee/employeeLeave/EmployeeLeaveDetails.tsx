
"use client";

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
} from "lucide-react";

import EmployeeLeaveStatusBadge from "@/src/components/employee/employeeLeave/EmployeeLeaveStatusBadge";

import type {
  EmployeeLeave,
} from "@/src/types/employee/employeeLeave.types";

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
   DETAIL ITEM
========================================================= */

interface DetailItemProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}

const DetailItem = ({
  label,
  value,
  icon,
}: DetailItemProps) => (
  <div className="min-w-0 rounded-lg border border-slate-100 bg-slate-50/60 p-3">
    <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wide text-slate-400">
      {icon}
      {label}
    </p>

    <div className="mt-1.5 break-words text-[11px] font-semibold leading-5 text-slate-700">
      {value}
    </div>
  </div>
);

/* =========================================================
   SECTION TITLE
========================================================= */

const SectionTitle = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <h4 className="mb-2.5 text-[11px] font-bold text-slate-800">
    {children}
  </h4>
);

/* =========================================================
   LOADING
========================================================= */

const DetailsSkeleton = () => (
  <div className="space-y-4">
    <div className="h-16 animate-pulse rounded-lg bg-slate-100" />

    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-[68px] animate-pulse rounded-lg bg-slate-100"
        />
      ))}
    </div>

    <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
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

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 px-3 py-4 backdrop-blur-[2px] sm:px-5">

      <div className="flex max-h-[calc(100vh-32px)] w-full max-w-[700px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">

        {/* ========================= HEADER ========================= */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">

          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
              <CalendarCheck
                size={17}
                className="text-[#2E3192]"
              />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900">
                Leave Details
              </h2>

              <p className="mt-0.5 text-[10px] text-slate-500">
                View your leave application information.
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
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50"
                aria-label="Close leave details"
                title="Close"
              >
                <X size={15} />
              </button>
            )}
          </div>

        </div>

        {/* ========================= BODY ========================= */}

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">

          {isLoading ? (
            <DetailsSkeleton />
          ) : (
            <div className="space-y-5">

              {/* ========================= LEAVE SUMMARY ========================= */}

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-100 bg-indigo-50/40 p-3">

                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white">
                    <CalendarDays
                      size={16}
                      className="text-[#2E3192]"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800">
                      {leaveTypeLabels[leave.leave_type] || leave.leave_type}
                    </p>

                    <p className="mt-0.5 truncate text-[9px] text-slate-400">
                      Leave ID: {leave.uuid}
                    </p>
                  </div>
                </div>

                <div className="rounded-md bg-white px-3 py-2">
                  <p className="text-[8px] font-semibold uppercase tracking-wide text-slate-400">
                    Applied On
                  </p>

                  <p className="mt-0.5 text-[10px] font-semibold text-slate-700">
                    {formatDateTime(leave.createdAt)}
                  </p>
                </div>

              </div>

              {/* ========================= LEAVE INFORMATION ========================= */}

              <section>
                <SectionTitle>
                  Leave Information
                </SectionTitle>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">

                  <DetailItem
                    label="Leave Type"
                    icon={<CalendarDays size={11} />}
                    value={leaveTypeLabels[leave.leave_type] || leave.leave_type}
                  />

                  <DetailItem
                    label="Duration Type"
                    icon={<Clock size={11} />}
                    value={durationLabels[leave.duration_type] || leave.duration_type}
                  />

                  <DetailItem
                    label="Total Duration"
                    icon={<CalendarCheck size={11} />}
                    value={getDurationText(leave)}
                  />

                  <DetailItem
                    label="Start Date"
                    value={formatDate(leave.start_date)}
                  />

                  <DetailItem
                    label="End Date"
                    value={formatDate(leave.end_date)}
                  />

                  {leave.duration_type === "HALF_DAY" && (
                    <DetailItem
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
                        label="Start Time"
                        icon={<Clock size={11} />}
                        value={leave.start_time || "-"}
                      />

                      <DetailItem
                        label="End Time"
                        icon={<Clock size={11} />}
                        value={leave.end_time || "-"}
                      />

                      <DetailItem
                        label="Total Hours"
                        value={`${leave.hours ?? 0} Hour${leave.hours === 1 ? "" : "s"}`}
                      />
                    </>
                  )}

                </div>
              </section>

              {/* ========================= EMPLOYEE INFORMATION ========================= */}

              {leave.employee && (
                <section>
                  <SectionTitle>
                    Employee Information
                  </SectionTitle>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">

                    <DetailItem
                      label="Employee Name"
                      icon={<User size={11} />}
                      value={getEmployeeName(leave)}
                    />

                    {leave.employee.employee_code && (
                      <DetailItem
                        label="Employee Code"
                        value={leave.employee.employee_code}
                      />
                    )}

                    {leave.employee.email && (
                      <DetailItem
                        label="Email Address"
                        value={leave.employee.email}
                      />
                    )}

                  </div>
                </section>
              )}

              {/* ========================= REASON ========================= */}

              <section>
                <SectionTitle>
                  Reason for Leave
                </SectionTitle>

                <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
                  <div className="flex items-start gap-2.5">
                    <FileText
                      size={14}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />

                    <p className="whitespace-pre-wrap text-[11px] leading-5 text-slate-600">
                      {leave.reason || "No reason provided."}
                    </p>
                  </div>
                </div>
              </section>

              {/* ========================= ATTACHMENT ========================= */}

              {leave.attachment && (
                <section>
                  <SectionTitle>
                    Supporting Document
                  </SectionTitle>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3">

                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
                        <Paperclip
                          size={14}
                          className="text-[#2E3192]"
                        />
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold text-slate-700">
                          Attached Document
                        </p>

                        <p className="mt-0.5 text-[9px] text-slate-400">
                          Supporting leave attachment
                        </p>
                      </div>
                    </div>

                    <a
                      href={leave.attachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-3 text-[10px] font-semibold text-[#2E3192] transition hover:bg-indigo-100"
                    >
                      <Download size={12} />
                      View Attachment
                    </a>

                  </div>
                </section>
              )}

              {/* ========================= ADMIN REMARKS ========================= */}

              {leave.admin_remarks && (
                <section>
                  <SectionTitle>
                    Admin Remarks
                  </SectionTitle>

                  <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-3">
                    <div className="flex items-start gap-2.5">
                      <MessageSquare
                        size={14}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <p className="whitespace-pre-wrap text-[11px] leading-5 text-slate-600">
                        {leave.admin_remarks}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* ========================= APPROVAL INFORMATION ========================= */}

              {leave.status === "APPROVED" && (
                <section>
                  <div className="mb-2.5 flex items-center gap-2">
                    <CheckCircle2
                      size={14}
                      className="text-emerald-600"
                    />

                    <SectionTitle>
                      Approval Information
                    </SectionTitle>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">

                    <DetailItem
                      label="Approved By"
                      value={
                        leave.approvedBy
                          ? `${leave.approvedBy.first_name} ${leave.approvedBy.last_name}`
                          : "Admin"
                      }
                    />

                    <DetailItem
                      label="Approved At"
                      value={formatDateTime(leave.approved_at)}
                    />

                  </div>
                </section>
              )}

              {/* ========================= REJECTION INFORMATION ========================= */}

              {leave.status === "REJECTED" && (
                <section>
                  <div className="mb-2.5 flex items-center gap-2">
                    <XCircle
                      size={14}
                      className="text-red-500"
                    />

                    <SectionTitle>
                      Rejection Information
                    </SectionTitle>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">

                    <DetailItem
                      label="Rejected By"
                      value={
                        leave.rejectedBy
                          ? `${leave.rejectedBy.first_name} ${leave.rejectedBy.last_name}`
                          : "Admin"
                      }
                    />

                    <DetailItem
                      label="Rejected At"
                      value={formatDateTime(leave.rejected_at)}
                    />

                  </div>
                </section>
              )}

              {/* ========================= PENDING INFORMATION ========================= */}

              {leave.status === "PENDING" && (
                <div className="flex items-start gap-2.5 rounded-lg border border-amber-100 bg-amber-50/60 p-3">
                  <Clock
                    size={14}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />

                  <div>
                    <p className="text-[11px] font-semibold text-amber-800">
                      Awaiting Approval
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-amber-700">
                      Your leave request is pending review by the admin.
                      You will be notified once it has been processed.
                    </p>
                  </div>
                </div>
              )}

              {/* ========================= CANCELLED INFORMATION ========================= */}

              {leave.status === "CANCELLED" && (
                <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <Ban
                    size={14}
                    className="mt-0.5 shrink-0 text-slate-500"
                  />

                  <div>
                    <p className="text-[11px] font-semibold text-slate-700">
                      Leave Request Cancelled
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-slate-500">
                      This leave request has been cancelled and is no longer active.
                    </p>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* ========================= FOOTER ========================= */}

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">

          <p className="hidden text-[9px] text-slate-400 sm:block">
            Leave request information
          </p>

          <div className="flex items-center justify-end gap-2">

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                disabled={isCancelling}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Close
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => onCancel(leave.uuid)}
                disabled={isCancelling}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-[10px] font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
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
