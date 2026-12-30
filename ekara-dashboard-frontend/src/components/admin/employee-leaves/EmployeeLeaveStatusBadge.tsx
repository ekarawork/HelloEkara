
"use client";

import {
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";

import type {
  EmployeeLeaveStatus,
} from "@/src/types/admin/employeeLeave.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveStatusBadgeProps {
  status: EmployeeLeaveStatus;
  className?: string;
}

/* =========================================================
   STATUS CONFIG
========================================================= */

const statusConfig = {
  PENDING: {
    label: "Pending",
    icon: Clock,
    className:
      "border-amber-200/80 bg-amber-50 text-amber-700",
    iconClass: "text-amber-600",
  },

  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    iconClass: "text-emerald-600",
  },

  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    className:
      "border-rose-200/80 bg-rose-50 text-rose-700",
    iconClass: "text-rose-600",
  },

  CANCELLED: {
    label: "Cancelled",
    icon: Ban,
    className:
      "border-slate-200 bg-slate-100/80 text-slate-600",
    iconClass: "text-slate-500",
  },
} as const;

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveStatusBadge({
  status,
  className = "",
}: EmployeeLeaveStatusBadgeProps) {
  const config = statusConfig[status];

  const Icon = config.icon;

  return (
    <span
      className={`
        inline-flex shrink-0 items-center gap-1.5
        whitespace-nowrap rounded-full
        border px-2.5 py-1.5
        text-[10px] font-bold tracking-wide
        shadow-[0_1px_2px_rgba(15,23,42,0.04)]
        transition-all duration-200
        ${config.className}
        ${className}
      `}
    >
      <Icon
        size={12}
        strokeWidth={2.3}
        className={config.iconClass}
      />

      {config.label}
    </span>
  );
}
