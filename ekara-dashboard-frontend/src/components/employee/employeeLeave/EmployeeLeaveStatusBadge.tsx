
"use client";

import { Poppins } from "next/font/google";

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
      "border-amber-200/80 bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700",
    iconClassName: "text-amber-600",
    dotClassName: "bg-amber-500",
  },

  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "border-emerald-200/80 bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700",
    iconClassName: "text-emerald-600",
    dotClassName: "bg-emerald-500",
  },

  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    className:
      "border-red-200/80 bg-gradient-to-r from-red-50 to-rose-50 text-red-700",
    iconClassName: "text-red-600",
    dotClassName: "bg-red-500",
  },

  CANCELLED: {
    label: "Cancelled",
    icon: Ban,
    className:
      "border-slate-200 bg-gradient-to-r from-slate-50 to-gray-100 text-slate-600",
    iconClassName: "text-slate-500",
    dotClassName: "bg-slate-400",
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
        ${poppins.className}
        inline-flex shrink-0
        items-center gap-1.5
        whitespace-nowrap
        rounded-full
        border
        px-2.5 py-1
        text-[10px] font-semibold
        tracking-[0.01em]
        shadow-[0_1px_2px_rgba(15,23,42,0.04)]
        transition-colors duration-200
        ${config.className}
        ${className}
      `}
    >
      <Icon
        size={12}
        strokeWidth={2.3}
        className={config.iconClassName}
      />

      {config.label}
    </span>
  );
}
