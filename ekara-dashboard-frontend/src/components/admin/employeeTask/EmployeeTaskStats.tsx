
"use client";

import {
  ClipboardList,
  ListTodo,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

/* ========================= Props ========================= */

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

/* ========================= Stat Item ========================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

/* ========================= Loading Skeleton ========================= */

function EmployeeTaskStatsSkeleton() {
  return (
    <section className="w-full">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="mt-3 h-8 w-16 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
              </div>

              <div className="h-11 w-11 shrink-0 rounded-xl bg-blue-50" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ========================= Component ========================= */

export default function EmployeeTaskStats({
  stats,
  isLoading,
}: EmployeeTaskStatsProps) {

  /* ========================= Stats ========================= */

  const statItems: StatItem[] = [
    {
      title: "Total Tasks",
      value: (stats?.totalTasks ?? 0).toLocaleString("en-IN"),
      description: "All matching employee tasks",
      icon: ClipboardList,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "Pending Tasks",
      value: (stats?.pending ?? 0).toLocaleString("en-IN"),
      description: "All pending tasks",
      icon: ListTodo,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "In Progress",
      value: (stats?.inProgress ?? 0).toLocaleString("en-IN"),
      description: "All tasks in progress",
      icon: Clock3,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "Completed Tasks",
      value: (stats?.completed ?? 0).toLocaleString("en-IN"),
      description: "All completed tasks",
      icon: CheckCircle2,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "Overdue Tasks",
      value: (stats?.overdue ?? 0).toLocaleString("en-IN"),
      description: "All overdue tasks",
      icon: AlertCircle,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
  ];

  /* ========================= Loading ========================= */

  if (isLoading) {
    return <EmployeeTaskStatsSkeleton />;
  }

  /* ========================= Render ========================= */

  return (
    <section className="w-full">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
            >
              {/* Subtle Shine */}
              <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50" />

              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {stat.value}
                  </h3>

                  <p className="mt-1.5 text-xs font-medium text-emerald-600">
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-transform duration-300 group-hover:scale-105`}
                >
                  <Icon size={21} strokeWidth={1.8} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
