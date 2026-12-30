
"use client";

import { Poppins } from "next/font/google";

import {
  Eye,
  CalendarDays,
  Clock3,
  ClipboardList,
  Inbox,
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ShieldX,
} from "lucide-react";

import type {
  EmployeeTask,
} from "@/src/types/admin/employeeTask.types";

import EmployeeTaskStatusBadge from "./EmployeeTaskStatusBadge";
import EmployeeTaskPriorityBadge from "./EmployeeTaskPriorityBadge";

/* ========================= Font ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/* ========================= Props ========================= */

interface EmployeeTaskTableProps {
  tasks: EmployeeTask[];
  isLoading?: boolean;
  onView: (task: EmployeeTask) => void;
}

/* ========================= Columns ========================= */

const COLUMNS = [
  {
    status: "PENDING",
    label: "Pending",
    Icon: Clock,
    header: "bg-amber-500",
    empty: "No pending tasks",
  },
  {
    status: "IN_PROGRESS",
    label: "In Progress",
    Icon: RefreshCw,
    header: "bg-violet-600",
    empty: "No tasks in progress",
  },
  {
    status: "OVERDUE",
    label: "Overdue",
    Icon: AlertCircle,
    header: "bg-rose-500",
    empty: "No overdue tasks",
  },
  {
    status: "COMPLETED",
    label: "Completed",
    Icon: CheckCircle2,
    header: "bg-emerald-500",
    empty: "No completed tasks",
  },
] as const;

/* ========================= Date Formatter ========================= */

const formatDate = (
  date: string | null | undefined
): string => {
  if (!date) return "Not added";

  const parsedDate = new Date(
    `${date.slice(0, 10)}T00:00:00`
  );

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not added";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* ========================= Employee Name ========================= */

const getEmployeeName = (
  task: EmployeeTask
): string => {
  const name = `${task.employee?.first_name || ""} ${
    task.employee?.last_name || ""
  }`.trim();

  return name || "Unknown Employee";
};

/* ========================= Employee Initials ========================= */

const getEmployeeInitials = (
  task: EmployeeTask
): string => {
  const firstName =
    task.employee?.first_name?.trim() || "";

  const lastName =
    task.employee?.last_name?.trim() || "";

  if (firstName && lastName) {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  }

  const name = firstName || lastName || "Employee";

  return name.slice(0, 2).toUpperCase();
};

/* ========================= Overdue Review Badge ========================= */

const getOverdueReviewBadge = (
  task: EmployeeTask
) => {
  if (task.status !== "OVERDUE" || !task.overdue_reason) {
    return null;
  }

  switch (task.overdue_review_status) {
    case "VALID":
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
          <ShieldCheck size={11} />
          Reason Approved
        </span>
      );

    case "INVALID":
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-1 text-[9px] font-semibold text-red-700">
          <ShieldX size={11} />
          Reason Rejected
        </span>
      );

    case "PENDING":
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[9px] font-semibold text-amber-700">
          <AlertCircle size={11} />
          Review Pending
        </span>
      );
  }
};

/* ========================= Loading Skeleton ========================= */

