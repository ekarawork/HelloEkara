
"use client";

import {
  Eye,
  CalendarDays,
  Clock3,
  ClipboardList,
  Inbox,
  ShieldCheck,
  ShieldX,
  AlertCircle,
} from "lucide-react";

import type {
  EmployeeTask,
} from "@/src/types/admin/employeeTask.types";

import EmployeeTaskStatusBadge from "./EmployeeTaskStatusBadge";
import EmployeeTaskPriorityBadge from "./EmployeeTaskPriorityBadge";

/* ========================= Props ========================= */

interface EmployeeTaskTableProps {
  tasks: EmployeeTask[];
  isLoading?: boolean;
  onView: (task: EmployeeTask) => void;
}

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

/* ========================= Component ========================= */

export default function EmployeeTaskTable({
  tasks,
  isLoading = false,
  onView,
}: EmployeeTaskTableProps) {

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
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
          <ShieldCheck size={12} />
          Reason Approved
        </span>
      );

    case "INVALID":
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-700">
          <ShieldX size={12} />
          Reason Rejected
        </span>
      );

    case "PENDING":
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
          <AlertCircle size={12} />
          Review Pending
        </span>
      );
  }
};

  /* ========================= Loading State ========================= */

  if (isLoading) {
    return (
      <section className="mt-4 w-full">
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-16 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#2E3192] border-t-transparent" />

          <p className="text-sm font-medium text-slate-500">
            Loading employee tasks...
          </p>
        </div>
      </section>
    );
  }

  /* ========================= Empty State ========================= */

  if (tasks.length === 0) {
    return (
      <section className="mt-4 w-full">
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-[0_4px_20px_rgba(15,23,42,0.03)]">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <Inbox
              size={25}
              className="text-slate-400"
            />
          </div>

          <h3 className="text-sm font-semibold text-slate-800">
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
    <section className="mt-4 w-full">

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.03)]">

        {/* ========================= Table Header ========================= */}

        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">

          <div className="flex items-center gap-2.5">

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F0FF]">
              <ClipboardList
                size={18}
                className="text-[#2E3192]"
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Employee Task List
              </h3>

              <p className="mt-0.5 text-[11px] text-slate-400">
                View tasks assigned and managed by employees
              </p>
            </div>

          </div>

          <span className="shrink-0 rounded-full bg-[#F0F0FF] px-3 py-1.5 text-xs font-semibold text-[#2E3192]">
            {tasks.length} Tasks
          </span>

        </div>

        {/* ========================= DESKTOP TABLE ========================= */}

        <div className="hidden overflow-x-auto xl:block">

          <table className="w-full min-w-[1150px] border-collapse">

            {/* ========================= Table Head ========================= */}

            <thead>
              <tr className="border-b border-slate-100">

                <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Task
                </th>

                <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Employee
                </th>

                <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Category
                </th>

                <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Task Date
                </th>

                <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Due Date
                </th>

                <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Priority
                </th>

                <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Status
                </th>

                <th className="w-16 px-5 py-4" />

              </tr>
            </thead>

            {/* ========================= Table Body ========================= */}

            <tbody>
              {tasks.map((task) => {
                const employeeName = getEmployeeName(task);

                return (
                  <tr
                    key={task.uuid}
                    className="border-b border-slate-100 last:border-b-0 transition-colors hover:bg-slate-50/50"
                  >

                    {/* ========================= Task ========================= */}

                    <td className="max-w-[280px] px-5 py-4">

                      <div className="min-w-0">

                        <p
                          className="truncate text-sm font-semibold text-slate-900"
                          title={task.title}
                        >
                          {task.title}
                        </p>

                        <p
                          className="mt-1 line-clamp-2 text-xs text-slate-400"
                          title={task.description || ""}
                        >
                          {task.description || "No description provided"}
                        </p>

                      </div>

                    </td>

                    {/* ========================= Employee ========================= */}

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-700">
                          {getEmployeeInitials(task)}
                        </div>

                        <div className="min-w-0">

                          <p className="truncate text-sm font-semibold text-slate-900">
                            {employeeName}
                          </p>

                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {task.employee?.employee_code || "—"}
                          </p>

                        </div>

                      </div>

                    </td>

                    {/* ========================= Category ========================= */}

                    <td className="px-5 py-4">

                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        {task.category || "General"}
                      </span>

                    </td>

                    {/* ========================= Task Date ========================= */}

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-2 whitespace-nowrap">

                        <CalendarDays
                          size={14}
                          className="shrink-0 text-slate-400"
                        />

                        <span className="text-xs text-slate-600">
                          {formatDate(task.task_date)}
                        </span>

                      </div>

                    </td>

                    {/* ========================= Due Date ========================= */}

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-2 whitespace-nowrap">

                        <Clock3
                          size={14}
                          className="shrink-0 text-slate-400"
                        />

                        <span className="text-xs text-slate-600">
                          {formatDate(task.due_date)}
                        </span>

                      </div>

                    </td>

                    {/* ========================= Priority ========================= */}

                    <td className="px-5 py-4">
                      <EmployeeTaskPriorityBadge
                        priority={task.priority}
                      />
                    </td>

                    {/* ========================= Status ========================= */}

                  <td className="px-5 py-4">
  <div className="flex flex-col items-start gap-2">
    <EmployeeTaskStatusBadge
      status={task.status}
    />

    {getOverdueReviewBadge(task)}
  </div>
</td>

                    {/* ========================= Action ========================= */}

                    <td className="px-5 py-4">

                      <div className="flex justify-end">

                        <button
                          type="button"
                          onClick={() => onView(task)}
                          title="View task details"
                          aria-label={`View task ${task.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-all duration-200 hover:bg-[#F0F0FF] hover:text-[#2E3192]"
                        >
                          <Eye
                            size={18}
                            strokeWidth={1.8}
                          />
                        </button>

                      </div>

                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>

        </div>

        {/* ========================= TABLET / MOBILE CARDS ========================= */}

        <div className="divide-y divide-slate-100 xl:hidden">

          {tasks.map((task) => {
            const employeeName = getEmployeeName(task);

            return (
              <div
                key={task.uuid}
                className="p-4 transition-colors hover:bg-slate-50/50 sm:p-5"
              >

                {/* ========================= Top ========================= */}

                <div className="flex items-start justify-between gap-3">

                  <div className="flex min-w-0 items-start gap-3">

                    {/* Task Icon */}

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF]">
                      <ClipboardList
                        size={19}
                        className="text-[#2E3192]"
                      />
                    </div>

                    {/* Task Information */}

                    <div className="min-w-0">

                      <p className="break-words text-sm font-semibold text-slate-900">
                        {task.title}
                      </p>

                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">
                        {task.description || "No description provided"}
                      </p>

                      <div className="mt-2">
                        <span className="inline-flex rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                          {task.category || "General"}
                        </span>
                      </div>

                    </div>

                  </div>

                  {/* ========================= View Action ========================= */}

                  <button
                    type="button"
                    onClick={() => onView(task)}
                    title="View task details"
                    aria-label={`View task ${task.title}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all duration-200 hover:bg-[#F0F0FF] hover:text-[#2E3192]"
                  >
                    <Eye
                      size={18}
                      strokeWidth={1.8}
                    />
                  </button>

                </div>

                {/* ========================= Employee ========================= */}

                <div className="mt-4 flex items-center gap-2.5">

                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700">
                    {getEmployeeInitials(task)}
                  </div>

                  <div className="min-w-0">

                    <p className="truncate text-xs font-semibold text-slate-800">
                      {employeeName}
                    </p>

                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {task.employee?.employee_code || "—"}
                    </p>

                  </div>

                </div>

                {/* ========================= Task Details ========================= */}

                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">

                  {/* Task Date */}

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                      Task Date
                    </p>

                    <div className="mt-2 flex items-center gap-1.5">
                      <CalendarDays
                        size={13}
                        className="shrink-0 text-slate-400"
                      />

                      <p className="text-xs text-slate-600">
                        {formatDate(task.task_date)}
                      </p>
                    </div>
                  </div>

                  {/* Due Date */}

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                      Due Date
                    </p>

                    <div className="mt-2 flex items-center gap-1.5">
                      <Clock3
                        size={13}
                        className="shrink-0 text-slate-400"
                      />

                      <p className="text-xs text-slate-600">
                        {formatDate(task.due_date)}
                      </p>
                    </div>
                  </div>

                  {/* Priority */}

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                      Priority
                    </p>

                    <div className="mt-2">
                      <EmployeeTaskPriorityBadge
                        priority={task.priority}
                      />
                    </div>
                  </div>

                  {/* Status */}

                 <div>
  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
    Status
  </p>

  <div className="mt-2 flex flex-col items-start gap-2">
    <EmployeeTaskStatusBadge
      status={task.status}
    />

    {getOverdueReviewBadge(task)}
  </div>
</div>

                </div>

              </div>
            );
          })}

        </div>

      </div>

    </section>
  );
}
