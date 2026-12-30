
"use client";

import { Poppins } from "next/font/google";

import {
  ClipboardList,
  ListTodo,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type {
  EmployeeTask,
} from "@/src/types/employee/employeeTask.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskStatsProps {
  tasks: EmployeeTask[];
  totalTasks?: number;
  isLoading: boolean;
}

/* =========================================================
   STAT ITEM
========================================================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  accent: string;
}

/* =========================================================
   LOADING SKELETON
========================================================= */

function EmployeeTaskStatsSkeleton() {
  return (
    <section className={`${poppins.className} w-full`}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="h-3 w-24 rounded bg-slate-200" />
                <div className="mt-4 h-8 w-16 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
              </div>

              <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-100" />
            </div>

            <div className="mt-5 h-1 w-full rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskStats({
  tasks,
  totalTasks,
  isLoading,
}: EmployeeTaskStatsProps) {

  /* =======================================================
     TASK COUNTS
  ======================================================= */

  const pendingTasks = tasks.filter(
    (task) => task.status === "PENDING"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  const overdueTasks = tasks.filter(
    (task) => task.status === "OVERDUE"
  ).length;

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <EmployeeTaskStatsSkeleton />;
  }

  /* =======================================================
     STATS
  ======================================================= */

  const statItems: StatItem[] = [
    {
      title: "Total Tasks",
      value: Number(
        totalTasks ?? tasks.length
      ).toLocaleString("en-IN"),
      description: "All your personal tasks",
      icon: ClipboardList,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
      accent: "bg-blue-600",
    },

    {
      title: "To Do",
      value: pendingTasks.toLocaleString("en-IN"),
      description: "Tasks waiting to start",
      icon: ListTodo,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "bg-amber-500",
    },

    {
      title: "In Progress",
      value: inProgressTasks.toLocaleString("en-IN"),
      description: "Currently active tasks",
      icon: Clock3,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-700",
      accent: "bg-indigo-500",
    },

    {
      title: "Completed",
      value: completedTasks.toLocaleString("en-IN"),
      description: "Completed tasks",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },

    {
      title: "Overdue",
      value: overdueTasks.toLocaleString("en-IN"),
      description: "Tasks past their due date",
      icon: AlertCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-700",
      accent: "bg-rose-500",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full`}>

      {/* STATS GRID */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]"
            >

              {/* TOP ACCENT */}

              <div
                className={`absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${stat.accent}`}
              />

              {/* BACKGROUND DECORATION */}

              <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-slate-100/70 blur-2xl transition-all duration-300 group-hover:bg-indigo-100/60" />

              <div className="relative flex items-start justify-between gap-3">

                {/* STAT INFORMATION */}

                <div className="min-w-0">

                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:text-xs">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-[11px] font-medium leading-5 text-slate-500 sm:text-xs">
                    {stat.description}
                  </p>

                </div>

                {/* STAT ICON */}

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.9}
                  />
                </div>

              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full w-1/3 rounded-full opacity-70 transition-all duration-500 group-hover:w-2/3 ${stat.accent}`}
                />
              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}
