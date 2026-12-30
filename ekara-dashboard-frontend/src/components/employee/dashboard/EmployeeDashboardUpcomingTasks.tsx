"use client";

import { useRouter } from "next/navigation";

import {
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  UserRound,
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  EmployeeDashboardTask,
  EmployeeTaskPriority,
  EmployeeTaskStatus,
} from "@/src/types/employee/dashboard.types";

import EmployeeDashboardUpcomingTasksSkeleton from "./EmployeeDashboardUpcomingTasksSkeleton";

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

interface EmployeeDashboardUpcomingTasksProps {
  tasks: EmployeeDashboardTask[];
  isLoading: boolean;
}

/* =========================================================
   PRIORITY STYLES
========================================================= */

const priorityStyles: Record<EmployeeTaskPriority, string> = {
  LOW: "border-slate-200 bg-slate-100 text-slate-600",
  MEDIUM: "border-blue-100 bg-blue-50 text-blue-700",
  HIGH: "border-orange-100 bg-orange-50 text-orange-700",
  URGENT: "border-red-100 bg-red-50 text-red-700",
};

/* =========================================================
   STATUS STYLES
========================================================= */

const statusStyles: Record<EmployeeTaskStatus, string> = {
  TODO: "border-slate-200 bg-slate-100 text-slate-600",
  IN_PROGRESS: "border-indigo-100 bg-indigo-50 text-indigo-700",
  IN_REVIEW: "border-amber-100 bg-amber-50 text-amber-700",
  COMPLETED: "border-emerald-100 bg-emerald-50 text-emerald-700",
};

/* =========================================================
   FORMAT STATUS
========================================================= */

const formatStatus = (status: EmployeeTaskStatus): string => {
  switch (status) {
    case "TODO":
      return "To Do";

    case "IN_PROGRESS":
      return "In Progress";

    case "IN_REVIEW":
      return "In Review";

    case "COMPLETED":
      return "Completed";

    default:
      return status;
  }
};

/* =========================================================
   FORMAT PRIORITY
========================================================= */

const formatPriority = (priority: EmployeeTaskPriority): string => {
  return priority.charAt(0) + priority.slice(1).toLowerCase();
};

/* =========================================================
   FORMAT DATE
========================================================= */

