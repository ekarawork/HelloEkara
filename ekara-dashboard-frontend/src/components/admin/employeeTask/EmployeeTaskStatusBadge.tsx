
import type {
  EmployeeTaskStatus,
} from "@/src/types/admin/employeeTask.types";

import {
  Clock3,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";

/* ========================= Props ========================= */

interface EmployeeTaskStatusBadgeProps {
  status: EmployeeTaskStatus;
  className?: string;
}

/* ========================= Status Configuration ========================= */

const statusConfig: Record<
  EmployeeTaskStatus,
  {
    label: string;
    iconClass: string;
    badgeClass: string;
    Icon: typeof Clock3;
  }
> = {
  PENDING: {
    label: "Pending",
    iconClass: "text-amber-600",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    Icon: Clock3,
  },

  IN_PROGRESS: {
    label: "In Progress",
    iconClass: "text-violet-600",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-700",
    Icon: RefreshCw,
  },

  COMPLETED: {
    label: "Completed",
    iconClass: "text-emerald-600",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icon: CheckCircle2,
  },

  OVERDUE: {
    label: "Overdue",
    iconClass: "text-rose-600",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
    Icon: AlertCircle,
  },

  CANCELLED: {
    label: "Cancelled",
    iconClass: "text-slate-500",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-600",
    Icon: XCircle,
  },
};

/* ========================= Component ========================= */

const EmployeeTaskStatusBadge = ({
  status,
  className = "",
}: EmployeeTaskStatusBadgeProps) => {
  const config = statusConfig[status];
  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-1 text-[9px] font-semibold leading-none ${config.badgeClass} ${className}`}
    >
      <Icon
        size={11}
        strokeWidth={2.2}
        className={config.iconClass}
      />

      {config.label}
    </span>
  );
};

export default EmployeeTaskStatusBadge;