function EmployeeTaskBoardSkeleton() {
  return (
    <div className={`${poppins.className} grid w-full min-w-0 grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-4`}>
      {COLUMNS.map((column) => (
        <div
          key={column.status}
          className="min-w-0 animate-pulse"
        >
          <div className="h-10 rounded-lg bg-slate-200" />

          <div className="mt-3 space-y-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="h-3 w-20 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-3/4 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
                <div className="mt-5 h-6 w-20 rounded-full bg-slate-100" />
                <div className="mt-5 border-t border-slate-100 pt-3">
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ========================= Empty State ========================= */

function BoardEmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex min-h-[150px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white/70 px-3 py-6 text-center">
      <ClipboardList
        size={22}
        strokeWidth={1.6}
        className="text-slate-300"
      />

      <p className="mt-2 text-[11px] font-medium text-slate-400">
        {message}
      </p>
    </div>
  );
}

/* ========================= Task Card ========================= */

function EmployeeTaskBoardCard({
  task,
  onView,
}: {
  task: EmployeeTask;
  onView: (task: EmployeeTask) => void;
}) {
  const employeeName = getEmployeeName(task);
  const employeeInitials = getEmployeeInitials(task);

  return (
    <div className="group relative min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_8px_20px_rgba(15,23,42,0.07)]">

      {/* Task Header */}

      <div className="flex items-start justify-between gap-2">

        <div className="flex min-w-0 items-start gap-2">

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F0FF]">
            <ClipboardList
              size={16}
              className="text-[#2E3192]"
            />
          </div>

          <div className="min-w-0 flex-1">

            <h4
              title={task.title}
              className="line-clamp-2 break-words text-[12px] font-semibold leading-5 text-slate-800"
            >
              {task.title}
            </h4>

            <p className="mt-0.5 text-[9px] font-medium text-slate-400">
              {task.category || "General"}
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={() => onView(task)}
          title="View task details"
          aria-label={`View task ${task.title}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-[#F0F0FF] hover:text-[#2E3192]"
        >
          <Eye size={16} strokeWidth={1.8} />
        </button>

      </div>

      {/* Description */}

      <p
        title={task.description || ""}
        className="mt-3 line-clamp-2 min-h-[34px] break-words text-[10px] leading-[17px] text-slate-400"
      >
        {task.description || "No description provided"}
      </p>

      {/* Employee */}

      <div className="mt-3 flex min-w-0 items-center gap-2 border-t border-slate-100 pt-3">

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[9px] font-bold text-slate-700">
          {employeeInitials}
        </div>

        <div className="min-w-0 flex-1">

          <p className="truncate text-[10px] font-semibold text-slate-700">
            {employeeName}
          </p>

          <p className="mt-0.5 truncate text-[9px] text-slate-400">
            {task.employee?.employee_code || "—"}
          </p>

        </div>

      </div>

      {/* Dates */}

      <div className="mt-3 grid grid-cols-2 gap-2">

        <div className="min-w-0 rounded-lg bg-slate-50 px-2 py-2">

          <div className="flex items-center gap-1 text-slate-400">
            <CalendarDays size={11} />

            <span className="text-[9px] font-semibold">
              Task Date
            </span>
          </div>

          <p className="mt-1 truncate text-[10px] font-medium text-slate-600">
            {formatDate(task.task_date)}
          </p>

        </div>

        <div className="min-w-0 rounded-lg bg-slate-50 px-2 py-2">

          <div className="flex items-center gap-1 text-slate-400">
            <Clock3 size={11} />

            <span className="text-[9px] font-semibold">
              Due Date
            </span>
          </div>

          <p className="mt-1 truncate text-[10px] font-medium text-slate-600">
            {formatDate(task.due_date)}
          </p>

        </div>

      </div>

      {/* Priority & Status */}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

        <EmployeeTaskPriorityBadge
          priority={task.priority}
        />

        <EmployeeTaskStatusBadge
          status={task.status}
        />

      </div>

      {/* Overdue Review */}

      {getOverdueReviewBadge(task) && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          {getOverdueReviewBadge(task)}
        </div>
      )}

    </div>
  );
}

/* ========================= Main Component ========================= */

export default function EmployeeTaskTable({
  tasks,
  isLoading = false,
  onView,
}: EmployeeTaskTableProps) {

  /* ========================= Group Tasks ========================= */

  const groupedTasks = COLUMNS.reduce(
    (groups, column) => {
      groups[column.status] = tasks.filter(
        (task) => task.status === column.status
      );

      return groups;
    },
    {} as Record<string, EmployeeTask[]>
  );

  /* ========================= Loading ========================= */

  if (isLoading) {
    return (
      <section className="mt-4 w-full">
        <EmployeeTaskBoardSkeleton />
      </section>
    );
  }

  /* ========================= Empty ========================= */

  if (tasks.length === 0) {
    return (
      <section className={`${poppins.className} mt-4 w-full`}>
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-[0_4px_20px_rgba(15,23,42,0.03)]">

          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <Inbox
              size={25}
              className="text-slate-400"
            />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-slate-800">
            No Employee Tasks Found
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Try changing your search or filters.
          </p>

        </div>
      </section>
    );
  }

  /* ========================= Render ========================= */

  return (
    <section className={`${poppins.className} mt-4 w-full min-w-0`}>

      {/* Board Header */}

      <div className="mb-3 flex items-center justify-between gap-3">

        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Employee Task Board
          </h2>

          <p className="mt-0.5 text-[10px] text-slate-400">
            Employee tasks grouped by their current status
          </p>
        </div>

        <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500">
          {tasks.length} tasks shown
        </span>

      </div>

      {/* Kanban Columns */}

      <div className="grid w-full min-w-0 grid-cols-1 items-start gap-3 pb-4 sm:grid-cols-2 lg:grid-cols-4">

        {COLUMNS.map((column) => {
          const Icon = column.Icon;
          const columnTasks =
            groupedTasks[column.status] || [];

          return (
            <section
              key={column.status}
              className="relative w-full min-w-0 overflow-visible rounded-xl border border-slate-200 bg-slate-50/80"
            >

              {/* Column Header */}

              <div
                className={`flex min-h-10 items-center justify-between gap-2 rounded-t-xl px-3 py-2.5 text-white ${column.header}`}
              >

                <div className="flex min-w-0 items-center gap-2">

                  <Icon
                    size={14}
                    strokeWidth={2.3}
                  />

                  <h3 className="truncate text-[11px] font-semibold">
                    {column.label}
                  </h3>

                  <span className="rounded bg-white/20 px-1.5 py-0.5 text-[9px] font-bold tabular-nums">
                    {columnTasks.length}
                  </span>

                </div>

              </div>

              {/* Column Tasks */}

              <div className="min-h-[180px] space-y-3 p-2">

                {columnTasks.length === 0 ? (
                  <BoardEmptyState
                    message={column.empty}
                  />
                ) : (
                  columnTasks.map((task) => (
                    <div
                      key={task.uuid}
                      className="relative z-0 min-w-0 transition duration-200 hover:z-10"
                    >
                      <EmployeeTaskBoardCard
                        task={task}
                        onView={onView}
                      />
                    </div>
                  ))
                )}

              </div>

            </section>
          );
        })}

      </div>

    </section>
  );
}