const formatDate = (date: string | null): string => {
  if (!date) {
    return "No due date";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "No due date";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* =========================================================
   GET DUE DATE LABEL
========================================================= */

const getDueDateLabel = (date: string | null): string => {
  if (!date) {
    return "No due date";
  }

  const dueDate = new Date(date);

  if (Number.isNaN(dueDate.getTime())) {
    return "No due date";
  }

  const today = new Date();

  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);

  const differenceInTime = dueDate.getTime() - today.getTime();

  const differenceInDays = Math.ceil(
    differenceInTime / (1000 * 60 * 60 * 24)
  );

  if (differenceInDays < 0) {
    return "Overdue";
  }

  if (differenceInDays === 0) {
    return "Due today";
  }

  if (differenceInDays === 1) {
    return "Due tomorrow";
  }

  return `Due in ${differenceInDays} days`;
};

/* =========================================================
   DUE DATE LABEL STYLES
========================================================= */

const getDueDateStyles = (date: string | null): string => {
  const label = getDueDateLabel(date);

  if (label === "Overdue") {
    return "border-red-100 bg-red-50 text-red-600";
  }

  if (label === "Due today") {
    return "border-orange-100 bg-orange-50 text-orange-600";
  }

  if (label === "Due tomorrow") {
    return "border-amber-100 bg-amber-50 text-amber-700";
  }

  if (label.startsWith("Due in")) {
    return "border-indigo-100 bg-indigo-50 text-indigo-700";
  }

  return "border-slate-200 bg-slate-100 text-slate-500";
};

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeDashboardUpcomingTasks({
  tasks,
  isLoading,
}: EmployeeDashboardUpcomingTasksProps) {
  const router = useRouter();

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <EmployeeDashboardUpcomingTasksSkeleton />;
  }

  /* =======================================================
     HEADER
  ======================================================= */

  const Header = () => (
    <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden border-b border-slate-100 px-4 py-4 sm:px-5">
      {/* BACKGROUND DECORATION */}

      <div className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full bg-indigo-50/70 blur-2xl" />

      <div className="relative flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
          <CalendarClock size={19} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Upcoming Tasks
          </h3>

          <p className="mt-0.5 text-[10px] leading-4 text-slate-500 sm:text-xs">
            Tasks with upcoming deadlines
          </p>
        </div>
      </div>

      {tasks.length > 0 && (
        <button
          type="button"
          onClick={() => router.push("/employee/tasks")}
          className="relative inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[10px] font-semibold text-[#2E3192] transition-all duration-200 hover:border-indigo-200 hover:bg-[#2E3192] hover:text-white active:scale-95 sm:text-xs"
        >
          View all
          <ArrowUpRight size={14} />
        </button>
      )}
    </div>
  );

  /* =======================================================
     PROGRESS BAR
  ======================================================= */

  const ProgressBar = ({ progress }: { progress: number }) => {
    const percentage = Math.min(
      Math.max(Number(progress || 0), 0),
      100
    );

    return (
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
            Progress
          </span>

          <span className="text-[10px] font-bold text-slate-700 sm:text-[11px]">
            {percentage}%
          </span>
        </div>

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#2E3192] transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (tasks.length === 0) {
    return (
      <section
        className={`${poppins.className} flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]`}
      >
        <Header />

        <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
            <CalendarClock size={25} strokeWidth={1.6} />
          </div>

          <h4 className="text-sm font-bold text-slate-800">
            No upcoming tasks
          </h4>

          <p className="mt-1.5 max-w-xs text-[11px] leading-5 text-slate-500">
            Your tasks with upcoming deadlines will appear here.
          </p>
        </div>
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_28px_rgba(15,23,42,0.07)]`}
    >
      <Header />

      {/* ===================================================
          MOBILE + TABLET TASK CARDS
      =================================================== */}

      <div className="flex flex-1 flex-col gap-2.5 p-3 sm:gap-3 sm:p-4 xl:hidden">
        {tasks.map((task) => (
          <div
            key={task.uuid}
            className="rounded-xl border border-slate-100 bg-white p-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20 sm:p-3.5"
          >
            {/* TASK INFORMATION */}

            <div className="flex min-w-0 items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                  <ClipboardList size={16} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[10px] font-bold uppercase tracking-wide text-[#2E3192]">
                    {task.taskCode}
                  </p>

                  <h4 className="mt-1 line-clamp-2 text-xs font-bold leading-5 text-slate-800 sm:text-sm">
                    {task.title}
                  </h4>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-md border px-2 py-1 text-[9px] font-bold ${priorityStyles[task.priority]}`}
              >
                {formatPriority(task.priority)}
              </span>
            </div>

            {/* STATUS + CLIENT */}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-1 text-[9px] font-bold ${statusStyles[task.status]}`}
              >
                {formatStatus(task.status)}
              </span>

              {task.client?.name && (
                <div className="flex min-w-0 items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <UserRound
                    size={12}
                    className="shrink-0 text-indigo-400"
                  />

                  <span className="max-w-[160px] truncate">
                    {task.client.name}
                  </span>
                </div>
              )}
            </div>

            {/* DUE DATE */}

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                <CalendarDays
                  size={12}
                  className="shrink-0 text-indigo-400"
                />

                <span>{formatDate(task.dueDate)}</span>
              </div>

              <span
                className={`rounded-md border px-2 py-1 text-[9px] font-bold ${getDueDateStyles(task.dueDate)}`}
              >
                {getDueDateLabel(task.dueDate)}
              </span>
            </div>

            {/* PROGRESS */}

            <div className="mt-3">
              <ProgressBar progress={task.progress} />
            </div>
          </div>
        ))}
      </div>

      {/* ===================================================
          LARGE DESKTOP TABLE
      =================================================== */}

      <div className="hidden flex-1 overflow-x-auto xl:block">
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="w-[30%] px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Task Details
              </th>

              <th className="w-[13%] px-2 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Priority
              </th>

              <th className="w-[14%] px-2 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="w-[25%] px-2 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Due Date
              </th>

              <th className="w-[18%] px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Progress
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <tr
                key={task.uuid}
                className="group/row transition-colors duration-200 hover:bg-indigo-50/30"
              >
                {/* TASK DETAILS */}

                <td className="px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                      <ClipboardList size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[9px] font-bold uppercase tracking-wide text-[#2E3192]">
                        {task.taskCode}
                      </p>

                      <p className="mt-0.5 truncate text-xs font-semibold text-slate-800 transition-colors group-hover/row:text-[#2E3192]">
                        {task.title}
                      </p>

                      {task.client?.name && (
                        <p className="mt-0.5 flex min-w-0 items-center gap-1 text-[9px] text-slate-500">
                          <UserRound size={11} className="shrink-0" />

                          <span className="truncate">
                            {task.client.name}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* PRIORITY */}

                <td className="px-2 py-3">
                  <span
                    className={`inline-flex rounded-md border px-2 py-1 text-[9px] font-bold ${priorityStyles[task.priority]}`}
                  >
                    {formatPriority(task.priority)}
                  </span>
                </td>

                {/* STATUS */}

                <td className="px-2 py-3">
                  <span
                    className={`inline-flex rounded-md border px-2 py-1 text-[9px] font-bold ${statusStyles[task.status]}`}
                  >
                    {formatStatus(task.status)}
                  </span>
                </td>

                {/* DUE DATE */}

                <td className="px-2 py-3">
                  <div className="flex flex-col items-start gap-1.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-600">
                      <CalendarDays
                        size={13}
                        className="shrink-0 text-indigo-400"
                      />

                      {formatDate(task.dueDate)}
                    </div>

                    <span
                      className={`inline-flex rounded-md border px-2 py-1 text-[9px] font-bold ${getDueDateStyles(task.dueDate)}`}
                    >
                      {getDueDateLabel(task.dueDate)}
                    </span>
                  </div>
                </td>

                {/* PROGRESS */}

                <td className="px-3 py-3">
                  <ProgressBar progress={task.progress} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}