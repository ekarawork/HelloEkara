
"use client";

import {
  Bell,
  FileText,
  Lock,
  User,
} from "lucide-react";

import type {
  AdminSettingsSection,
} from "@/src/types/admin/settings.types";

/* =========================================================
   TYPES
========================================================= */

interface SettingsSidebarProps {
  activeSection: AdminSettingsSection;
  onSectionChange: (
    section: AdminSettingsSection
  ) => void;
}

/* =========================================================
   SETTINGS ITEMS
========================================================= */

const SETTINGS_ITEMS = [
  {
    id: "profile",
    label: "Admin Profile",
    description: "Manage your profile information",
    icon: User,
  },
  {
    id: "payment-reminders",
    label: "Payment Reminders",
    description: "Configure payment reminder settings",
    icon: Bell,
  },
  {
    id: "security",
    label: "Security",
    description: "Manage password and account security",
    icon: Lock,
  },
  {
    id: "contracts",
    label: "Contracts",
    description: "Manage contract settings",
    icon: FileText,
  },
] satisfies {
  id: AdminSettingsSection;
  label: string;
  description: string;
  icon: React.ComponentType<{
    size?: number;
    className?: string;
    strokeWidth?: number;
  }>;
}[];

/* =========================================================
   COMPONENT
========================================================= */

export default function SettingsSidebar({
  activeSection,
  onSectionChange,
}: SettingsSidebarProps) {
  return (
    <aside className="w-full min-w-0">

      <div className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.035)]">

        {/* =================================================
            SETTINGS NAVIGATION
        ================================================= */}

        <nav
          className="flex w-full items-stretch gap-1 overflow-x-auto px-2 pt-2 sm:px-3"
          aria-label="Settings navigation"
        >
          {SETTINGS_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSectionChange(item.id)}
                aria-current={
                  isActive ? "page" : undefined
                }
                className={`
                  group relative flex min-w-[150px] shrink-0
                  items-center gap-2.5 rounded-t-xl
                  px-3 py-3 text-left
                  transition-all duration-200
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-inset
                  focus-visible:ring-[#2E3192]/40
                  sm:min-w-0 sm:flex-1 sm:gap-3
                  sm:px-3 sm:py-4
                  ${
                    isActive
                      ? "bg-[#F6F6FF] text-[#2E3192]"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }
                `}
              >

                {/* ICON */}

                <div
                  className={`
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-xl transition-all duration-200
                    ${
                      isActive
                        ? "bg-[#E9E9FF] text-[#2E3192]"
                        : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-700"
                    }
                  `}
                >
                  <Icon
                    size={18}
                    strokeWidth={1.9}
                  />
                </div>

                {/* LABEL & DESCRIPTION */}

                <div className="min-w-0 flex-1">

                  <p
                    className={`
                      truncate text-xs font-semibold
                      sm:text-sm
                      ${
                        isActive
                          ? "text-[#2E3192]"
                          : "text-slate-700"
                      }
                    `}
                  >
                    {item.label}
                  </p>

                  <p
                    className={`
                      mt-0.5 hidden truncate
                      text-[10px] leading-4
                      sm:block sm:text-[11px]
                      ${
                        isActive
                          ? "text-[#6666A8]"
                          : "text-slate-400"
                      }
                    `}
                  >
                    {item.description}
                  </p>

                </div>

                {/* ACTIVE INDICATOR */}

                {isActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-[#2E3192]" />
                )}

              </button>
            );
          })}
        </nav>

        {/* BOTTOM BORDER */}

        <div className="h-px w-full bg-slate-200/80" />

      </div>
    </aside>
  );
}
