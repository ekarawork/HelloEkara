
import type {
  EmployeeTaskPriority,
} from "@/src/types/admin/employeeTask.types";

import {
  ArrowDown,
  Minus,
  ArrowUp,
  Zap,
} from "lucide-react";

/* ========================= Props ========================= */

interface EmployeeTaskPriorityBadgeProps {
  priority: EmployeeTaskPriority;
  className?: string;
}

/* ========================= Priority Configuration ========================= */

const priorityConfig: Record<
  EmployeeTaskPriority,
  {
    label: string;
    badgeClass: string;
    iconClass: string;
    Icon: typeof ArrowDown;
  }
> = {
  LOW: {
    label: "Low",
    badgeClass: "border-slate-200 bg-slate-50 text-slate-600",
    iconClass: "text-slate-500",
    Icon: ArrowDown,
  },

  MEDIUM: {
    label: "Medium",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
    iconClass: "text-blue-600",
    Icon: Minus,
  },

  HIGH: {
    label: "High",
    badgeClass: "border-orange-200 bg-orange-50 text-orange-700",
    iconClass: "text-orange-600",
    Icon: ArrowUp,
  },

  URGENT: {
    label: "Urgent",
    badgeClass: "border-red-200 bg-red-50 text-red-700",
    iconClass: "text-red-600",
    Icon: Zap,
  },
};

/* ========================= Component ========================= */

const EmployeeTaskPriorityBadge = ({
  priority,
  className = "",
}: EmployeeTaskPriorityBadgeProps) => {
  const config = priorityConfig[priority];
  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-1 text-[9px] font-semibold leading-none ${config.badgeClass} ${className}`}
    >
      <Icon
        size={11}
        strokeWidth={2.3}
        className={config.iconClass}
      />

      {config.label}
    </span>
  );
};

export default EmployeeTaskPriorityBadge;
