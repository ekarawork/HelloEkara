
"use client";

import {
  FormEvent,
  useState,
} from "react";

import { Poppins } from "next/font/google";

import {
  CalendarDays,
  Clock3,
  FileText,
  Flag,
  Loader2,
  Plus,
  Trash2,
  UserRound,
  X,
  Layers3,
  Building2,
  UsersRound,
  ClipboardList,
  Info,
  CheckCircle2,
} from "lucide-react";

import TaskAssignment from "@/src/components/admin/task/TaskAssignment";

import type {
  TaskEmployee,
  TaskPriority,
  MonthlyTaskCreatePayload,
} from "@/src/types/admin/task.types";

/* ========================= Font ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/* ========================= Types ========================= */

interface MonthlyTaskFormItem {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  startDate: string;
  dueDate: string;
  estimatedHours: string;
}

export interface MonthlyTaskFormClient {
  id: number;
  name: string;
}

interface MonthlyTaskFormProps {
  clients?: MonthlyTaskFormClient[];
  employees?: TaskEmployee[];

  isLoading?: boolean;
  error?: string | null;

  onClose: () => void;

  onSubmit?: (
    data: MonthlyTaskCreatePayload
  ) => void | Promise<void>;
}

interface FormErrors {
  clientId?: string;
  employeeIds?: string;
  tasks?: Record<string, Record<string, string>>;
}

/* ========================= Constants ========================= */

const getCurrentMonth = (): string => {
  const today = new Date();

  const month = String(
    today.getMonth() + 1
  ).padStart(2, "0");

  return `${today.getFullYear()}-${month}`;
};

const createEmptyTask = (): MonthlyTaskFormItem => ({
  id: `${Date.now()}-${Math.random()}`,
  title: "",
  description: "",
  priority: "MEDIUM",
  startDate: "",
  dueDate: "",
  estimatedHours: "",
});

/* ========================= Reusable Components ========================= */

function FormSection({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-[12px] font-semibold text-slate-800">
            {title}
          </h3>

          <p className="mt-0.5 text-[10px] text-slate-400">
            {description}
          </p>
        </div>

      </div>

      <div className="p-4 sm:p-5">
        {children}
      </div>

    </section>
  );
}

function FormLabel({
  children,
  required = false,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="mb-2 block text-[11px] font-semibold text-slate-700">
      {children}

      {required && (
        <span className="ml-1 text-red-500">
          *
        </span>
      )}
    </label>
  );
}

/* ========================= Component ========================= */

