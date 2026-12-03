
"use client";

import {
  CalendarDays,
  FileText,
  Hash,
  Pencil,
  Trash2,
  User,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Radio,
} from "lucide-react";

import type {
  SocialCalendarLive,
  SocialCalendarLivePlatform,
  SocialCalendarLiveStatus,
} from "@/src/types/admin/socialCalendarLive.types";

/* ========================= TYPES ========================= */

interface SocialCalendarLiveDetailsProps {
  live: SocialCalendarLive;

  onEdit?: (live: SocialCalendarLive) => void;

  onDelete?: (live: SocialCalendarLive) => void;

  onStatusUpdate?: (
    live: SocialCalendarLive,
    status: "live" | "completed"
  ) => void;

  isLoading?: boolean;
}

/* ========================= LABELS ========================= */

const platformLabels: Record<
  SocialCalendarLivePlatform,
  string
> = {
  meta: "Meta",
  google: "Google",
};

const statusLabels: Record<
  SocialCalendarLiveStatus,
  string
> = {
  planned: "Planned",
  live: "Live",
  completed: "Completed",
  cancelled: "Cancelled",
  Overdue: "Overdue",
};

/* ========================= STATUS COLORS ========================= */

const getStatusClass = (
  status: SocialCalendarLiveStatus
): string => {
  switch (status) {
    case "planned":
      return "bg-blue-50 text-blue-600 border-blue-100";

    case "live":
      return "bg-emerald-50 text-emerald-600 border-emerald-100";

    case "completed":
      return "bg-green-50 text-green-600 border-green-100";

    case "cancelled":
      return "bg-slate-50 text-slate-600 border-slate-200";

    case "Overdue":
      return "bg-red-50 text-red-600 border-red-100";

    default:
      return "bg-slate-50 text-slate-600 border-slate-200";
  }
};

/* ========================= HELPERS ========================= */

