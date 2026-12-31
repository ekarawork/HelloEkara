"use client";

import {
  CalendarDays,
  Clock3,
  Clapperboard,
  UserRound,
  Users,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  CalendarClock,
  XCircle,
  FileText,
} from "lucide-react";

import type {
  ShootSchedule,
  ShootScheduleStatus,
} from "@/src/types/admin/shootSchedule.types";

/* =========================================================
   PROPS
========================================================= */

interface SocialCalendarShootScheduleCardProps {
  schedule: ShootSchedule;

  onView?: (schedule: ShootSchedule) => void;
  onEdit?: (schedule: ShootSchedule) => void;
  onDelete?: (schedule: ShootSchedule) => void;

  onConfirm?: (schedule: ShootSchedule) => void;
  onDelay?: (schedule: ShootSchedule) => void;
  onComplete?: (schedule: ShootSchedule) => void;
  onCancel?: (schedule: ShootSchedule) => void;

  compact?: boolean;
}

/* =========================================================
   STATUS STYLES
========================================================= */

const STATUS_STYLES: Record<
  ShootScheduleStatus,
  {
    label: string;
    badge: string;
    dot: string;
  }
> = {
  pending: {
    label: "Pending",
    badge:
      "bg-amber-100 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },

  confirmed: {
    label: "Confirmed",
    badge:
      "bg-blue-100 text-blue-800 border-blue-200",
    dot: "bg-blue-500",
  },

  delayed: {
    label: "Delayed",
    badge:
      "bg-orange-100 text-orange-800 border-orange-200",
    dot: "bg-orange-500",
  },

  completed: {
    label: "Completed",
    badge:
      "bg-emerald-100 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },

  cancelled: {
    label: "Cancelled",
    badge:
      "bg-red-100 text-red-800 border-red-200",
    dot: "bg-red-500",
  },
};

/* =========================================================
   DATE FORMATTER
========================================================= */

const formatDate = (value?: string | null): string => {
  if (!value) return "-";

  const datePart = value.slice(0, 10);
  const date = new Date(`${datePart}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* =========================================================
   TIME FORMATTER
========================================================= */

const formatTime = (value?: string | null): string => {
  if (!value) return "-";

  const [hourPart, minutePart] = value.split(":");

  const hour = Number(hourPart);
  const minute = Number(minutePart);

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return value;
  }

  const period = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  return `${formattedHour}:${String(minute).padStart(
    2,
    "0"
  )} ${period}`;
};

/* =========================================================
   CARD COMPONENT
========================================================= */

export default function SocialCalendarShootScheduleCard({
  schedule,
  onView,
  onEdit,
  onDelete,
  onConfirm,
  onDelay,
  onComplete,
  onCancel,
  compact = false,
}: SocialCalendarShootScheduleCardProps) {
  const statusStyle =
    STATUS_STYLES[schedule.status] ??
    STATUS_STYLES.pending;

  const clientName =
    schedule.client?.name ||
    `Client #${schedule.client_id}`;

  const employeeName =
    [
      schedule.employee?.first_name,
      schedule.employee?.last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    `Employee #${schedule.employee_id}`;

  const isSameDate =
    schedule.start_date?.slice(0, 10) ===
    schedule.end_date?.slice(0, 10);

  const dateLabel = isSameDate
    ? formatDate(schedule.start_date)
    : `${formatDate(schedule.start_date)} – ${formatDate(
        schedule.end_date
      )}`;

  const isClosed =
    schedule.status === "completed" ||
    schedule.status === "cancelled";

  const canConfirm =
    schedule.status === "pending" ||
    schedule.status === "delayed";

  const canDelay =
    schedule.status === "pending" ||
    schedule.status === "confirmed";

  const canComplete =
    schedule.status === "confirmed";

  const canDelete =
    schedule.status === "pending";

  const hasActions =
    onView ||
    (onEdit && !isClosed) ||
    (onDelete && canDelete) ||
    (onConfirm && canConfirm) ||
    (onDelay && canDelay) ||
    (onComplete && canComplete) ||
    (onCancel && !isClosed);

  return (
    <div
      className={`
        group/card relative
        flex w-full min-w-0 flex-col
        overflow-hidden rounded-xl
        border border-[#7C3AED]
        bg-[#6D28D9]
        shadow-sm
        transition-all duration-200
        hover:-translate-y-0.5
        hover:shadow-lg
        ${compact ? "p-2" : "p-3"}
      `}
    >
      {/* =========================================
          HEADER
      ========================================= */}

      <div className="flex min-w-0 items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <Clapperboard
            size={compact ? 12 : 16}
            className="shrink-0 text-[#DDD0FF]"
          />

          <span
            className={`
              truncate font-bold text-white
              ${compact ? "text-[10px]" : "text-sm"}
            `}
          >
            Shoot Schedule
          </span>
        </div>

        <span
          className="
            shrink-0 rounded-md
            bg-white/15 px-1.5 py-1
            text-[8px] font-bold
            tracking-wide text-white
          "
        >
          SHOOT
        </span>
      </div>

      {/* =========================================
          CLIENT NAME
      ========================================= */}

      <div className="mt-2 flex min-w-0 items-center gap-1.5">
        <UserRound
          size={compact ? 11 : 14}
          className="shrink-0 text-[#DDD0FF]"
        />

        <span
          className={`
            truncate font-semibold text-white
            ${compact ? "text-[10px]" : "text-sm"}
          `}
        >
          {clientName}
        </span>
      </div>

      {/* =========================================
          EMPLOYEE NAME
      ========================================= */}

      <div className="mt-1 flex min-w-0 items-center gap-1.5">
        <Users
          size={compact ? 11 : 14}
          className="shrink-0 text-white/65"
        />

        <span
          className={`
            truncate font-medium text-white/75
            ${compact ? "text-[9px]" : "text-xs"}
          `}
        >
          {employeeName}
        </span>
      </div>

      {/* =========================================
          SCHEDULE DETAILS
      ========================================= */}

      <button
        type="button"
        onClick={() => onView?.(schedule)}
        disabled={!onView}
        title="View shoot schedule details"
        className="
          mt-2 flex w-full min-w-0 flex-col
          items-start gap-1.5
          rounded-lg border border-white/15
          bg-black/10 p-2 text-left
          transition-colors
          hover:bg-black/20
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-white/60
          disabled:cursor-default
        "
      >
        {/* DATE */}

        <div className="flex w-full min-w-0 items-center gap-1.5">
          <CalendarDays
            size={compact ? 11 : 14}
            className="shrink-0 text-[#DDD0FF]"
          />

          <span
            className={`
              truncate font-medium text-white
              ${compact ? "text-[9px]" : "text-xs"}
            `}
          >
            {dateLabel}
          </span>
        </div>

        {/* TIME */}

        <div className="flex w-full min-w-0 items-center gap-1.5">
          <Clock3
            size={compact ? 11 : 14}
            className="shrink-0 text-[#DDD0FF]"
          />

          <span
            className={`
              truncate font-medium text-white/90
              ${compact ? "text-[9px]" : "text-xs"}
            `}
          >
            {formatTime(schedule.start_time)}
            {" – "}
            {formatTime(schedule.end_time)}
          </span>
        </div>

        {/* NOTES PREVIEW */}

        {!compact && schedule.notes && (
          <div className="mt-1 flex w-full min-w-0 items-start gap-1.5">
            <FileText
              size={14}
              className="mt-0.5 shrink-0 text-white/65"
            />

            <span className="line-clamp-3 break-words text-xs text-white/85">
              {schedule.notes}
            </span>
          </div>
        )}

        {/* VIEW DETAILS */}

        {onView && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[9px] font-semibold text-white/75">
            View details
            <Eye size={10} />
          </span>
        )}
      </button>

      {/* =========================================
          CANCELLATION REASON
      ========================================= */}

      {!compact &&
        schedule.status === "cancelled" &&
        schedule.cancellation_reason && (
          <div className="mt-2 rounded-lg border border-red-200/30 bg-red-950/20 p-2">
            <p className="text-[10px] font-bold text-red-100">
              Cancellation Reason
            </p>

            <p className="mt-1 break-words text-xs text-white/90">
              {schedule.cancellation_reason}
            </p>
          </div>
        )}

      {/* =========================================
          STATUS + ACTIONS
      ========================================= */}

      <div className="mt-2.5 flex min-w-0 flex-wrap items-center justify-between gap-1.5 border-t border-white/20 pt-2">
        {/* STATUS BADGE */}

        <span
          className={`
            inline-flex items-center gap-1
            rounded-md border px-1.5 py-1
            text-[8px] font-bold
            ${statusStyle.badge}
          `}
        >
          <span
            className={`
              h-1.5 w-1.5 rounded-full
              ${statusStyle.dot}
            `}
          />

          {statusStyle.label}
        </span>

        {/* ACTION BUTTONS */}

        {hasActions && (
          <div className="flex flex-wrap items-center gap-1">
            {/* VIEW */}

            {onView && (
              <button
                type="button"
                title="View schedule"
                aria-label="View schedule"
                onClick={() => onView(schedule)}
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded-md bg-white/15 text-white
                  transition-colors hover:bg-white/30
                "
              >
                <Eye size={13} />
              </button>
            )}

            {/* EDIT */}

            {onEdit && !isClosed && (
              <button
                type="button"
                title="Edit schedule"
                aria-label="Edit schedule"
                onClick={() => onEdit(schedule)}
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded-md bg-white/15 text-white
                  transition-colors hover:bg-white/30
                "
              >
                <Pencil size={13} />
              </button>
            )}

            {/* CONFIRM */}

            {onConfirm && canConfirm && (
              <button
                type="button"
                title="Confirm schedule"
                aria-label="Confirm schedule"
                onClick={() => onConfirm(schedule)}
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded-md bg-blue-500/30 text-blue-100
                  transition-colors hover:bg-blue-500/50
                "
              >
                <CheckCircle2 size={13} />
              </button>
            )}

            {/* DELAY */}

            {onDelay && canDelay && (
              <button
                type="button"
                title="Delay schedule"
                aria-label="Delay schedule"
                onClick={() => onDelay(schedule)}
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded-md bg-orange-500/30 text-orange-100
                  transition-colors hover:bg-orange-500/50
                "
              >
                <CalendarClock size={13} />
              </button>
            )}

            {/* COMPLETE */}

            {onComplete && canComplete && (
              <button
                type="button"
                title="Complete schedule"
                aria-label="Complete schedule"
                onClick={() => onComplete(schedule)}
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded-md bg-emerald-500/30 text-emerald-100
                  transition-colors hover:bg-emerald-500/50
                "
              >
                <CheckCircle2 size={13} />
              </button>
            )}

            {/* CANCEL */}

            {onCancel && !isClosed && (
              <button
                type="button"
                title="Cancel schedule"
                aria-label="Cancel schedule"
                onClick={() => onCancel(schedule)}
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded-md bg-red-500/30 text-red-100
                  transition-colors hover:bg-red-500/50
                "
              >
                <XCircle size={13} />
              </button>
            )}

            {/* DELETE */}

            {onDelete && canDelete && (
              <button
                type="button"
                title="Delete schedule"
                aria-label="Delete schedule"
                onClick={() => onDelete(schedule)}
                className="
                  flex h-6 w-6 items-center justify-center
                  rounded-md bg-red-500/30 text-red-100
                  transition-colors hover:bg-red-500/50
                "
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}