export default function MonthlyTaskForm({
  clients = [],
  employees = [],
  isLoading = false,
  error = null,
  onClose,
  onSubmit,
}: MonthlyTaskFormProps) {
  /* ========================= Form State ========================= */

  const [month, setMonth] =
    useState<string>(getCurrentMonth());

  const [clientId, setClientId] =
    useState<number | null>(null);

  const [employeeIds, setEmployeeIds] =
    useState<number[]>([]);

  const [tasks, setTasks] =
    useState<MonthlyTaskFormItem[]>([
      createEmptyTask(),
    ]);

  const [errors, setErrors] =
    useState<FormErrors>({});

  /* ========================= Month Range ========================= */

  const getMonthRange = () => {
    if (!month) {
      return {
        firstDay: "",
        lastDay: "",
      };
    }

    const [year, monthNumber] =
      month.split("-").map(Number);

    const lastDate = new Date(
      year,
      monthNumber,
      0
    ).getDate();

    return {
      firstDay: `${month}-01`,
      lastDay: `${month}-${String(lastDate).padStart(2, "0")}`,
    };
  };

  const { firstDay, lastDay } =
    getMonthRange();

  /* ========================= Update Task ========================= */

  const updateTask = <
    K extends keyof MonthlyTaskFormItem
  >(
    taskId: string,
    field: K,
    value: MonthlyTaskFormItem[K]
  ) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? {
              ...task,
              [field]: value,
            }
          : task
      )
    );

    setErrors((previous) => {
      const taskErrors =
        previous.tasks?.[taskId];

      if (!taskErrors) {
        return previous;
      }

      return {
        ...previous,
        tasks: {
          ...previous.tasks,
          [taskId]: {
            ...taskErrors,
            [field]: "",
          },
        },
      };
    });
  };

  /* ========================= Add Task ========================= */

  const addTask = () => {
    setTasks((previous) => [
      ...previous,
      createEmptyTask(),
    ]);
  };

  /* ========================= Remove Task ========================= */

  const removeTask = (taskId: string) => {
    if (tasks.length <= 1) {
      return;
    }

    setTasks((previous) =>
      previous.filter(
        (task) => task.id !== taskId
      )
    );

    setErrors((previous) => {
      const nextTaskErrors = {
        ...previous.tasks,
      };

      delete nextTaskErrors[taskId];

      return {
        ...previous,
        tasks: nextTaskErrors,
      };
    });
  };

  /* ========================= Validation ========================= */

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {
      tasks: {},
    };

    if (!month) {
      setErrors(nextErrors);
      return false;
    }

    if (!clientId) {
      nextErrors.clientId =
        "Please select a client.";
    }

    if (employeeIds.length === 0) {
      nextErrors.employeeIds =
        "Please assign at least one employee.";
    }

    if (tasks.length === 0) {
      nextErrors.tasks = {};
    }

    tasks.forEach((task) => {
      const taskErrors: Record<
        string,
        string
      > = {};

      if (!task.title.trim()) {
        taskErrors.title =
          "Task title is required.";
      } else if (
        task.title.trim().length < 2
      ) {
        taskErrors.title =
          "Task title must contain at least 2 characters.";
      } else if (
        task.title.trim().length > 255
      ) {
        taskErrors.title =
          "Task title cannot exceed 255 characters.";
      }

      if (
        task.startDate &&
        task.dueDate &&
        task.dueDate < task.startDate
      ) {
        taskErrors.dueDate =
          "Due date cannot be before start date.";
      }

      if (
        task.startDate &&
        (task.startDate < firstDay ||
          task.startDate > lastDay)
      ) {
        taskErrors.startDate =
          "Start date must be within the selected month.";
      }

      if (
        task.dueDate &&
        (task.dueDate < firstDay ||
          task.dueDate > lastDay)
      ) {
        taskErrors.dueDate =
          "Due date must be within the selected month.";
      }

      if (task.estimatedHours !== "") {
        const hours = Number(
          task.estimatedHours
        );

        if (
          !Number.isFinite(hours) ||
          hours < 0 ||
          hours > 999999.99
        ) {
          taskErrors.estimatedHours =
            "Please enter valid estimated hours.";
        }
      }

      if (
        Object.keys(taskErrors).length > 0
      ) {
        nextErrors.tasks![task.id] =
          taskErrors;
      }
    });

    setErrors(nextErrors);

    return (
      !nextErrors.clientId &&
      !nextErrors.employeeIds &&
      Object.keys(nextErrors.tasks!).length === 0
    );
  };

  /* ========================= Submit ========================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading || !validateForm()) {
      return;
    }

    if (!onSubmit || !clientId) {
      return;
    }

    const payload: MonthlyTaskCreatePayload = {
      month,
      client_id: clientId,
      employee_ids: employeeIds,

      tasks: tasks.map((task) => ({
        title: task.title.trim(),

        description:
          task.description.trim() || null,

        priority: task.priority,

        start_date:
          task.startDate || null,

        due_date:
          task.dueDate || null,

        estimated_hours:
          task.estimatedHours !== ""
            ? Number(task.estimatedHours)
            : null,
      })),
    };

    await onSubmit(payload);
  };

  /* ========================= Close ========================= */

  const handleClose = () => {
    if (isLoading) {
      return;
    }

    onClose();
  };

  /* ========================= Input Classes ========================= */

  const inputClass = `
    h-11 w-full rounded-xl border border-slate-200
    bg-slate-50/70 px-3.5 text-[11px] text-slate-700
    outline-none transition-all duration-200
    placeholder:text-slate-400
    focus:border-[#2E3192] focus:bg-white
    focus:ring-4 focus:ring-[#2E3192]/[0.08]
    disabled:cursor-not-allowed disabled:opacity-60
  `;

  const getErrorInputClass = (hasError?: boolean) =>
    `${inputClass} ${
      hasError
        ? "!border-red-300 !focus:border-red-400 !focus:ring-red-100"
        : ""
    }`;

  /* ========================= Render ========================= */

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[3px] sm:p-5`}
    >

      <div
        className="flex max-h-[calc(100dvh-24px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_25px_80px_-20px_rgba(15,23,42,0.35)] sm:max-h-[calc(100dvh-40px)] sm:rounded-3xl"
        onClick={(event) =>
          event.stopPropagation()
        }
      >

        {/* ========================= Top Accent ========================= */}

        <div className="h-[3px] shrink-0 bg-gradient-to-r from-[#2E3192] via-indigo-500 to-blue-400" />

        {/* ========================= Header ========================= */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E3192]/15 to-indigo-100 text-[#2E3192]">
              <Layers3 className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="text-[14px] font-bold tracking-tight text-slate-900 sm:text-[16px]">
                Create Monthly Tasks
              </h2>

              <p className="mt-1 text-[10px] text-slate-500 sm:text-[11px]">
                Create and assign multiple tasks for a selected month.
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

        </div>

        {/* ========================= Error ========================= */}

        {error && (
          <div className="mx-4 mt-3 flex shrink-0 items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3.5 py-3 sm:mx-6">

            <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />

            <p className="text-[10px] font-medium leading-relaxed text-red-600">
              {error}
            </p>

          </div>
        )}

        {/* ========================= Form ========================= */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">

            <div className="space-y-5">

              {/* ========================= Month Selection ========================= */}

              <FormSection
                title="Monthly Schedule"
                description="Choose the month for creating your tasks."
                icon={<CalendarDays className="h-[18px] w-[18px]" />}
              >

                <div className="max-w-sm">

                  <FormLabel required>
                    Select Month
                  </FormLabel>

                  <div className="relative">

                    <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2E3192]" />

                    <input
                      type="month"
                      value={month}
                      onChange={(event) => {
                        setMonth(event.target.value);

                        setTasks((previous) =>
                          previous.map((task) => ({
                            ...task,
                            startDate: "",
                            dueDate: "",
                          }))
                        );

                        setErrors({});
                      }}
                      disabled={isLoading}
                      className={`${inputClass} pl-10`}
                    />

                  </div>

                  <div className="mt-2 flex items-start gap-1.5">
                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />

                    <p className="text-[10px] leading-relaxed text-slate-400">
                      All task start and due dates must fall within the selected month.
                    </p>
                  </div>

                  {month && (
                    <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#2E3192]/[0.06] px-3 py-2">

                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2E3192]" />

                      <span className="text-[10px] font-medium text-[#2E3192]">
                        {firstDay} to {lastDay}
                      </span>

                    </div>
                  )}

                </div>

              </FormSection>

              {/* ========================= Common Assignment ========================= */}

              <FormSection
                title="Common Assignment"
                description="These assignments will apply to all tasks below."
                icon={<UsersRound className="h-[18px] w-[18px]" />}
              >

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  {/* Client */}

                  <div className="min-w-0">

                    <FormLabel required>
                      Client
                    </FormLabel>

                    <div className="relative">

                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <select
                        value={clientId ?? ""}
                        onChange={(event) => {
                          setClientId(
                            event.target.value
                              ? Number(event.target.value)
                              : null
                          );

                          setErrors((previous) => ({
                            ...previous,
                            clientId: "",
                          }));
                        }}
                        disabled={isLoading}
                        className={`${getErrorInputClass(Boolean(errors.clientId))} appearance-none pl-10 pr-9`}
                      >

                        <option value="">
                          Select client
                        </option>

                        {clients.map((client) => (
                          <option
                            key={client.id}
                            value={client.id}
                          >
                            {client.name}
                          </option>
                        ))}

                      </select>

                      <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                        <svg
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="h-4 w-4"
                        >
                          <path
                            fillRule="evenodd"
                            d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>

                    </div>

                    {errors.clientId && (
                      <p className="mt-1.5 text-[10px] font-medium text-red-500">
                        {errors.clientId}
                      </p>
                    )}

                  </div>

                  {/* Employees */}

                  <div className="min-w-0">

                    <FormLabel required>
                      Assign Teams / Employees
                    </FormLabel>

                    <TaskAssignment
                      employees={employees}
                      selectedEmployeeIds={employeeIds}
                      onChange={(selectedEmployees) => {
                        setEmployeeIds(
                          selectedEmployees.map(
                            (employee) => employee.id
                          )
                        );

                        setErrors((previous) => ({
                          ...previous,
                          employeeIds: "",
                        }));
                      }}
                      disabled={isLoading}
                    />

                    {errors.employeeIds && (
                      <p className="mt-1.5 text-[10px] font-medium text-red-500">
                        {errors.employeeIds}
                      </p>
                    )}

                  </div>

                </div>

              </FormSection>

              {/* ========================= Task Details Header ========================= */}

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
                    <ClipboardList className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-[13px] font-bold text-slate-800">
                      Task Details
                    </h3>

                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Configure each task individually.
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-2">

                  <span className="rounded-full border border-[#2E3192]/10 bg-[#2E3192]/[0.06] px-3 py-1.5 text-[10px] font-semibold text-[#2E3192]">
                    {tasks.length} {tasks.length === 1 ? "Task" : "Tasks"}
                  </span>

                  <button
                    type="button"
                    onClick={addTask}
                    disabled={isLoading || tasks.length >= 100}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-[#2E3192] px-3.5 text-[10px] font-semibold text-white shadow-sm transition-all hover:bg-[#27297f] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Task
                  </button>

                </div>

              </div>

              {/* ========================= Task Cards ========================= */}

              <div className="space-y-4">

                {tasks.map((task, index) => {
                  const taskErrors =
                    errors.tasks?.[task.id] ?? {};

                  return (
                    <div
                      key={task.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                    >

                      {/* Task Card Header */}

                      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3.5 sm:px-5">

                        <div className="flex min-w-0 items-center gap-3">

                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2E3192]/15 to-indigo-100 text-[11px] font-bold text-[#2E3192]">
                            {String(index + 1).padStart(2, "0")}
                          </div>

                          <div className="min-w-0">
                            <h4 className="text-[12px] font-bold text-slate-800">
                              Task {index + 1}
                            </h4>

                            <p className="mt-0.5 text-[10px] text-slate-400">
                              Enter task information and schedule.
                            </p>
                          </div>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeTask(task.id)
                          }
                          disabled={
                            isLoading ||
                            tasks.length === 1
                          }
                          className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-red-100 bg-white px-2.5 text-[10px] font-semibold text-red-500 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                          title={
                            tasks.length === 1
                              ? "At least one task is required"
                              : "Remove task"
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">
                            Remove
                          </span>
                        </button>

                      </div>

                      {/* Task Card Content */}

                      <div className="space-y-5 p-4 sm:p-5">

                        {/* Title */}

                        <div>

                          <FormLabel required>
                            Task Title
                          </FormLabel>

                          <div className="relative">

                            <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                            <input
                              type="text"
                              value={task.title}
                              maxLength={255}
                              onChange={(event) =>
                                updateTask(
                                  task.id,
                                  "title",
                                  event.target.value
                                )
                              }
                              placeholder="e.g. Create Instagram campaign"
                              disabled={isLoading}
                              className={`${getErrorInputClass(Boolean(taskErrors.title))} pl-10`}
                            />

                          </div>

                          {taskErrors.title && (
                            <p className="mt-1.5 text-[10px] font-medium text-red-500">
                              {taskErrors.title}
                            </p>
                          )}

                        </div>

                        {/* Description */}

                        <div>

                          <FormLabel>
                            Description
                          </FormLabel>

                          <textarea
                            rows={3}
                            maxLength={10000}
                            value={task.description}
                            onChange={(event) =>
                              updateTask(
                                task.id,
                                "description",
                                event.target.value
                              )
                            }
                            placeholder="Describe task requirements and instructions..."
                            disabled={isLoading}
                            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-[11px] leading-relaxed text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#2E3192] focus:bg-white focus:ring-4 focus:ring-[#2E3192]/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
                          />

                          <p className="mt-1 text-right text-[9px] text-slate-400">
                            {task.description.length}/10000
                          </p>

                        </div>

                        {/* Priority */}

                        <div>

                          <FormLabel>
                            <span className="inline-flex items-center gap-1.5">
                              <Flag className="h-3.5 w-3.5 text-slate-400" />
                              Priority
                            </span>
                          </FormLabel>

                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">

                            {(
                              [
                                "LOW",
                                "MEDIUM",
                                "HIGH",
                                "URGENT",
                              ] as TaskPriority[]
                            ).map((priority) => {
                              const active =
                                task.priority === priority;

                              return (
                                <button
                                  key={priority}
                                  type="button"
                                  onClick={() =>
                                    updateTask(
                                      task.id,
                                      "priority",
                                      priority
                                    )
                                  }
                                  disabled={isLoading}
                                  className={`flex h-10 items-center justify-center gap-2 rounded-xl border text-[10px] font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                                    active
                                      ? getPriorityActiveClass(priority)
                                      : "border-slate-200 bg-slate-50/60 text-slate-500 hover:border-slate-300 hover:bg-white"
                                  }`}
                                >
                                  {active && (
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  )}

                                  {priority}
                                </button>
                              );
                            })}

                          </div>

                        </div>

                        {/* Schedule */}

                        <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 sm:p-4">

                          <div className="mb-4 flex items-center gap-2">

                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
                              <CalendarDays className="h-4 w-4" />
                            </div>

                            <div>
                              <h5 className="text-[11px] font-semibold text-slate-800">
                                Schedule & Estimated Hours
                              </h5>

                              <p className="mt-0.5 text-[9px] text-slate-400">
                                Set task timeline and expected effort.
                              </p>
                            </div>

                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                            {/* Start Date */}

                            <div>

                              <FormLabel>
                                Start Date
                              </FormLabel>

                              <input
                                type="date"
                                value={task.startDate}
                                min={firstDay || undefined}
                                max={lastDay || undefined}
                                onChange={(event) =>
                                  updateTask(
                                    task.id,
                                    "startDate",
                                    event.target.value
                                  )
                                }
                                disabled={isLoading}
                                className={getErrorInputClass(Boolean(taskErrors.startDate))}
                              />

                              {taskErrors.startDate && (
                                <p className="mt-1.5 text-[9px] font-medium text-red-500">
                                  {taskErrors.startDate}
                                </p>
                              )}

                            </div>

                            {/* Due Date */}

                            <div>

                              <FormLabel>
                                Due Date
                              </FormLabel>

                              <input
                                type="date"
                                value={task.dueDate}
                                min={
                                  task.startDate ||
                                  firstDay ||
                                  undefined
                                }
                                max={lastDay || undefined}
                                onChange={(event) =>
                                  updateTask(
                                    task.id,
                                    "dueDate",
                                    event.target.value
                                  )
                                }
                                disabled={isLoading}
                                className={getErrorInputClass(Boolean(taskErrors.dueDate))}
                              />

                              {taskErrors.dueDate && (
                                <p className="mt-1.5 text-[9px] font-medium text-red-500">
                                  {taskErrors.dueDate}
                                </p>
                              )}

                            </div>

                            {/* Estimated Hours */}

                            <div>

                              <FormLabel>
                                <span className="inline-flex items-center gap-1">
                                  <Clock3 className="h-3 w-3 text-slate-400" />
                                  Estimated Hours
                                </span>
                              </FormLabel>

                              <input
                                type="number"
                                min="0"
                                max="999999.99"
                                step="0.5"
                                value={task.estimatedHours}
                                onChange={(event) =>
                                  updateTask(
                                    task.id,
                                    "estimatedHours",
                                    event.target.value
                                  )
                                }
                                placeholder="e.g. 8"
                                disabled={isLoading}
                                className={getErrorInputClass(Boolean(taskErrors.estimatedHours))}
                              />

                              {taskErrors.estimatedHours && (
                                <p className="mt-1.5 text-[9px] font-medium text-red-500">
                                  {taskErrors.estimatedHours}
                                </p>
                              )}

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>
                  );
                })}

              </div>

              {/* ========================= Add Another Task ========================= */}

              <button
                type="button"
                onClick={addTask}
                disabled={isLoading || tasks.length >= 100}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#2E3192]/30 bg-[#2E3192]/[0.025] px-4 py-4 text-[11px] font-semibold text-[#2E3192] transition-all duration-200 hover:border-[#2E3192]/60 hover:bg-[#2E3192]/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E3192]/10 transition group-hover:bg-[#2E3192]/15">
                  <Plus className="h-4 w-4" />
                </span>

                Add Another Task
              </button>

              {tasks.length >= 100 && (
                <p className="text-center text-[10px] text-slate-400">
                  Maximum 100 tasks can be created in one request.
                </p>
              )}

            </div>

          </div>

          {/* ========================= Footer ========================= */}

          <div className="flex shrink-0 flex-col gap-3 border-t border-slate-100 bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">

            <div className="flex items-center gap-2">

              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
                <ClipboardList className="h-4 w-4" />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-800">
                  {tasks.length} {tasks.length === 1 ? "Task" : "Tasks"}
                </p>

                <p className="text-[9px] text-slate-400">
                  Ready to be created
                </p>
              </div>

            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">

              <button
                type="button"
                onClick={handleClose}
                disabled={isLoading}
                className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-5 text-[11px] font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-indigo-700 px-5 text-[11px] font-semibold text-white shadow-md shadow-[#2E3192]/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#2E3192]/20 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-[170px] sm:flex-none"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Tasks...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Create {tasks.length} Tasks
                  </>
                )}
              </button>

            </div>

          </div>

        </form>

      </div>

    </div>
  );
}

/* ========================= Helpers ========================= */

function getPriorityActiveClass(
  priority: TaskPriority
) {
  switch (priority) {
    case "LOW":
      return "border-emerald-200 bg-emerald-50 text-emerald-600";

    case "MEDIUM":
      return "border-[#2E3192]/20 bg-[#2E3192]/10 text-[#2E3192]";

    case "HIGH":
      return "border-orange-200 bg-orange-50 text-orange-600";

    case "URGENT":
      return "border-red-200 bg-red-50 text-red-600";

    default:
      return "border-[#2E3192]/20 bg-[#2E3192]/10 text-[#2E3192]";
  }
}
