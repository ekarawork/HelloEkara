
"use client";

import {
  ClipboardList,
  ListTodo,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import { Poppins } from "next/font/google";

/* ========================= FONT ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* ========================= PROPS ========================= */

interface EmployeeTaskStatsProps {
  stats: {
    totalTasks: number;
    pending: number;
    inProgress: number;
    completed: number;
    overdue: number;
  };
  isLoading: boolean;
}

/* ========================= STAT ITEM ========================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  accent: string;
}

/* ========================= LOADING SKELETON ========================= */

function EmployeeTaskStatsSkeleton() {
  return (
    <section className={`${poppins.className} w-full min-w-0`}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="
              animate-pulse relative overflow-hidden
              rounded-2xl border border-slate-200
              bg-white p-4
              shadow-[0_4px_20px_rgba(15,23,42,0.035)]
            "
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="h-3 w-28 rounded bg-slate-200" />
                <div className="mt-4 h-8 w-20 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-36 rounded bg-slate-100" />
              </div>

              <div className="h-11 w-11 shrink-0 rounded-xl bg-blue-50" />
            </div>

            <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-1/3 rounded-full bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ========================= COMPONENT ========================= */

export default function EmployeeTaskStats({
  stats,
  isLoading,
}: EmployeeTaskStatsProps) {
  /* ========================= STATS ========================= */

  const statItems: StatItem[] = [
    {
      title: "Total Tasks",
      value: (stats?.totalTasks ?? 0).toLocaleString("en-IN"),
      description: "All assigned employee tasks",
      icon: ClipboardList,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      accent: "bg-blue-600",
    },
    {
      title: "Pending Tasks",
      value: (stats?.pending ?? 0).toLocaleString("en-IN"),
      description: "Tasks waiting to start",
      icon: ListTodo,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-700",
      accent: "bg-indigo-500",
    },
    {
      title: "In Progress",
      value: (stats?.inProgress ?? 0).toLocaleString("en-IN"),
      description: "Currently active tasks",
      icon: Clock3,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
      accent: "bg-violet-500",
    },
    {
      title: "Completed Tasks",
      value: (stats?.completed ?? 0).toLocaleString("en-IN"),
      description: "Successfully completed tasks",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },
    {
      title: "Overdue Tasks",
      value: (stats?.overdue ?? 0).toLocaleString("en-IN"),
      description: "Tasks past their due date",
      icon: AlertCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-700",
      accent: "bg-rose-500",
    },
  ];

  /* ========================= LOADING ========================= */

  if (isLoading) {
    return <EmployeeTaskStatsSkeleton />;
  }

  /* ========================= RENDER ========================= */

  return (
    <section
      className={`
        ${poppins.className}
        w-full min-w-0 px-0 pt-2
      `}
    >
      {/* STATS GRID */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="
                group relative overflow-hidden
                rounded-2xl border border-slate-200
                bg-white p-4
                shadow-[0_4px_20px_rgba(15,23,42,0.035)]
                transition-all duration-300
                hover:-translate-y-1
                hover:border-indigo-200
                hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]
              "
            >
              {/* TOP ACCENT */}

              <div
                className={`
                  absolute left-0 top-0
                  h-[3px] w-full origin-left
                  scale-x-0
                  transition-transform duration-300
                  group-hover:scale-x-100
                  ${stat.accent}
                `}
              />

              {/* BACKGROUND DECORATION */}

              <div
                className="
                  pointer-events-none
                  absolute -right-10 -top-10
                  h-28 w-28 rounded-full
                  bg-slate-100/70 blur-2xl
                  transition-all duration-300
                  group-hover:bg-indigo-100/60
                "
              />

              <div className="relative flex items-start justify-between gap-3">
                {/* STAT INFORMATION */}

                <div className="min-w-0">
                  <p
                    className="
                      text-[11px] font-semibold
                      uppercase tracking-[0.08em]
                      text-slate-400 sm:text-xs
                    "
                  >
                    {stat.title}
                  </p>

                  <h3
                    className="
                      mt-3 text-2xl font-bold
                      tracking-tight text-slate-900
                      sm:text-[30px]
                    "
                  >
                    {stat.value}
                  </h3>

                  <p
                    className="
                      mt-2 text-[11px] font-medium
                      leading-5 text-slate-500
                      sm:text-xs
                    "
                  >
                    {stat.description}
                  </p>
                </div>

                {/* STAT ICON */}

                <div
                  className={`
                    flex h-11 w-11 shrink-0
                    items-center justify-center
                    rounded-xl
                    ${stat.iconBg}
                    ${stat.iconColor}
                    transition-all duration-300
                    group-hover:scale-110
                    group-hover:rotate-3
                  `}
                >
                  <Icon size={21} strokeWidth={1.9} />
                </div>
              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div
                className="
                  mt-5 h-1 w-full
                  overflow-hidden rounded-full
                  bg-slate-100
                "
              >
                <div
                  className={`
                    h-full w-1/3
                    rounded-full opacity-70
                    transition-all duration-500
                    group-hover:w-2/3
                    ${stat.accent}
                  `}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
