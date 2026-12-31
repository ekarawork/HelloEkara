"use client";

import type { ReactNode } from "react";

import { Poppins } from "next/font/google";

import {
  CalendarDays,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Clock3,
  UserRound,
  UsersRound,
  FileText,
  Hash,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  CircleDot,
  Building2,
  Clapperboard,
  Database,
  RotateCw,
  X,
} from "lucide-react";

import type {
  ShootSchedule,
  ShootScheduleStatus,
} from "@/src/types/admin/shootSchedule.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarShootScheduleDetailsProps {
  schedule?: ShootSchedule | null;

  onEdit?: (schedule: ShootSchedule) => void;
  onDelete?: (schedule: ShootSchedule) => void;
  onConfirm?: (schedule: ShootSchedule) => void;
  onDelay?: (schedule: ShootSchedule) => void;
  onComplete?: (schedule: ShootSchedule) => void;
  onCancel?: (schedule: ShootSchedule) => void;
  onClose?: () => void;

  isLoading?: boolean;
}

/* =========================================================
   STATUS CONFIGURATION
========================================================= */

const statusLabels: Record<ShootScheduleStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  delayed: "Delayed",
  completed: "Completed",
  cancelled: "Cancelled",
};

const normalizeStatus = (status?: string): string =>
  (status || "").trim().toLowerCase();

