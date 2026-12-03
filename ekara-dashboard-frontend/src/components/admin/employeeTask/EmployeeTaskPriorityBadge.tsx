
import type {
  EmployeeTaskPriority,
} from "@/src/types/admin/employeeTask.types";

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
    dotClass: string;
    textClass: string;
  }
> = {
  LOW: {
    label: "Low",
    dotClass: "bg-slate-400",
    textClass: "text-slate-500",
  },

  MEDIUM: {
    label: "Medium",
    dotClass: "bg-blue-500",
    textClass: "text-blue-600",
  },

  HIGH: {
    label: "High",
    dotClass: "bg-orange-500",
    textClass: "text-orange-600",
  },

  URGENT: {
    label: "Urgent",
    dotClass: "bg-red-500",
    textClass: "text-red-600",
  },
};

/* ========================= Component ========================= */

const EmployeeTaskPriorityBadge = ({
  priority,
  className = "",
}: EmployeeTaskPriorityBadgeProps) => {
  const config = priorityConfig[priority];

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

export default EmployeeTaskPriorityBadge;
