
"use client";

import { useState } from "react";
import { Poppins } from "next/font/google";

import {
  Eye,
  XCircle,
  CalendarDays,
  Clock,
  FileText,
  Inbox,
  Ellipsis,
} from "lucide-react";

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

interface EmployeeLeaveTableProps {
  leaves: EmployeeLeave[];
  isLoading?: boolean;
  cancellingUuid?: string | null;
  onView: (uuid: string) => void;
  onCancel: (uuid: string) => void;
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

const getDurationText = (
  leave: EmployeeLeave
): string => {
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

/* =========================================================
   LOADING ROW
========================================================= */

const LoadingRow = () => (
  <tr>
    {Array.from({ length: 7 }).map((_, index) => (
      <td key={index} className="px-5 py-5">
        <div className="h-4 w-20 animate-pulse rounded-md bg-slate-100" />
      </td>
    ))}
  </tr>
);

/* =========================================================
   LOADING CARD
========================================================= */

const LoadingCard = () => (
  <div className="animate-pulse border-b border-slate-100 p-4 sm:p-5">
    <div className="flex items-center gap-3">
      <div className="h-11 w-11 rounded-xl bg-slate-100" />

      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-32 rounded bg-slate-100" />
        <div className="h-3 w-20 rounded bg-slate-100" />
      </div>

      <div className="h-7 w-20 rounded-full bg-slate-100" />
    </div>

    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-14 rounded-xl bg-slate-100" />
      ))}
    </div>
  </div>
);

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveTable({
  leaves,
  isLoading = false,
  cancellingUuid = null,
  onView,
  onCancel,
}: EmployeeLeaveTableProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  /* =======================================================
     ACTIONS
  ======================================================= */

  const handleView = (uuid: string) => {
    setOpenMenu(null);
    onView(uuid);
  };

  const handleCancel = (uuid: string) => {
    setOpenMenu(null);
    onCancel(uuid);
  };

  /* =======================================================
     ACTION BUTTON
  ======================================================= */

  const renderActionButton = (leave: EmployeeLeave) => {
    const isOpen = openMenu === leave.uuid;

    return (
      <button
        type="button"
        onClick={() =>
          setOpenMenu(isOpen ? null : leave.uuid)
        }
        aria-label={`Actions for ${leaveTypeLabels[leave.leave_type] || leave.leave_type}`}
        aria-expanded={isOpen}
        className={[
          "flex h-9 w-9 items-center justify-center rounded-xl",
          "border transition-all duration-200",
          isOpen
            ? "border-indigo-200 bg-indigo-50 text-[#2E3192] shadow-sm"
            : "border-transparent text-slate-400 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-700",
        ].join(" ")}
      >
        <Ellipsis size={19} strokeWidth={1.8} />
      </button>
    );
  };

  /* =======================================================
     ACTION MENU
  ======================================================= */

  const renderActionMenu = (leave: EmployeeLeave) => {
    if (openMenu !== leave.uuid) return null;

    return (
      <>
        <button
          type="button"
          aria-label="Close actions"
          tabIndex={-1}
          onClick={() => setOpenMenu(null)}
          className="fixed inset-0 z-[80] cursor-default"
        />

<div
  className={`absolute right-0 z-[90] w-40 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.14)] ${
    leaves.length > 0 &&
    leaves[leaves.length - 1]?.uuid === leave.uuid
      ? "bottom-full mb-1.5"
      : "top-full mt-1.5"
  }`}
>

          <button
            type="button"
            onClick={() => handleView(leave.uuid)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[11px] font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-[#2E3192]"
          >
            <Eye size={14} />
            View Details
          </button>

          {leave.status === "PENDING" && (
            <button
              type="button"
              disabled={cancellingUuid === leave.uuid}
              onClick={() => handleCancel(leave.uuid)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[11px] font-semibold text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {cancellingUuid === leave.uuid ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
              ) : (
                <XCircle size={14} />
              )}

              Cancel Request
            </button>
          )}

        </div>
      </>
    );
  };

  /* =======================================================
     LEAVE TYPE ICON
  ======================================================= */

  const renderLeaveIcon = () => (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm transition-transform duration-200 group-hover/row:scale-105">
      <CalendarDays size={17} />
    </div>
  );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} mt-5 w-full`}>

<div className="group relative w-full overflow-visible rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_10px_30px_rgba(46,49,146,0.06)]">
  
        {/* TOP ACCENT */}

        <div className="absolute left-0 top-0 z-10 h-[3px] w-full origin-left scale-x-0 bg-[#2E3192] transition-transform duration-300 group-hover:scale-x-100" />

        {/* =====================================================
            DESKTOP TABLE
        ===================================================== */}

        <div className="hidden w-full overflow-x-auto lg:block">

          <table className="w-full min-w-[1100px] border-collapse text-left">

            {/* HEADER */}

            <thead>
              <tr className="border-b border-indigo-100/70 bg-indigo-50/40">

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Leave Type
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Duration
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Leave Dates
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Reason
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Applied On
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Status
                </th>

                <th className="w-16 px-5 py-4" />

              </tr>
            </thead>

            {/* BODY */}

            <tbody>

              {isLoading && (
                <>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <LoadingRow key={index} />
                  ))}
                </>
              )}

              {!isLoading &&
                leaves.map((leave) => (
                  <tr
                    key={leave.uuid}
                    className="group/row border-b border-slate-100/80 transition-colors duration-200 last:border-b-0 hover:bg-indigo-50/25"
                  >

                    {/* LEAVE TYPE */}

                    <td className="px-5 py-4">

                      <div className="flex min-w-0 items-center gap-3">

                        {renderLeaveIcon()}

                        <div className="min-w-0">
                          <p className="whitespace-nowrap text-xs font-semibold text-slate-800">
                            {leaveTypeLabels[leave.leave_type] || leave.leave_type}
                          </p>

                          <p className="mt-1 text-[10px] font-medium text-slate-400">
                            {durationLabels[leave.duration_type] || leave.duration_type}
                          </p>
                        </div>

                      </div>

                    </td>

                    {/* DURATION */}

                    <td className="px-5 py-4">

                      <div className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-600">
                        <Clock size={13} className="text-slate-400" />
                        {getDurationText(leave)}
                      </div>

                      {leave.duration_type === "HOURLY" && (
                        <p className="mt-1 whitespace-nowrap text-[10px] text-slate-400">
                          {leave.start_time || "--"} - {leave.end_time || "--"}
                        </p>
                      )}

                    </td>

                    {/* LEAVE DATES */}

                    <td className="px-5 py-4">

                      <div className="whitespace-nowrap text-xs font-medium text-slate-600">
                        {formatDate(leave.start_date)}
                      </div>

                      {leave.start_date !== leave.end_date && (
                        <p className="mt-1 whitespace-nowrap text-[10px] text-slate-400">
                          to {formatDate(leave.end_date)}
                        </p>
                      )}

                    </td>

                    {/* REASON */}

                    <td className="max-w-[190px] px-5 py-4">

                      <div className="flex items-start gap-2">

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

                    {/* APPLIED ON */}

                    <td className="whitespace-nowrap px-5 py-4">

                      <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                        <Clock size={13} className="text-slate-400" />
                        {formatDateTime(leave.createdAt)}
                      </div>

                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <EmployeeLeaveStatusBadge status={leave.status} />
                    </td>

                    {/* ACTIONS */}

                    <td className="relative px-5 py-4">

                      <div className="flex justify-end">
                        {renderActionButton(leave)}
                      </div>

                      {renderActionMenu(leave)}

                    </td>

                  </tr>
                ))}

            </tbody>

          </table>

        </div>

        {/* =====================================================
            MOBILE / TABLET CARDS
        ===================================================== */}

        <div className="divide-y divide-slate-100 lg:hidden">

          {isLoading && (
            <>
              {Array.from({ length: 5 }).map((_, index) => (
                <LoadingCard key={index} />
              ))}
            </>
          )}

          {!isLoading &&
            leaves.map((leave) => (
              <div
                key={leave.uuid}
                className="relative p-4 transition-colors duration-200 hover:bg-indigo-50/20 sm:p-5"
              >

                {/* CARD TOP */}

                <div className="flex items-start justify-between gap-3">

                  <div className="flex min-w-0 items-center gap-3">

                    {renderLeaveIcon()}

                    <div className="min-w-0">

                      <p className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                        {leaveTypeLabels[leave.leave_type] || leave.leave_type}
                      </p>

                      <p className="mt-1 text-[10px] font-medium text-slate-400 sm:text-xs">
                        {durationLabels[leave.duration_type] || leave.duration_type}
                      </p>

                    </div>

                  </div>

                  <div className="flex shrink-0 items-center gap-2">

                    <EmployeeLeaveStatusBadge status={leave.status} />

                    <div className="relative">
                      {renderActionButton(leave)}
                      {renderActionMenu(leave)}
                    </div>

                  </div>

                </div>

                {/* DETAILS */}

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">

                  {/* DURATION */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Duration
                    </p>

                    <div className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-slate-700">
                      <Clock size={13} className="mt-0.5 shrink-0 text-[#2E3192]" />
                      <div>
                        <p>{getDurationText(leave)}</p>

                        {leave.duration_type === "HOURLY" && (
                          <p className="mt-1 text-[9px] font-medium text-slate-400">
                            {leave.start_time || "--"} - {leave.end_time || "--"}
                          </p>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* LEAVE DATES */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Leave Dates
                    </p>

                    <div className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-slate-700">
                      <CalendarDays size={13} className="mt-0.5 shrink-0 text-[#2E3192]" />

                      <div>
                        <p>{formatDate(leave.start_date)}</p>

                        {leave.start_date !== leave.end_date && (
                          <p className="mt-1 text-[9px] font-medium text-slate-400">
                            to {formatDate(leave.end_date)}
                          </p>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* APPLIED ON */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Applied On
                    </p>

                    <div className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-slate-700">
                      <Clock size={13} className="mt-0.5 shrink-0 text-[#2E3192]" />
                      {formatDateTime(leave.createdAt)}
                    </div>

                  </div>

                  {/* REASON */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Reason
                    </p>

                    <div className="mt-2 flex items-start gap-1.5 text-xs font-medium text-slate-600">
                      <FileText size={13} className="mt-0.5 shrink-0 text-[#2E3192]" />

                      <p
                        title={leave.reason}
                        className="line-clamp-2 leading-5"
                      >
                        {leave.reason || "-"}
                      </p>
                    </div>

                  </div>

                </div>

                {/* MOBILE ACTIONS */}

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">

                  <button
                    type="button"
                    onClick={() => handleView(leave.uuid)}
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 text-[10px] font-semibold text-[#2E3192] transition hover:border-indigo-200 hover:bg-indigo-100"
                  >
                    <Eye size={13} />
                    View Details
                  </button>

                  {leave.status === "PENDING" && (
                    <button
                      type="button"
                      onClick={() => handleCancel(leave.uuid)}
                      disabled={cancellingUuid === leave.uuid}
                      className="flex h-8 items-center gap-1.5 rounded-lg border border-red-100 bg-white px-3 text-[10px] font-semibold text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {cancellingUuid === leave.uuid ? (
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
                      ) : (
                        <XCircle size={13} />
                      )}

                      Cancel
                    </button>
                  )}

                </div>

              </div>
            ))}

        </div>

        {/* =====================================================
            EMPTY STATE
        ===================================================== */}

        {!isLoading && leaves.length === 0 && (

          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">

            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
              <Inbox size={22} />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              No leave requests found
            </p>

            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
              Your leave applications will appear here.
            </p>

          </div>

        )}

        {/* =====================================================
            FOOTER
        ===================================================== */}

        {!isLoading && leaves.length > 0 && (
          <div className="border-t border-slate-100 px-4 py-3 sm:px-5">

            <p className="text-[10px] font-medium text-slate-400">
              Showing {leaves.length} leave request{leaves.length === 1 ? "" : "s"}
            </p>

          </div>
        )}

      </div>

    </section>
  );
}
