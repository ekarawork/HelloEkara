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
  Globe,
  Mail,
  Sparkles,
  CircleDot,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  SocialCalendarLive,
  SocialCalendarLivePlatform,
  SocialCalendarLiveStatus,
} from "@/src/types/admin/socialCalendarLive.types";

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

/* =========================================================
   LABELS
========================================================= */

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

/* =========================================================
   STATUS CONFIG
========================================================= */

const getStatusConfig = (status: SocialCalendarLiveStatus) => {
  switch (status) {
    case "planned":
      return {
        className: "border-blue-100 bg-blue-50 text-blue-600",
        dot: "bg-blue-500",
        icon: <Clock3 size={12} />,
        title: "Planned activity",
        description:
          "This live activity is planned and has not started yet.",
        messageClass: "border-blue-100 bg-blue-50/70",
        iconClass: "bg-white text-blue-500",
        titleClass: "text-blue-600",
      };

    case "live":
      return {
        className: "border-emerald-100 bg-emerald-50 text-emerald-600",
        dot: "bg-emerald-500",
        icon: <Radio size={12} />,
        title: "Live in progress",
        description:
          "This live activity has started and is currently in progress.",
        messageClass: "border-emerald-100 bg-emerald-50/70",
        iconClass: "bg-white text-emerald-500",
        titleClass: "text-emerald-600",
      };

    case "completed":
      return {
        className: "border-green-100 bg-green-50 text-green-600",
        dot: "bg-green-500",
        icon: <CheckCircle2 size={12} />,
        title: "Live completed",
        description:
          "This live activity has been successfully completed.",
        messageClass: "border-green-100 bg-green-50/70",
        iconClass: "bg-white text-green-500",
        titleClass: "text-green-600",
      };

    case "cancelled":
      return {
        className: "border-slate-200 bg-slate-50 text-slate-600",
        dot: "bg-slate-400",
        icon: <AlertCircle size={12} />,
        title: "Live cancelled",
        description:
          "This live activity has been cancelled.",
        messageClass: "border-slate-200 bg-slate-50",
        iconClass: "bg-white text-slate-500",
        titleClass: "text-slate-600",
      };

    case "Overdue":
      return {
        className: "border-red-100 bg-red-50 text-red-600",
        dot: "bg-red-500",
        icon: <AlertCircle size={12} />,
        title: "Live overdue",
        description:
          "The planned live date has passed and this activity is still incomplete.",
        messageClass: "border-red-100 bg-red-50/70",
        iconClass: "bg-white text-red-500",
        titleClass: "text-red-600",
      };

    default:
      return {
        className: "border-slate-200 bg-slate-50 text-slate-600",
        dot: "bg-slate-400",
        icon: <CircleDot size={12} />,
        title: "Live activity",
        description: "Live activity status information.",
        messageClass: "border-slate-200 bg-slate-50",
        iconClass: "bg-white text-slate-500",
        titleClass: "text-slate-600",
      };
  }
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date?: string): string => {
  if (!date) return "Not available";

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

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

const getEmployeeName = (
  live: SocialCalendarLive
): string => {
  const employee = live.employee;

  if (!employee) {
    return "Unknown Employee";
  }

  return (
    `${employee.first_name || ""} ${
      employee.last_name || ""
    }`.trim() || "Unknown Employee"
  );
};

const getInitials = (name: string): string => {
  const words = name.split(/\s+/).filter(Boolean);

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
  if (!user) return "";

  return `${user.first_name || ""} ${
    user.last_name || ""
  }`.trim();
};

/* =========================================================
   COMPONENT
========================================================= */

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

  const canStartLive = live.status === "planned";

  const canCompleteLive = live.status === "live";

  const canUpdateStatus =
    onStatusUpdate && (canStartLive || canCompleteLive);

  const statusConfig = getStatusConfig(live.status);

  return (
    <div className={`${poppins.className} w-full min-w-0 space-y-5`}>

      {/* =====================================================
          LIVE HEADER
      ===================================================== */}

      <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 p-4">

        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/40 blur-2xl" />

        <div className="relative flex min-w-0 items-center gap-3">

          {/* EMPLOYEE AVATAR */}

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E3192] to-[#5558C9] text-sm font-bold text-white shadow-md shadow-indigo-200">
            {getInitials(employeeName)}
          </div>

          {/* EMPLOYEE DETAILS */}

          <div className="min-w-0 flex-1">

            <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-indigo-400">
              Social Calendar Live
            </p>

            <h3 className="truncate text-sm font-bold text-slate-800">
              {employeeName}
            </h3>

            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-medium text-slate-500">

              <span className="inline-flex items-center gap-1">
                <Globe size={13} />
                {platformLabels[live.platform]}
              </span>

              <span className="text-slate-300">•</span>

              <span>Live Activity</span>

            </div>

            {live.employee?.email && (
              <p className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-[9px] text-slate-400">
                <Mail size={11} className="shrink-0" />
                {live.employee.email}
              </p>
            )}

          </div>

          {/* PLATFORM BADGE */}

          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-1.5 text-[9px] font-bold text-[#2E3192]">
            <Globe size={12} />
            {platformLabels[live.platform]}
          </div>

        </div>
      </div>

      {/* =====================================================
          LIVE INFORMATION
      ===================================================== */}

      <DetailSection
        title="Live Information"
        description="Employee assignment and live activity details."
        icon={<Radio size={15} />}
      >

        <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">

          <DetailCard
            icon={<User size={15} />}
            label="Employee"
            value={employeeName}
          />

          <DetailCard
            icon={<CalendarDays size={15} />}
            label="Live date"
            value={formatDate(live.post_date)}
          />

          <DetailCard
            icon={<Globe size={15} />}
            label="Platform"
            value={platformLabels[live.platform]}
          />

          {live.employee?.email && (
            <DetailCard
              icon={<Mail size={15} />}
              label="Employee email"
              value={live.employee.email}
            />
          )}

        </div>
      </DetailSection>

      {/* =====================================================
          STATUS
      ===================================================== */}

      <DetailSection
        title="Status"
        description="Current live activity progress."
        icon={<CircleDot size={15} />}
      >

        {/* CURRENT STATUS */}

        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-3.5 py-3.5">

          <div className="min-w-0">
            <p className="text-[10px] font-medium text-slate-400">
              Current status
            </p>

            <p className="mt-0.5 text-[11px] font-semibold text-slate-700">
              Live activity status
            </p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold ${statusConfig.className}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`}
            />

            {statusLabels[live.status]}
          </span>

        </div>

        {/* STATUS MESSAGE */}

        <div className="p-3">

          <div className={`flex items-start gap-3 rounded-xl border p-3 ${statusConfig.messageClass}`}>

            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-sm ${statusConfig.iconClass}`}>
              {statusConfig.icon}
            </div>

            <div className="min-w-0 flex-1">

              <p className={`text-[10px] font-bold ${statusConfig.titleClass}`}>
                {statusConfig.title}
              </p>

              <p className="mt-1 text-[10px] leading-5 text-slate-500">
                {statusConfig.description}
              </p>

            </div>

          </div>

        </div>

      </DetailSection>

      {/* =====================================================
          NOTES
      ===================================================== */}

      <DetailSection
        title="Notes"
        description="Additional instructions and activity information."
        icon={<FileText size={15} />}
      >

        <div className="p-3.5">

          {live.notes ? (
            <p className="whitespace-pre-wrap break-words text-[11px] leading-6 text-slate-600">
              {live.notes}
            </p>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3">

              <FileText size={14} className="text-slate-300" />

              <p className="text-[10px] italic text-slate-400">
                No notes added for this live activity.
              </p>

            </div>
          )}

        </div>
      </DetailSection>

      {/* =====================================================
          RECORD INFORMATION
      ===================================================== */}

      <DetailSection
        title="Record Information"
        description="Creation and modification details."
        icon={<Hash size={15} />}
      >

        <div className="space-y-0">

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

        </div>
      </DetailSection>

      {/* =====================================================
          ACTION BUTTONS
      ===================================================== */}

      {(onEdit || onDelete || canUpdateStatus) && (
        <div className="sticky bottom-0 z-10 -mx-1 border-t border-slate-100 bg-white/95 px-1 py-3 backdrop-blur-sm">

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">

            {/* START LIVE */}

            {onStatusUpdate && canStartLive && (
              <button
                type="button"
                onClick={() => onStatusUpdate(live, "live")}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-4 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(22,163,74,0.15)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_16px_rgba(22,163,74,0.2)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Radio size={14} />

                {isLoading ? "Updating..." : "Start Live"}
              </button>
            )}

            {/* COMPLETE LIVE */}

            {onStatusUpdate && canCompleteLive && (
              <button
                type="button"
                onClick={() => onStatusUpdate(live, "completed")}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-4 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(22,163,74,0.15)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_16px_rgba(22,163,74,0.2)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <CheckCircle2 size={14} />

                {isLoading ? "Updating..." : "Mark Completed"}
              </button>
            )}

            {/* EDIT */}

            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(live)}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 text-[11px] font-semibold text-[#2E3192] transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Pencil size={14} />
                Edit
              </button>
            )}

            {/* DELETE */}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(live)}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-white px-4 text-[11px] font-semibold text-red-500 transition-all duration-200 hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Trash2 size={14} />
                Delete
              </button>
            )}

          </div>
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
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0">

      <div className="mb-2.5 flex items-center gap-2.5">

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h4 className="text-[11px] font-bold text-slate-800">
            {title}
          </h4>

          <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400">
            {description}
          </p>
        </div>

      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   DETAIL CARD
========================================================= */

function DetailCard({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-3 transition-colors hover:border-indigo-100 hover:bg-indigo-50/30">

      {icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">

        <p className="text-[9px] font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-700">
          {value}
        </p>

      </div>
    </div>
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
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-b border-slate-100 px-3.5 py-3 last:border-b-0">

      {icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">

        <p className="text-[9px] font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 break-words text-[10px] font-semibold text-slate-700 sm:text-[11px]">
          {value}
        </p>

      </div>

    </div>
  );
}