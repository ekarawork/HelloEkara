"use client";

import { Lock, User } from "lucide-react";
import { Poppins } from "next/font/google";

import type {
  EmployeeSettingsSection,
} from "@/src/types/employee/settings.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface SettingsSidebarProps {
  activeSection: EmployeeSettingsSection;
  onSectionChange: (
    section: EmployeeSettingsSection
  ) => void;
}

/* =========================================================
   SETTINGS ITEMS
========================================================= */

const SETTINGS_ITEMS: {
  id: EmployeeSettingsSection;
  label: string;
  description: string;
  icon: typeof User;
}[] = [
  {
    id: "profile",
    label: "My Profile",
    description: "Personal information",
    icon: User,
  },
  {
    id: "security",
    label: "Security",
    description: "Password and account security",
    icon: Lock,
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function SettingsSidebar({
  activeSection,
  onSectionChange,
}: SettingsSidebarProps) {
  return (
    <aside className={`${poppins.className} w-full min-w-0`}>
      <div className="
        w-full overflow-hidden
        rounded-2xl
        border border-slate-200/80
        bg-white
        shadow-[0_3px_14px_rgba(15,23,42,0.035)]
      ">

        {/* =================================================
            TAB NAVIGATION
        ================================================= */}

        <nav
          className="
            flex w-full items-stretch gap-1
            overflow-x-auto
            px-2 pt-2
            sm:px-3
          "
          aria-label="Settings navigation"
        >
          {SETTINGS_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSectionChange(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`
                  group relative flex min-w-0 flex-1
                  items-center justify-center gap-2.5
                  rounded-t-xl px-3 py-3.5
                  text-left transition-all duration-200
                  sm:justify-start sm:px-5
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
                    rounded-xl
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-[#E9E9FF] text-[#2E3192]"
                        : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                    }
                  `}
                >
                  <Icon
                    size={17}
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                </div>

                {/* LABEL */}

                <div className="min-w-0">
                  <p
                    className={`
                      whitespace-nowrap
                      text-xs font-semibold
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
                          ? "text-indigo-500"
                          : "text-slate-400"
                      }
                    `}
                  >
                    {item.description}
                  </p>
                </div>

                {/* ACTIVE INDICATOR */}

                <span
                  className={`
                    absolute bottom-0 left-3 right-3
                    h-[3px] rounded-t-full
                    transition-all duration-200
                    sm:left-5 sm:right-5
                    ${
                      isActive
                        ? "bg-[#2E3192]"
                        : "bg-transparent"
                    }
                  `}
                />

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