
"use client";

import { Poppins } from "next/font/google";
import {
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";

import type { ElementType } from "react";
import type { EmployeeTaskStatus } from "@/src/types/employee/employeeTask.types";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

interface EmployeeTaskTabsProps {
  activeTab: EmployeeTaskStatus;
  onTabChange: (status: EmployeeTaskStatus) => void;
  counts?: Record<EmployeeTaskStatus, number>;
}

const TASK_TABS: {
  value: EmployeeTaskStatus;
  label: string;
  icon: ElementType;
  active: string;
  inactive: string;
  badgeActive: string;
  badgeInactive: string;
}[] = [
  {
    value: "PENDING",
    label: "Pending",
    icon: Clock,
    active: "bg-amber-500 text-white border-amber-500",
    inactive: "bg-amber-50/70 text-amber-700 border-amber-100 hover:bg-amber-100",
    badgeActive: "bg-white/20 text-white",
    badgeInactive: "bg-amber-100 text-amber-700",
  },
  {
    value: "IN_PROGRESS",
    label: "In Progress",
    icon: RefreshCw,
    active: "bg-violet-600 text-white border-violet-600",
    inactive: "bg-violet-50/70 text-violet-700 border-violet-100 hover:bg-violet-100",
    badgeActive: "bg-white/20 text-white",
    badgeInactive: "bg-violet-100 text-violet-700",
  },
  {
    value: "COMPLETED",
    label: "Completed",
    icon: CheckCircle2,
    active: "bg-emerald-500 text-white border-emerald-500",
    inactive: "bg-emerald-50/70 text-emerald-700 border-emerald-100 hover:bg-emerald-100",
    badgeActive: "bg-white/20 text-white",
    badgeInactive: "bg-emerald-100 text-emerald-700",
  },
  {
    value: "OVERDUE",
    label: "Overdue",
    icon: AlertCircle,
    active: "bg-rose-500 text-white border-rose-500",
    inactive: "bg-rose-50/70 text-rose-700 border-rose-100 hover:bg-rose-100",
    badgeActive: "bg-white/20 text-white",
    badgeInactive: "bg-rose-100 text-rose-700",
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
    icon: XCircle,
    active: "bg-slate-600 text-white border-slate-600",
    inactive: "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200",
    badgeActive: "bg-white/20 text-white",
    badgeInactive: "bg-slate-200 text-slate-600",
  },
];

export default function EmployeeTaskTabs({
  activeTab,
  onTabChange,
  counts,
}: EmployeeTaskTabsProps) {
  return (
    <div className={`${poppins.className} w-full`}>
      <div className="flex w-full items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {TASK_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.value;
          const count = counts?.[tab.value] ?? 0;

          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => onTabChange(tab.value)}
              aria-pressed={isActive}
              className={`
                group inline-flex min-w-fit shrink-0 items-center gap-2.5
                rounded-lg border px-4 py-3
                text-xs font-semibold
                shadow-sm transition-all duration-200
                hover:-translate-y-0.5 hover:shadow-md
                focus:outline-none focus-visible:ring-2
                focus-visible:ring-offset-2 focus-visible:ring-slate-300
                ${
                  isActive
                    ? `${tab.active} shadow-md`
                    : `${tab.inactive} shadow-none`
                }
              `}
            >
              <Icon
                size={15}
                strokeWidth={2.2}
                className="shrink-0"
              />

              <span className="whitespace-nowrap">
                {tab.label}
              </span>

              <span
                className={`
                  min-w-[23px] rounded-md px-1.5 py-1
                  text-center text-[10px] font-bold tabular-nums
                  ${isActive ? tab.badgeActive : tab.badgeInactive}
                `}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
