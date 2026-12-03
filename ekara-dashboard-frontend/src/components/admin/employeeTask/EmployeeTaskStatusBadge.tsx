
import type {
  EmployeeTaskStatus,
} from "@/src/types/admin/employeeTask.types";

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
    dotClass: string;
    textClass: string;
  }
> = {
  PENDING: {
    label: "Pending",
    dotClass: "bg-amber-500",
    textClass: "text-amber-600",
  },

  IN_PROGRESS: {
    label: "In Progress",
    dotClass: "bg-blue-500",
    textClass: "text-blue-600",
  },

  COMPLETED: {
    label: "Completed",
    dotClass: "bg-green-500",
    textClass: "text-green-600",
  },

  OVERDUE: {
    label: "Overdue",
    dotClass: "bg-red-500",
    textClass: "text-red-600",
  },

  CANCELLED: {
    label: "Cancelled",
    dotClass: "bg-slate-400",
    textClass: "text-slate-500",
  },
};

/* ========================= Component ========================= */

const EmployeeTaskStatusBadge = ({
  status,
  className = "",
}: EmployeeTaskStatusBadgeProps) => {
  const config = statusConfig[status];

  return (
    <div
      className={`inline-flex items-center gap-2 whitespace-nowrap ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.dotClass}`}
      />

      <span
        className={`text-xs font-medium ${config.textClass}`}
      >
        {config.label}
      </span>
    </div>
  );
};

export default EmployeeTaskStatusBadge;
