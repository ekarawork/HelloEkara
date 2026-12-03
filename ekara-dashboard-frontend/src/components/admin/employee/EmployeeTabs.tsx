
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
      <div className="flex items-center gap-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`
                relative inline-flex items-center gap-2
                border-b-2 px-2 pb-3 pt-2
                text-sm font-semibold transition-colors
                ${
                  isActive
                    ? "border-[#2E3192] text-[#2E3192]"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }
              `}
            >
              <Icon size={17} strokeWidth={1.9} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
