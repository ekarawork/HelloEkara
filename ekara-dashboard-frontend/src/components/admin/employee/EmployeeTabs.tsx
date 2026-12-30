
"use client";

import { Users, UsersRound } from "lucide-react";

export type EmployeeTabType = "employees" | "teams";

interface EmployeeTabsProps {
  activeTab: EmployeeTabType;
  onTabChange: (tab: EmployeeTabType) => void;
}

export default function EmployeeTabs({
  activeTab,
  onTabChange,
}: EmployeeTabsProps) {
  const tabs = [
    {
      id: "employees" as const,
      label: "Employees",
      icon: Users,
    },
    {
      id: "teams" as const,
      label: "Teams",
      icon: UsersRound,
    },
  ];

  return (
    <div className="w-full border-b border-slate-200">
      <div className="flex w-full items-center gap-1.5 sm:w-fit">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-pressed={isActive}
              className={`
                group relative inline-flex min-w-0 flex-1 sm:flex-none
                items-center justify-center gap-2
                rounded-t-lg border-b-[3px]
                px-4 py-3
                text-[13px] font-semibold
                transition-all duration-200
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#2E3192]/30
                focus-visible:ring-offset-2
                ${
                  isActive
                    ? "border-[#2E3192] bg-indigo-50/70 text-[#2E3192]"
                    : "border-transparent bg-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }
              `}
            >
              <span
                className={`
                  flex h-7 w-7 shrink-0 items-center justify-center
                  rounded-lg transition-colors duration-200
                  ${
                    isActive
                      ? "bg-[#2E3192] text-white shadow-sm shadow-indigo-900/20"
                      : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-700"
                  }
                `}
              >
                <Icon size={15} strokeWidth={2} />
              </span>

              <span className="whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