const getStatusConfig = (status?: string) => {
  switch (normalizeStatus(status)) {
    case "pending":
      return {
        className: "bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
        icon: <Clock3 size={12} />,
      };

    case "confirmed":
      return {
        className: "bg-blue-50 text-blue-600",
        dot: "bg-blue-500",
        icon: <CalendarCheck size={12} />,
      };

    case "delayed":
      return {
        className: "bg-orange-50 text-orange-700",
        dot: "bg-orange-500",
        icon: <CalendarClock size={12} />,
      };

    case "completed":
      return {
        className: "bg-emerald-50 text-emerald-600",
        dot: "bg-emerald-500",
        icon: <CheckCircle2 size={12} />,
      };

    case "cancelled":
      return {
        className: "bg-red-50 text-red-600",
        dot: "bg-red-500",
        icon: <CalendarX size={12} />,
      };

    default:
      return {
        className: "bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
        icon: <CircleDot size={12} />,
      };
  }
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarShootScheduleDetails({
  schedule,
  onEdit,
  onDelete,
  onConfirm,
  onDelay,
  onComplete,
  onCancel,
  onClose,
  isLoading = false,
}: SocialCalendarShootScheduleDetailsProps) {
  /* =======================================================
     EMPTY STATE
  ======================================================== */

  if (!schedule) {
    return (
      <aside
        className={`${poppins.className} flex h-full min-h-[400px] w-full flex-col items-center justify-center border-l border-slate-200 bg-white px-6 text-center`}
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-[#2E3192] shadow-sm">
          <Clapperboard size={24} />
        </div>

        <h3 className="text-sm font-bold text-slate-800">
          No Shoot Schedule Selected
        </h3>

        <p className="mt-1 max-w-[240px] text-[11px] leading-5 text-slate-400">
          Select a shoot schedule from the calendar to view
          its complete details.
        </p>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#2E3192] px-4 py-2 text-[10px] font-semibold text-white"
          >
            <X size={13} />
            Close
          </button>
        )}
      </aside>
    );
  }

  /* =======================================================
     SCHEDULE INFORMATION
  ======================================================== */

  const clientName =
    schedule.client?.name?.trim() || "Unknown Client";

  const employeeName = schedule.employee
    ? [
        schedule.employee.first_name,
        schedule.employee.last_name,
      ]
        .filter(Boolean)
        .join(" ")
        .trim() || "Unknown Employee"
    : "Not Assigned";

  const createdByName = schedule.createdBy
    ? [
        schedule.createdBy.first_name,
        schedule.createdBy.last_name,
      ]
        .filter(Boolean)
        .join(" ")
        .trim()
    : "";

  const status = normalizeStatus(schedule.status);

  const statusLabel =
    statusLabels[status as ShootScheduleStatus] ||
    schedule.status;

  const statusConfig = getStatusConfig(status);

  const scheduleReference = schedule.uuid || `#${schedule.id}`;

  /* =======================================================
     ACTION PERMISSIONS
  ======================================================== */

  const canEdit =
    status === "pending" ||
    status === "confirmed" ||
    status === "delayed";

  const canConfirm =
    status === "pending" ||
    status === "delayed";

  const canDelay =
    status === "pending" ||
    status === "confirmed";

  const canComplete =
    status === "confirmed";

  const canCancel =
    status === "pending" ||
    status === "confirmed" ||
    status === "delayed";

  const hasWorkflowActions =
    (onConfirm && canConfirm) ||
    (onDelay && canDelay) ||
    (onComplete && canComplete) ||
    (onCancel && canCancel);

  /* =======================================================
     RENDER
  ======================================================== */

  return (
    <aside
      className={`${poppins.className} flex h-[600px] min-h-0 w-full flex-col overflow-hidden border-l border-slate-200 bg-[#F8FAFF] lg:h-full`}
    >
      {/* =================================================
          HEADER
      ================================================== */}

      <div className="relative shrink-0 overflow-hidden border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-blue-50/70 px-4 py-4 sm:px-5">
        <div className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-24 w-24 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">
              <Clapperboard size={19} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#2E3192]">
                  Admin Workspace
                </p>

                <span className="h-1 w-1 rounded-full bg-indigo-300" />

                <p className="text-[9px] font-medium text-slate-400">
                  Shoot Details
                </p>
              </div>

              <h2 className="mt-1 truncate text-sm font-bold text-slate-900">
                Shoot Schedule
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {onEdit && canEdit && (
              <button
                type="button"
                onClick={() => onEdit(schedule)}
                disabled={isLoading}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                title="Edit shoot schedule"
                aria-label="Edit shoot schedule"
              >
                <Pencil size={14} />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(schedule)}
                disabled={isLoading}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-400 shadow-sm transition hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                title="Delete shoot schedule"
                aria-label="Delete shoot schedule"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* =================================================
          SCROLLABLE CONTENT
      ================================================== */}

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4">
        <div className="space-y-5">

          {/* =============================================
              SHOOT OVERVIEW
          ============================================== */}

          <section>
            <SectionTitle
              icon={<FileText size={15} />}
              title="Shoot Overview"
            />

            <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-sm font-bold text-[#2E3192]">
                  {getInitials(clientName)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-medium uppercase tracking-wide text-slate-400">
                    Client Name
                  </p>

                  <h3 className="mt-0.5 break-words text-xs font-bold text-slate-800">
                    {clientName}
                  </h3>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <StatusBadge status={schedule.status} />

                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[9px] font-semibold text-slate-600">
                  <CalendarDays size={12} />

                  {formatDate(schedule.start_date)}
                </span>
              </div>
            </div>
          </section>

          {/* =============================================
              SCHEDULE STATUS
          ============================================== */}

          <section>
            <SectionTitle
              icon={<CircleDot size={15} />}
              title="Schedule Status"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div>
                <p className="text-[9px] font-medium text-slate-400">
                  Current Status
                </p>

                <p className="mt-1 text-[11px] font-semibold text-slate-700">
                  Shoot Schedule
                </p>
              </div>

              <StatusBadge status={schedule.status} />
            </div>
          </section>

          {/* =============================================
              CLIENT INFORMATION
          ============================================== */}

          <section>
            <SectionTitle
              icon={<Building2 size={15} />}
              title="Client Information"
            />

            <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                <Building2 size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="break-words text-xs font-semibold text-slate-800">
                  {clientName}
                </p>

                <p className="mt-1 text-[9px] text-slate-400">
                  Client
                </p>
              </div>
            </div>
          </section>

          {/* =============================================
              ASSIGNED EMPLOYEE
          ============================================== */}

          <section>
            <SectionTitle
              icon={<UsersRound size={15} />}
              title="Assigned Employee"
            />

            {schedule.employee ? (
              <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[11px] font-bold text-[#2E3192]">
                  {getInitials(employeeName)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words text-[11px] font-semibold text-slate-800">
                    {employeeName}
                  </p>

                  <p className="mt-1 text-[9px] text-slate-400">
                    Assigned Team Member
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                  <UsersRound size={17} />
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-slate-700">
                    Unassigned
                  </p>

                  <p className="mt-0.5 text-[9px] text-slate-400">
                    No employee assigned to this shoot.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* =============================================
              SCHEDULE INFORMATION
          ============================================== */}

          <section>
            <SectionTitle
              icon={<CalendarDays size={15} />}
              title="Schedule Information"
            />

            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
              <InfoCard
                label="Start Date"
                value={formatDate(schedule.start_date)}
                icon={<CalendarDays size={16} />}
                color="blue"
              />

              <InfoCard
                label="End Date"
                value={formatDate(schedule.end_date)}
                icon={<CalendarCheck size={16} />}
                color="violet"
              />

              <InfoCard
                label="Start Time"
                value={formatTime(schedule.start_time)}
                icon={<Clock3 size={16} />}
                color="blue"
              />

              <InfoCard
                label="End Time"
                value={formatTime(schedule.end_time)}
                icon={<CalendarClock size={16} />}
                color="amber"
              />
            </div>
          </section>

          {/* =============================================
              SHOOT NOTES
          ============================================== */}

          <section>
            <SectionTitle
              icon={<FileText size={15} />}
              title="Shoot Notes"
            />

            <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              {schedule.notes?.trim() ? (
                <p className="whitespace-pre-wrap break-words text-[11px] leading-6 text-slate-600">
                  {schedule.notes}
                </p>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3">
                  <FileText
                    size={15}
                    className="shrink-0 text-slate-300"
                  />

                  <p className="text-[10px] italic text-slate-400">
                    No notes added for this shoot.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* =============================================
              CANCELLATION REASON
          ============================================== */}

          {schedule.cancellation_reason?.trim() && (
            <section>
              <SectionTitle
                icon={<AlertCircle size={15} />}
                title="Cancellation Reason"
              />

              <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50/70 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-red-500 shadow-sm">
                  <AlertCircle size={16} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-red-600">
                    Cancellation Reason
                  </p>

                  <p className="mt-1 whitespace-pre-wrap break-words text-[11px] leading-5 text-red-600/90">
                    {schedule.cancellation_reason}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* =============================================
              WORKFLOW ACTIONS
          ============================================== */}

          {hasWorkflowActions && (
            <section>
              <SectionTitle
                icon={<CalendarCheck size={15} />}
                title="Schedule Actions"
              />

              <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
                {onConfirm && canConfirm && (
                  <button
                    type="button"
                    onClick={() => onConfirm(schedule)}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2E3192] px-3 py-2 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#242779] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CalendarCheck size={14} />
                    Confirm
                  </button>
                )}

                {onDelay && canDelay && (
                  <button
                    type="button"
                    onClick={() => onDelay(schedule)}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-orange-100 bg-orange-50 px-3 py-2 text-[10px] font-semibold text-orange-700 transition hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RotateCw size={14} />
                    Delay
                  </button>
                )}

                {onComplete && canComplete && (
                  <button
                    type="button"
                    onClick={() => onComplete(schedule)}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-[10px] font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle2 size={14} />
                    Complete
                  </button>
                )}

                {onCancel && canCancel && (
                  <button
                    type="button"
                    onClick={() => onCancel(schedule)}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CalendarX size={14} />
                    Cancel Shoot
                  </button>
                )}
              </div>
            </section>
          )}

          {/* =============================================
              RECORD INFORMATION
          ============================================== */}

          <section>
            <SectionTitle
              icon={<Database size={15} />}
              title="Record Information"
            />

            <div className="grid min-w-0 grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:grid-cols-2">
              <SimpleInfo
                label="Schedule ID"
                value={scheduleReference}
              />

              <SimpleInfo
                label="Status"
                value={statusLabel}
              />

              <SimpleInfo
                label="Assigned Employee"
                value={employeeName}
              />

              {createdByName && (
                <SimpleInfo
                  label="Created By"
                  value={createdByName}
                />
              )}

              <SimpleInfo
                label="Created At"
                value={formatDateTime(schedule.createdAt)}
              />

              <SimpleInfo
                label="Updated At"
                value={formatDateTime(schedule.updatedAt)}
              />
            </div>
          </section>
        </div>
      </div>

      {/* =================================================
          FIXED FOOTER
      ================================================== */}

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
            Shoot Reference
          </p>

          <p
            className="mt-0.5 truncate text-[10px] font-semibold text-slate-600"
            title={scheduleReference}
          >
            {scheduleReference}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onEdit && canEdit && (
            <button
              type="button"
              onClick={() => onEdit(schedule)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-[#2E3192] transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={12} />
              Edit
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E3192] px-3.5 py-2 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#242779] hover:shadow-md"
            >
              <X size={12} />
              Close
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

/* =========================================================
   SECTION TITLE
========================================================= */

function SectionTitle({
  icon,
  title,
}: {
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="mb-3 flex min-w-0 items-center gap-2">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
        {icon}
      </div>

      <h3 className="min-w-0 break-words text-[10px] font-bold uppercase tracking-[0.08em] text-slate-600">
        {title}
      </h3>
    </div>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status,
}: {
  status: ShootScheduleStatus | string;
}) {
  const config = getStatusConfig(status);

  const normalized = normalizeStatus(status);

  const label =
    statusLabels[normalized as ShootScheduleStatus] ||
    status;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9px] font-semibold ${config.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
      />

      {label}
    </span>
  );
}

/* =========================================================
   INFO CARD
========================================================= */

function InfoCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  color: "blue" | "amber" | "violet";
}) {
  const colors = {
    blue: {
      icon: "bg-blue-50 text-blue-600",
      accent: "bg-blue-100 group-hover:bg-blue-500",
    },

    amber: {
      icon: "bg-amber-50 text-amber-600",
      accent: "bg-amber-100 group-hover:bg-amber-500",
    },

    violet: {
      icon: "bg-violet-50 text-violet-600",
      accent: "bg-violet-100 group-hover:bg-violet-500",
    },
  }[color];

  return (
    <div className="group min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-[0_5px_16px_rgba(46,49,146,0.06)]">
      <div className="flex min-w-0 items-center gap-2">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${colors.icon}`}
        >
          {icon}
        </div>

        <p className="min-w-0 break-words text-[9px] font-medium text-slate-400">
          {label}
        </p>
      </div>

      <p className="mt-3 break-words text-xs font-bold text-slate-800">
        {value}
      </p>

      <div
        className={`mt-2 h-0.5 w-7 rounded-full transition-all duration-200 group-hover:w-12 ${colors.accent}`}
      />
    </div>
  );
}

/* =========================================================
   SIMPLE INFO
========================================================= */

function SimpleInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50/70 px-2.5 py-3 transition-colors hover:bg-indigo-50/50">
      <p className="text-[9px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-[10px] font-semibold leading-5 text-slate-700">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   GENERAL HELPERS
========================================================= */

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "CL"
  );
}

function formatDate(date?: string | null): string {
  if (!date) return "Not available";

  const parsedDate = new Date(
    `${date.slice(0, 10)}T00:00:00`
  );

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date?: string | null): string {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatTime(time?: string | null): string {
  if (!time) return "Not available";

  const match = time.match(/^(\d{1,2}):(\d{2})/);

  if (!match) return time;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours > 23 || minutes > 59) {
    return time;
  }

  const period = hours >= 12 ? "PM" : "AM";

  const hour12 = hours % 12 || 12;

  return `${String(hour12).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")} ${period}`;
}