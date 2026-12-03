
"use client";

import {
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";

import type { EmployeeTaskStatus } from "@/src/types/employee/employeeTask.types";

/* ========================= Types ========================= */

interface EmployeeTaskTabsProps {
  activeTab: EmployeeTaskStatus;
  onTabChange: (status: EmployeeTaskStatus) => void;
  counts?: Record<EmployeeTaskStatus, number>;
}

/* ========================= Tab Configuration ========================= */

const TASK_TABS: {
  value: EmployeeTaskStatus;
  label: string;
  icon: React.ElementType;
}[] = [
  {
    value: "PENDING",
    label: "Pending",
    icon: Clock,
  },
  {
    value: "IN_PROGRESS",
    label: "In Progress",
    icon: RefreshCw,
  },
  {
    value: "COMPLETED",
    label: "Completed",
    icon: CheckCircle2,
  },
  {
    value: "OVERDUE",
    label: "Overdue",
    icon: AlertCircle,
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
    icon: XCircle,
  },
];

/* ========================= Component ========================= */

export default function EmployeeTaskTabs({
  activeTab,
  onTabChange,
  counts,
}: EmployeeTaskTabsProps) {
  return (
    <div className="w-full border-b border-slate-200">
      <div className="flex w-full items-center gap-1 overflow-x-auto scrollbar-hide">

        {TASK_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.value;
          const count = counts?.[tab.value] ?? 0;

          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => onTabChange(tab.value)}
              aria-current={isActive ? "page" : undefined}
              className={`
                relative inline-flex shrink-0 items-center gap-2
                px-3 py-3 text-xs font-semibold
                transition-all duration-200
                sm:px-4
                ${
                  isActive
                    ? "text-[#2E3192]"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }
              `}
            >
              <Icon
                size={15}
                strokeWidth={isActive ? 2.3 : 1.8}
                className={
                  isActive
                    ? "text-[#2E3192]"
                    : "text-slate-400"
                }
              />

              <span className="whitespace-nowrap">
                {tab.label}
              </span>

              <span
                className={`
                  min-w-[22px] rounded-md px-1.5 py-0.5
                  text-center text-[10px] font-bold
                  tabular-nums transition-colors
                  ${
                    isActive
                      ? "bg-[#2E3192]/10 text-[#2E3192]"
                      : "bg-slate-100 text-slate-500"
                  }
                `}
              >
                {count}
              </span>

              {isActive && (
                <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-t-full bg-[#2E3192]" />
              )}
            </button>
          );
        })}

      </div>
    </div>
  );
}
