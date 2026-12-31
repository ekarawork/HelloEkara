"use client";

import type { ReactNode } from "react";

import {
  CalendarDays,
  CalendarRange,
  Clapperboard,
  Clock3,
  User,
  UserRound,
  Users,
  CheckCircle2,
  AlertCircle,
  StickyNote,
  Database,
  Hash,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  ClientShootSchedule,
} from "@/src/types/client/shootSchedule.types";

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

interface SocialCalendarShootScheduleDetailsProps {
  schedule: ClientShootSchedule;

  onApprove?: (schedule: ClientShootSchedule) => void;

  isApproving?: boolean;
}

/* =========================================================
   STATUS LABELS
========================================================= */

const statusLabels: Record<
  ClientShootSchedule["status"],
  string
> = {
  pending: "Pending",
  confirmed: "Confirmed",
  delayed: "Delayed",
  completed: "Completed",
  cancelled: "Cancelled",
};

/* =========================================================
   STATUS COLORS
========================================================= */

const getStatusClass = (
  status: ClientShootSchedule["status"]
): string => {
  switch (status) {
    case "pending":
      return "border-amber-100 bg-amber-50 text-amber-600";

    case "confirmed":
      return "border-blue-100 bg-blue-50 text-blue-600";

    case "delayed":
      return "border-orange-100 bg-orange-50 text-orange-600";

    case "completed":
      return "border-emerald-100 bg-emerald-50 text-emerald-600";

    case "cancelled":
      return "border-red-100 bg-red-50 text-red-600";

    default:
      return "border-slate-200 bg-slate-50 text-slate-600";
  }
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (
  date?: string | null
): string => {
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
};

const formatDateTime = (
  date?: string | null
): string => {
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
  });
};