const formatDate = (date?: string): string => {
  if (!date) {
    return "Not available";
  }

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

const formatDateTime = (date?: string): string => {
  if (!date) {
    return "Not available";
  }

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

const getEmployeeName = (
  live: SocialCalendarLive
): string => {
  const employee = live.employee;

  if (!employee) {
    return "Unknown Employee";
  }

  return `${employee.first_name || ""} ${
    employee.last_name || ""
  }`.trim() || "Unknown Employee";
};

const getInitials = (name: string): string => {
  const words = name
    .split(/\s+/)
    .filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
};

const getUserName = (
  user?: {
    first_name?: string;
    last_name?: string;
  } | null
): string => {
  if (!user) {
    return "";
  }

  return `${user.first_name || ""} ${
    user.last_name || ""
  }`.trim();
};

/* ========================= COMPONENT ========================= */

export default function SocialCalendarLiveDetails({
  live,
  onEdit,
  onDelete,
  onStatusUpdate,
  isLoading = false,
}: SocialCalendarLiveDetailsProps) {
  const employeeName = getEmployeeName(live);

  const createdByName = getUserName(live.createdBy);

  const updatedByName = getUserName(live.updatedBy);

  const canStartLive =
    live.status === "planned";

  const canCompleteLive =
    live.status === "live";

  const canUpdateStatus =
    onStatusUpdate &&
    (canStartLive || canCompleteLive);

  return (
    <div className="space-y-5">

      {/* ========================= LIVE HEADER ========================= */}

      <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">

        {/* EMPLOYEE INITIALS */}

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F0F0FF] text-sm font-semibold text-[#2E3192]">
          {getInitials(employeeName)}
        </div>

        {/* EMPLOYEE INFO */}

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-slate-900">
            {employeeName}
          </h3>

          <p className="truncate text-xs text-slate-400">
            {platformLabels[live.platform]}
            {" • "}
            Social Calendar Live
          </p>

          {live.employee?.email && (
            <p className="mt-0.5 truncate text-[10px] text-slate-400">
              {live.employee.email}
            </p>
          )}
        </div>

        {/* PLATFORM */}

        <div className="ml-auto shrink-0 rounded-full bg-[#F0F0FF] px-2.5 py-1 text-[10px] font-semibold text-[#2E3192]">
          {platformLabels[live.platform]}
        </div>

      </div>

      {/* ========================= LIVE INFORMATION ========================= */}

      <DetailSection title="Live Information">

        <DetailItem
          icon={<User size={15} />}
          label="Employee"
          value={employeeName}
        />

        <DetailItem
          icon={<CalendarDays size={15} />}
          label="Live date"
          value={formatDate(live.post_date)}
        />

        <DetailItem
          icon={<Radio size={15} />}
          label="Platform"
          value={platformLabels[live.platform]}
        />

        {live.employee?.email && (
          <DetailItem
            icon={<User size={15} />}
            label="Employee email"
            value={live.employee.email}
          />
        )}

      </DetailSection>

      {/* ========================= STATUS ========================= */}

      <DetailSection title="Status">

        <div className="flex items-center justify-between gap-3 border-b border-slate-50 px-3.5 py-3 last:border-b-0">

          <div className="min-w-0">
            <p className="text-[10px] text-slate-400">
              Current status
            </p>

            <p className="mt-0.5 text-xs font-medium text-slate-700">
              Live activity status
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusClass(
              live.status
            )}`}
          >
            {statusLabels[live.status]}
          </span>

        </div>

        {/* STATUS INFORMATION */}

        {live.status === "planned" && (
          <div className="flex items-start gap-3 px-3.5 py-3">

            <Clock3
              size={15}
              className="mt-0.5 shrink-0 text-blue-500"
            />

            <div>
              <p className="text-[10px] text-blue-500">
                Planned activity
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                This live activity is planned and has not started yet.
              </p>
            </div>

          </div>
        )}

        {live.status === "live" && (
          <div className="flex items-start gap-3 px-3.5 py-3">

            <Radio
              size={15}
              className="mt-0.5 shrink-0 text-emerald-500"
            />

            <div>
              <p className="text-[10px] text-emerald-600">
                Live in progress
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                This live activity has started and is currently in progress.
              </p>
            </div>

          </div>
        )}

        {live.status === "completed" && (
          <div className="flex items-start gap-3 px-3.5 py-3">

            <CheckCircle2
              size={15}
              className="mt-0.5 shrink-0 text-green-500"
            />

            <div>
              <p className="text-[10px] text-green-600">
                Live completed
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                This live activity has been successfully completed.
              </p>
            </div>

          </div>
        )}

        {live.status === "cancelled" && (
          <div className="flex items-start gap-3 px-3.5 py-3">

            <AlertCircle
              size={15}
              className="mt-0.5 shrink-0 text-slate-500"
            />

            <div>
              <p className="text-[10px] text-slate-500">
                Live cancelled
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                This live activity has been cancelled.
              </p>
            </div>

          </div>
        )}

        {live.status === "Overdue" && (
          <div className="flex items-start gap-3 px-3.5 py-3">

            <AlertCircle
              size={15}
              className="mt-0.5 shrink-0 text-red-500"
            />

            <div>
              <p className="text-[10px] text-red-500">
                Live overdue
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                The planned live date has passed and this activity is still incomplete.
              </p>
            </div>

          </div>
        )}

      </DetailSection>

      {/* ========================= NOTES ========================= */}

      <DetailSection title="Notes">

        <div className="px-3.5 py-3">

          {live.notes ? (
            <p className="whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">
              {live.notes}
            </p>
          ) : (
            <p className="text-xs italic text-slate-400">
              No notes added for this live activity.
            </p>
          )}

        </div>

      </DetailSection>

      {/* ========================= RECORD INFORMATION ========================= */}

      <DetailSection title="Record Information">

        <DetailItem
          icon={<Hash size={15} />}
          label="Live ID"
          value={live.uuid || "Not available"}
        />

        {createdByName && (
          <DetailItem
            icon={<User size={15} />}
            label="Created by"
            value={createdByName}
          />
        )}

        {updatedByName && (
          <DetailItem
            icon={<User size={15} />}
            label="Updated by"
            value={updatedByName}
          />
        )}

        <DetailItem
          icon={<CalendarDays size={15} />}
          label="Created at"
          value={formatDateTime(live.createdAt)}
        />

        <DetailItem
          icon={<CalendarDays size={15} />}
          label="Updated at"
          value={formatDateTime(live.updatedAt)}
        />

      </DetailSection>

      {/* ========================= ACTIONS ========================= */}

      {(
        onEdit ||
        onDelete ||
        canUpdateStatus
      ) && (
        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">

          {/* START LIVE */}

          {onStatusUpdate && canStartLive && (
            <button
              type="button"
              onClick={() => onStatusUpdate(live, "live")}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Radio size={13} />
              {isLoading ? "Updating..." : "Start Live"}
            </button>
          )}

          {/* COMPLETE LIVE */}

          {onStatusUpdate && canCompleteLive && (
            <button
              type="button"
              onClick={() => onStatusUpdate(live, "completed")}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 size={13} />
              {isLoading ? "Updating..." : "Mark Completed"}
            </button>
          )}

          {/* EDIT */}

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(live)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={13} />
              Edit
            </button>
          )}

          {/* DELETE */}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(live)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={13} />
              Delete
            </button>
          )}

        </div>
      )}

    </div>
  );
}

/* ========================= DETAIL SECTION ========================= */

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>

      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
        {title}
      </h4>

      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
        {children}
      </div>

    </section>
  );
}

/* ========================= DETAIL ITEM ========================= */

function DetailItem({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-slate-50 px-3.5 py-3 last:border-b-0">

      {icon && (
        <div className="shrink-0 text-slate-400">
          {icon}
        </div>
      )}

      <div className="min-w-0">
        <p className="text-[10px] text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 truncate text-xs font-medium text-slate-700">
          {value}
        </p>
      </div>

    </div>
  );
}
