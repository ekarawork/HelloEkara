
"use client";

import { useRouter } from "next/navigation";

import {
  CalendarPlus,
  ChartNoAxesCombined,
  Settings,
  ArrowUpRight,
  ClipboardPlus,
} from "lucide-react";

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
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "View Performance",
      description: "Review your client performance records.",
      href: "/data-entry/performance",
      icon: ChartNoAxesCombined,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      title: "Settings",
      description: "Manage your profile and account security.",
      href: "/data-entry/settings",
      icon: Settings,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-700",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

      {/* Header */}

      <div className="mb-5">
        <h3 className="text-base font-bold text-slate-900">
          Quick Actions
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Quickly access your daily workspace.
        </p>
      </div>

      {/* Actions */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">

        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              onClick={() => router.push(action.href)}
              className="group flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 text-left transition-all duration-300 hover:border-slate-200 hover:bg-slate-50 hover:shadow-sm"
            >

              {/* Icon */}

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${action.iconBg} ${action.iconColor} transition-transform duration-300 group-hover:scale-105`}
              >
                <Icon size={20} strokeWidth={1.8} />
              </div>

              {/* Content */}

              <div className="min-w-0 flex-1">

                <h4 className="text-sm font-semibold text-slate-800 transition-colors group-hover:text-[#1E3A8A]">
                  {action.title}
                </h4>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {action.description}
                </p>

              </div>

              {/* Arrow */}

              <ArrowUpRight
                size={17}
                className="shrink-0 text-slate-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1E3A8A]"
              />

            </button>
          );
        })}

      </div>

    </section>
  );
}
