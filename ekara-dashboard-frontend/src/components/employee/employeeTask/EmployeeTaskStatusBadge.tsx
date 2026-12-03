
"use client";

import {
  Clock3,
  CheckCircle2,
  Circle,
  AlertCircle,
  Ban,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import type {
  EmployeeTaskStatus,
} from "@/src/types/employee/employeeTask.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskStatusBadgeProps {
  status: EmployeeTaskStatus;
  showIcon?: boolean;
  size?: "sm" | "md";
}

/* =========================================================
   STATUS CONFIG
========================================================= */

interface StatusConfig {
  label: string;
  icon: LucideIcon;
  className: string;
}

const STATUS_CONFIG: Record<
  EmployeeTaskStatus,
  StatusConfig
> = {
  PENDING: {
    label: "Pending",
    icon: Circle,
    className:
      "bg-amber-50 text-amber-700 ring-amber-600/20",
  },

  IN_PROGRESS: {
    label: "In Progress",
    icon: Clock3,
    className:
      "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  },

  COMPLETED: {
    label: "Completed",
    icon: CheckCircle2,
    className:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },

  OVERDUE: {
    label: "Overdue",
    icon: AlertCircle,
    className:
      "bg-red-50 text-red-700 ring-red-600/20",
  },

  CANCELLED: {
    label: "Cancelled",
    icon: Ban,
    className:
      "bg-gray-100 text-gray-600 ring-gray-500/20",
  },
};

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskStatusBadge({
  status,
  showIcon = false,
  size = "sm",
}: EmployeeTaskStatusBadgeProps) {
  const config =
    STATUS_CONFIG[status] ?? STATUS_CONFIG.PENDING;

  const Icon = config.icon;

  const sizeClasses =
    size === "md"
      ? "px-3 py-1.5 text-sm gap-1.5"
      : "px-2.5 py-1 text-xs gap-1";

  const iconSize = size === "md" ? 15 : 12;

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full font-semibold ring-1 ring-inset ${config.className} ${sizeClasses}`}
    >
      {showIcon && (
        <Icon
          size={iconSize}
          strokeWidth={2}
        />
      )}

      {config.label}
    </span>
  );
}
