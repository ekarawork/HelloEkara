
"use client";

import {
  FormEvent,
  useState,
} from "react";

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
} from "lucide-react";

import TaskAssignment from "@/src/components/admin/task/TaskAssignment";

import type {
  TaskEmployee,
  TaskPriority,
  MonthlyTaskCreatePayload,
} from "@/src/types/admin/task.types";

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
      // Month is required.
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

    tasks.forEach((task, index) => {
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

  /* ========================= Render ========================= */

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]">

      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(event) =>
          event.stopPropagation()
        }
      >

        {/* ========================= Header ========================= */}

        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
              <Layers3 className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Create Monthly Tasks
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Add multiple tasks for a selected month.
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

        </div>

        {/* ========================= Error ========================= */}

        {error && (
          <div className="border-b border-red-100 bg-red-50 px-6 py-2.5 text-[10px] text-red-600">
            {error}
          </div>
        )}

        {/* ========================= Form ========================= */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">

            <div className="space-y-6">

              {/* ========================= Month Selection ========================= */}

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#2E3192]" />

                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Monthly Schedule
                  </h3>
                </div>

                <div className="max-w-sm">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Select Month
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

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
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50"
                  />

                  <p className="mt-1 text-[10px] text-slate-400">
                    All task dates must fall within this month.
                  </p>
                </div>
              </div>

              {/* ========================= Assignment ========================= */}

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <UserRound className="h-4 w-4 text-[#2E3192]" />

                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                    Common Assignment
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                  {/* Client */}

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Client
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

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
                      className={`w-full rounded-lg border bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
                        errors.clientId
                          ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                          : "border-slate-200 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
                      }`}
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

                    {errors.clientId && (
                      <p className="mt-1 text-[10px] text-red-500">
                        {errors.clientId}
                      </p>
                    )}
                  </div>

                  {/* Employees */}

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Assign Teams / Employees
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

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
                      <p className="mt-1 text-[10px] text-red-500">
                        {errors.employeeIds}
                      </p>
                    )}
                  </div>

                </div>
              </div>

              {/* ========================= Task List Header ========================= */}

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">

                <div>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#2E3192]" />

                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                      Task Details
                    </h3>
                  </div>

                  <p className="mt-1 text-[10px] text-slate-400">
                    Add and configure individual tasks.
                  </p>
                </div>

                <div className="flex items-center gap-3">

                  <span className="rounded-full bg-[#2E3192]/10 px-3 py-1 text-[10px] font-semibold text-[#2E3192]">
                    {tasks.length} {tasks.length === 1 ? "Task" : "Tasks"}
                  </span>

                  <button
                    type="button"
                    onClick={addTask}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 rounded-lg bg-[#2E3192] px-3 py-2 text-[10px] font-medium text-white transition hover:bg-[#27297f] disabled:cursor-not-allowed disabled:opacity-50"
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
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >

                      {/* Task Card Header */}

                      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">

                        <div className="flex items-center gap-2">

                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[10px] font-bold text-[#2E3192]">
                            {String(index + 1).padStart(2, "0")}
                          </div>

                          <div>
                            <h4 className="text-xs font-semibold text-slate-800">
                              Task {index + 1}
                            </h4>

                            <p className="text-[10px] text-slate-400">
                              Enter task information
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
                          className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-medium text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                          title={
                            tasks.length === 1
                              ? "At least one task is required"
                              : "Remove task"
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>

                      </div>

                      <div className="space-y-4">

                        {/* Title */}

                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-slate-700">
                            Task Title
                            <span className="ml-1 text-red-500">
                              *
                            </span>
                          </label>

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
                            className={`w-full rounded-lg border bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
                              taskErrors.title
                                ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                : "border-slate-200 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
                            }`}
                          />

                          {taskErrors.title && (
                            <p className="mt-1 text-[10px] text-red-500">
                              {taskErrors.title}
                            </p>
                          )}
                        </div>

                        {/* Description */}

                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-slate-700">
                            Description
                          </label>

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
                            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50"
                          />
                        </div>

                        {/* Priority */}

                        <div>
                          <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-700">
                            <Flag className="h-3 w-3 text-slate-400" />
                            Priority
                          </label>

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
                                  className={`rounded-lg border px-3 py-2 text-[10px] font-medium transition ${
                                    active
                                      ? getPriorityActiveClass(priority)
                                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50"
                                  }`}
                                >
                                  {priority}
                                </button>
                              );
                            })}

                          </div>
                        </div>

                        {/* Schedule */}

                        <div>
                          <label className="mb-2 flex items-center gap-1 text-xs font-medium text-slate-700">
                            <CalendarDays className="h-3 w-3 text-slate-400" />
                            Schedule & Estimated Hours
                          </label>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                            {/* Start Date */}

                            <div>
                              <label className="mb-1.5 block text-[10px] font-medium text-slate-500">
                                Start Date
                              </label>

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
                                className={`w-full rounded-lg border bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
                                  taskErrors.startDate
                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                    : "border-slate-200 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
                                }`}
                              />

                              {taskErrors.startDate && (
                                <p className="mt-1 text-[10px] text-red-500">
                                  {taskErrors.startDate}
                                </p>
                              )}
                            </div>

                            {/* Due Date */}

                            <div>
                              <label className="mb-1.5 block text-[10px] font-medium text-slate-500">
                                Due Date
                              </label>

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
                                className={`w-full rounded-lg border bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
                                  taskErrors.dueDate
                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                    : "border-slate-200 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
                                }`}
                              />

                              {taskErrors.dueDate && (
                                <p className="mt-1 text-[10px] text-red-500">
                                  {taskErrors.dueDate}
                                </p>
                              )}
                            </div>

                            {/* Estimated Hours */}

                            <div>
                              <label className="mb-1.5 flex items-center gap-1 text-[10px] font-medium text-slate-500">
                                <Clock3 className="h-3 w-3" />
                                Estimated Hours
                              </label>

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
                                className={`w-full rounded-lg border bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
                                  taskErrors.estimatedHours
                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                    : "border-slate-200 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
                                }`}
                              />

                              {taskErrors.estimatedHours && (
                                <p className="mt-1 text-[10px] text-red-500">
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
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#2E3192]/30 bg-[#2E3192]/[0.03] px-4 py-3 text-xs font-medium text-[#2E3192] transition hover:border-[#2E3192]/60 hover:bg-[#2E3192]/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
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

          <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4">

            <p className="text-[10px] text-slate-500">
              {tasks.length} tasks will be created.
            </p>

            <div className="flex items-center gap-3">

              <button
                type="button"
                onClick={handleClose}
                disabled={isLoading}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="flex min-w-[150px] items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#27297f] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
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
