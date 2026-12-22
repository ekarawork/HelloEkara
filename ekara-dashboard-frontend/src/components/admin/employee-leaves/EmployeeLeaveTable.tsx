
"use client";

import {
  Eye,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Clock,
  FileText,
  Inbox,
  UserRound,
} from "lucide-react";

import EmployeeLeaveStatusBadge from "@/src/components/admin/employee-leaves/EmployeeLeaveStatusBadge";

import type {
  EmployeeLeave,
} from "@/src/types/admin/employeeLeave.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveTableProps {
  leaves: EmployeeLeave[];

  isLoading?: boolean;

  processingLeaveUuid?: string | null;

  onView: (uuid: string) => void;

  onApprove: (uuid: string) => void;

  onReject: (uuid: string) => void;
}

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date: string): string => {
  if (!date) return "-";

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date: string): string => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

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

const getDurationText = (leave: EmployeeLeave): string => {
  if (leave.duration_type === "HALF_DAY") {
    return leave.half_day_session === "FIRST_HALF"
      ? "First Half"
      : "Second Half";
  }

  if (leave.duration_type === "HOURLY") {
    return `${leave.hours ?? 0} Hour${leave.hours === 1 ? "" : "s"}`;
  }

  return `${leave.total_days} Day${leave.total_days === 1 ? "" : "s"}`;
};

const getEmployeeName = (leave: EmployeeLeave): string => {
  const firstName = leave.employee?.first_name ?? "";
  const lastName = leave.employee?.last_name ?? "";

  return `${firstName} ${lastName}`.trim() || "Unknown Employee";
};

/* =========================================================
   LOADING ROW
========================================================= */

const LoadingRow = () => (
  <tr>
    {Array.from({ length: 8 }).map((_, index) => (
      <td key={index} className="px-4 py-4">
        <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
      </td>
    ))}
  </tr>
);

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveTable({
  leaves,
  isLoading = false,
  processingLeaveUuid = null,
  onView,
  onApprove,
  onReject,
}: EmployeeLeaveTableProps) {

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)]">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Employee Leave Requests
          </h3>

          <p className="mt-0.5 text-[11px] text-slate-400">
            Review and manage employee leave applications
          </p>
        </div>

        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#2E3192]">
          {leaves.length} Records
        </span>
      </div>

      {/* TABLE */}

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[1150px] border-collapse text-left">

          {/* TABLE HEADER */}

          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">

              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Employee
              </th>

              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Leave Type
              </th>

              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Duration
              </th>

              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Leave Dates
              </th>

              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Reason
              </th>

              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Applied On
              </th>

              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Status
              </th>

              <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Actions
              </th>

            </tr>
          </thead>

          {/* TABLE BODY */}

          <tbody className="divide-y divide-slate-100">

            {/* LOADING */}

            {isLoading && (
              <>
                {Array.from({ length: 5 }).map((_, index) => (
                  <LoadingRow key={index} />
                ))}
              </>
            )}

            {/* EMPTY */}

            {!isLoading && leaves.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                    <Inbox size={22} className="text-slate-400" />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No leave requests found
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Employee leave applications will appear here.
                  </p>
                </td>
              </tr>
            )}

            {/* LEAVE ROWS */}

            {!isLoading &&
              leaves.map((leave) => {
                const isProcessing =
                  processingLeaveUuid === leave.uuid;

                return (
                  <tr
                    key={leave.uuid}
                    className="transition-colors duration-150 hover:bg-slate-50/70"
                  >

                    {/* EMPLOYEE */}

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                          <UserRound
                            size={16}
                            className="text-[#2E3192]"
                          />
                        </div>

                        <div className="min-w-0">
                          <p className="whitespace-nowrap text-xs font-semibold text-slate-800">
                            {getEmployeeName(leave)}
                          </p>

                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {leave.employee?.employee_code || "No employee code"}
                          </p>

                          {(leave.employee?.department ||
                            leave.employee?.designation) && (
                            <p className="mt-0.5 whitespace-nowrap text-[10px] text-slate-500">
                              {[
                                leave.employee?.designation,
                                leave.employee?.department,
                              ]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* LEAVE TYPE */}

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                          <CalendarDays
                            size={15}
                            className="text-[#2E3192]"
                          />
                        </div>

                        <div>
                          <p className="whitespace-nowrap text-xs font-semibold text-slate-800">
                            {leaveTypeLabels[leave.leave_type] || leave.leave_type}
                          </p>

                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {durationLabels[leave.duration_type] || leave.duration_type}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* DURATION */}

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-600">
                        <Clock size={13} className="text-slate-400" />
                        {getDurationText(leave)}
                      </div>

                      {leave.duration_type === "HOURLY" && (
                        <p className="mt-1 text-[10px] text-slate-400">
                          {leave.start_time || "--"} - {leave.end_time || "--"}
                        </p>
                      )}
                    </td>

                    {/* LEAVE DATES */}

                    <td className="px-4 py-4">
                      <div className="whitespace-nowrap text-xs font-medium text-slate-700">
                        {formatDate(leave.start_date)}
                      </div>

                      {leave.start_date !== leave.end_date && (
                        <p className="mt-1 whitespace-nowrap text-[10px] text-slate-400">
                          to {formatDate(leave.end_date)}
                        </p>
                      )}
                    </td>

                    {/* REASON */}

                    <td className="max-w-[190px] px-4 py-4">
                      <div className="flex items-start gap-1.5">
                        <FileText
                          size={13}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <p
                          title={leave.reason}
                          className="line-clamp-2 text-xs leading-5 text-slate-600"
                        >
                          {leave.reason || "-"}
                        </p>
                      </div>
                    </td>

                    {/* APPLIED DATE */}

                    <td className="whitespace-nowrap px-4 py-4">
                      <p className="text-xs font-medium text-slate-600">
                        {formatDateTime(leave.createdAt)}
                      </p>
                    </td>

                    {/* STATUS */}

                    <td className="px-4 py-4">
                      <EmployeeLeaveStatusBadge status={leave.status} />
                    </td>

                    {/* ACTIONS */}

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-1.5">

                        {/* VIEW */}

                        <button
                          type="button"
                          onClick={() => onView(leave.uuid)}
                          title="View leave details"
                          aria-label="View leave details"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                        >
                          <Eye size={15} />
                        </button>

                        {/* APPROVE / REJECT */}

                        {leave.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={() => onApprove(leave.uuid)}
                              disabled={isProcessing}
                              title="Approve leave"
                              aria-label="Approve leave"
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-100 bg-white text-emerald-600 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-600" />
                              ) : (
                                <CheckCircle2 size={15} />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onReject(leave.uuid)}
                              disabled={isProcessing}
                              title="Reject leave"
                              aria-label="Reject leave"
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-100 bg-white text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <XCircle size={15} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                );
              })}

          </tbody>
        </table>
      </div>

      {/* FOOTER */}

      {!isLoading && leaves.length > 0 && (
        <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
          <p className="text-[10px] font-medium text-slate-400">
            Showing {leaves.length} leave request{leaves.length === 1 ? "" : "s"}
          </p>
        </div>
      )}

    </div>
  );
}
