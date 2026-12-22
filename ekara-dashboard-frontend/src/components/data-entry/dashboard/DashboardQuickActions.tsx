
"use client";

import { useRouter } from "next/navigation";
import { Poppins } from "next/font/google";

import {
  CalendarPlus,
  ChartNoAxesCombined,
  Settings,
  ArrowUpRight,
} from "lucide-react";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

/* =========================================================
   QUICK ACTION ITEM
========================================================= */

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  hoverBorder: string;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DashboardQuickActions() {
  const router = useRouter();

  /* =======================================================
     QUICK ACTIONS
  ======================================================= */

  const quickActions: QuickAction[] = [
    {
      title: "Add Daily Data",
      description: "Create a new daily client performance entry.",
      href: "/data-entry/daily-entry",
      icon: CalendarPlus,
      iconBg: "bg-indigo-50",
      iconColor: "text-[#2E3192]",
      hoverBorder: "hover:border-indigo-200",
    },
    {
      title: "View Performance",
      description: "Review your client performance records.",
      href: "/data-entry/performance",
      icon: ChartNoAxesCombined,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      hoverBorder: "hover:border-emerald-200",
    },
    {
      title: "Settings",
      description: "Manage your profile and account security.",
      href: "/data-entry/settings",
      icon: Settings,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
      hoverBorder: "hover:border-violet-200",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
className={`${poppins.className} group relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_28px_rgba(15,23,42,0.07)] sm:p-6`}
    >
      {/* Background Decoration */}

      <div className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-indigo-50/70 blur-3xl" />

      {/* Header */}

      <div className="relative mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
          <CalendarPlus size={20} strokeWidth={1.8} />
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Quick Actions
          </h3>

          <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
            Quickly access your daily workspace.
          </p>
        </div>
      </div>

      {/* Actions */}

      <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {quickActions.map((action, index) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              onClick={() => router.push(action.href)}
              className={`group/action flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/40 p-3.5 text-left transition-all duration-300 ${action.hoverBorder} hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_5px_16px_rgba(15,23,42,0.05)] active:translate-y-0 active:scale-[0.99] sm:p-4`}
            >
              {/* Icon */}

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/80 ${action.iconBg} ${action.iconColor} shadow-sm transition-all duration-300 group-hover/action:scale-105 group-hover/action:rotate-3`}
              >
                <Icon size={20} strokeWidth={1.8} />
              </div>

              {/* Content */}

              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-slate-800 transition-colors duration-200 group-hover/action:text-[#2E3192] sm:text-sm">
                  {action.title}
                </h4>

                <p className="mt-1 text-[10px] leading-5 text-slate-500 sm:text-[11px]">
                  {action.description}
                </p>
              </div>

              {/* Arrow */}

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all duration-300 group-hover/action:bg-indigo-50 group-hover/action:text-[#2E3192]">
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover/action:-translate-y-0.5 group-hover/action:translate-x-0.5"
                />
              </div>
            </button>
          );
        })}
      </div>

    </section>
  );
}
