
"use client";

import {
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";

import type {
  EmployeeLeaveStatus,
} from "@/src/types/employee/employeeLeave.types";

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
      "border-amber-200 bg-amber-50 text-amber-700",
  },

  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },

  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    className:
      "border-red-200 bg-red-50 text-red-700",
  },

  CANCELLED: {
    label: "Cancelled",
    icon: Ban,
    className:
      "border-slate-200 bg-slate-100 text-slate-600",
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
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${config.className} ${className}`}
    >
      <Icon
        size={12}
        strokeWidth={2.2}
      />

      {config.label}
    </span>
  );
}