const formatTime = (
  time?: string | null
): string => {
  if (!time) return "Not available";

  const match = time.match(
    /^(\d{2}):(\d{2})(?::\d{2})?$/
  );

  if (!match) return time;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours > 23 || minutes > 59) {
    return time;
  }

  const period = hours >= 12 ? "PM" : "AM";

  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${match[2]} ${period}`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarShootScheduleDetails({
  schedule,
  onApprove,
  isApproving = false,
}: SocialCalendarShootScheduleDetailsProps) {
  return (
    <div
      className={`
        ${poppins.className}
        box-border
        w-full min-w-0 max-w-full
        space-y-5
        overflow-x-clip
      `}
    >
      {/* =====================================================
          SHOOT SCHEDULE HEADER
      ===================================================== */}

      <div
        className="
          relative box-border
          w-full min-w-0 max-w-full
          overflow-hidden
          rounded-2xl
          border border-indigo-100
          bg-gradient-to-br
          from-indigo-50/80 via-white to-blue-50/60
          p-3 sm:p-5
        "
      >
        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative flex w-full min-w-0 items-center gap-2.5 sm:gap-3">

          {/* SHOOT ICON */}

          <div
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl
              border border-indigo-100
              bg-white text-[#2E3192]
              shadow-sm
              sm:h-14 sm:w-14
            "
          >
            <Clapperboard
              size={24}
              strokeWidth={1.8}
            />
          </div>

          {/* HEADER DETAILS */}

          <div className="min-w-0 flex-1">

            <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
              Shoot Schedule
            </h3>

            <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">

              <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                {schedule.client?.name || "Client"}
              </span>

              <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />

              <span className="text-[10px] font-medium text-[#2E3192]">
                {formatDate(schedule.start_date)}
              </span>

            </div>

          </div>

          {/* HEADER STATUS */}

          <div
            className={`
              hidden shrink-0
              rounded-xl border
              px-3 py-2
              text-[10px] font-semibold
              sm:block
              ${getStatusClass(schedule.status)}
            `}
          >
            {statusLabels[schedule.status]}
          </div>

          {/* HEADER ICON */}

          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm lg:flex">
            <CalendarRange
              size={19}
              strokeWidth={1.8}
            />
          </div>

        </div>

        {/* MOBILE STATUS */}

        <div className="relative mt-3 sm:hidden">
          <span
            className={`
              inline-flex rounded-lg border
              px-2.5 py-1
              text-[10px] font-semibold
              ${getStatusClass(schedule.status)}
            `}
          >
            {statusLabels[schedule.status]}
          </span>
        </div>

      </div>

      {/* =====================================================
          SCHEDULE INFORMATION
      ===================================================== */}

      <DetailSection
        title="Schedule Information"
        icon={<Database size={16} />}
      >
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<Clapperboard size={16} />}
            label="Schedule Type"
            value="Shoot Schedule"
          />

          <DetailItem
            icon={<ShieldCheck size={16} />}
            label="Current Status"
            value={statusLabels[schedule.status]}
          />

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="Start Date"
            value={formatDate(schedule.start_date)}
          />

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="End Date"
            value={formatDate(schedule.end_date)}
          />

        </div>
      </DetailSection>

      {/* =====================================================
          SHOOT DATE & TIME
      ===================================================== */}

      <DetailSection
        title="Shoot Date & Time"
        icon={<CalendarRange size={16} />}
      >
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="Shoot Start Date"
            value={formatDate(schedule.start_date)}
          />

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="Shoot End Date"
            value={formatDate(schedule.end_date)}
          />

          <DetailItem
            icon={<Clock3 size={16} />}
            label="Start Time"
            value={formatTime(schedule.start_time)}
          />

          <DetailItem
            icon={<Clock3 size={16} />}
            label="End Time"
            value={formatTime(schedule.end_time)}
          />

        </div>
      </DetailSection>

      {/* =====================================================
          CLIENT & EMPLOYEE INFORMATION
      ===================================================== */}

      <DetailSection
        title="Client & Employee Information"
        icon={<Users size={16} />}
      >
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<User size={16} />}
            label="Client Name"
            value={schedule.client?.name || "Not available"}
          />

          <DetailItem
            icon={<UserRound size={16} />}
            label="Assigned Employee"
            value={schedule.employee?.name || "Not assigned"}
          />

        </div>
      </DetailSection>

      {/* =====================================================
          SCHEDULE STATUS
      ===================================================== */}

      <DetailSection
        title="Schedule Status"
        icon={<ShieldCheck size={16} />}
      >
        <div
          className="
            flex w-full min-w-0 items-center gap-2
            overflow-hidden rounded-xl
            border border-slate-200/80
            bg-slate-50/70
            px-2.5 py-3 sm:px-3
          "
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm">

            {schedule.status === "cancelled" ? (
              <XCircle size={16} />
            ) : schedule.status === "delayed" ? (
              <AlertCircle size={16} />
            ) : schedule.status === "pending" ? (
              <Clock3 size={16} />
            ) : (
              <CheckCircle2 size={16} />
            )}

          </div>

          <div className="min-w-0 flex-1">

            <p className="text-[10px] font-medium text-slate-400">
              Current Schedule Status
            </p>

            <div className="mt-1">
              <span
                className={`
                  inline-flex max-w-full
                  rounded-full border
                  px-2.5 py-1
                  text-[10px] font-semibold
                  ${getStatusClass(schedule.status)}
                `}
              >
                {statusLabels[schedule.status]}
              </span>
            </div>

          </div>

        </div>

        {/* CONFIRMED MESSAGE */}

        {schedule.status === "confirmed" && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-3">

            <CheckCircle2
              size={17}
              className="shrink-0 text-blue-600"
            />

            <p className="text-[11px] font-semibold text-blue-700">
              Your shoot schedule has been confirmed.
            </p>

          </div>
        )}

        {/* COMPLETED MESSAGE */}

        {schedule.status === "completed" && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-3">

            <CheckCircle2
              size={17}
              className="shrink-0 text-emerald-600"
            />

            <p className="text-[11px] font-semibold text-emerald-700">
              This shoot has been completed.
            </p>

          </div>
        )}

        {/* DELAYED MESSAGE */}

        {schedule.status === "delayed" && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-orange-100 bg-orange-50/60 px-3 py-3">

            <AlertCircle
              size={17}
              className="shrink-0 text-orange-600"
            />

            <p className="text-[11px] font-semibold text-orange-700">
              This shoot schedule has been delayed.
            </p>

          </div>
        )}

        {/* CANCELLED MESSAGE */}

        {schedule.status === "cancelled" && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50/60 px-3 py-3">

            <XCircle
              size={17}
              className="shrink-0 text-red-600"
            />

            <p className="text-[11px] font-semibold text-red-700">
              This shoot schedule has been cancelled.
            </p>

          </div>
        )}

      </DetailSection>

      {/* =====================================================
          NOTES
      ===================================================== */}

      <DetailSection
        title="Notes"
        icon={<StickyNote size={16} />}
      >
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-3">

          {schedule.notes?.trim() ? (
            <p className="whitespace-pre-wrap break-words text-xs font-medium leading-6 text-slate-600">
              {schedule.notes}
            </p>
          ) : (
            <div className="flex items-center gap-2 text-slate-400">

              <FileText size={15} />

              <p className="text-xs italic">
                No notes added for this schedule.
              </p>

            </div>
          )}

        </div>
      </DetailSection>

      {/* =====================================================
          CANCELLATION REASON
      ===================================================== */}

      {schedule.status === "cancelled" && (
        <DetailSection
          title="Cancellation Reason"
          icon={<XCircle size={16} />}
        >
          <div className="rounded-xl border border-red-100 bg-red-50/50 px-3 py-3">

            {schedule.cancellation_reason?.trim() ? (
              <p className="whitespace-pre-wrap break-words text-xs font-medium leading-6 text-red-700">
                {schedule.cancellation_reason}
              </p>
            ) : (
              <p className="text-xs italic text-slate-500">
                No cancellation reason provided.
              </p>
            )}

          </div>
        </DetailSection>
      )}

      {/* =====================================================
          RECORD INFORMATION
      ===================================================== */}

      <DetailSection
        title="Record Information"
        icon={<Clock3 size={16} />}
      >
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<Hash size={16} />}
            label="Schedule ID"
            value={schedule.uuid || "Not available"}
          />

          <DetailItem
            icon={<User size={16} />}
            label="Client"
            value={schedule.client?.name || "Your account"}
          />

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="Created At"
            value={formatDateTime(schedule.createdAt)}
          />

          <DetailItem
            icon={<Clock3 size={16} />}
            label="Updated At"
            value={formatDateTime(schedule.updatedAt)}
          />

        </div>
      </DetailSection>

{/* CLIENT APPROVAL */}

{schedule.status === "pending" && onApprove && (
  <div
    className="
      flex flex-col gap-3 rounded-2xl
      border border-emerald-100
      bg-emerald-50/60 p-4
      sm:flex-row sm:items-center
      sm:justify-between
    "
  >
    <div className="min-w-0">
      <h4 className="text-sm font-semibold text-emerald-800">
        Approve Shoot Schedule
      </h4>

      <p className="mt-1 text-xs text-slate-500">
        Please review the shoot schedule before confirming.
      </p>
    </div>

    <button
      type="button"
      onClick={() => onApprove(schedule)}
      disabled={isApproving}
      className="
        inline-flex items-center justify-center
        gap-2 rounded-xl bg-emerald-600
        px-4 py-2.5 text-xs font-semibold text-white
        shadow-sm transition-all
        hover:bg-emerald-700
        disabled:cursor-not-allowed
        disabled:opacity-50
      "
    >
      {isApproving ? (
        <span
          className="
            h-4 w-4 animate-spin rounded-full
            border-2 border-white
            border-t-transparent
          "
        />
      ) : (
        <CheckCircle2 size={16} />
      )}

      {isApproving ? "Approving..." : "Approve Shoot"}
    </button>
  </div>
)}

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

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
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
  value: string;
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

        <p
          title={value}
          className="
            mt-1
            text-xs font-semibold leading-5
            text-slate-700
            [overflow-wrap:anywhere]
          "
        >
          {value}
        </p>

      </div>

    </div>
  );
}