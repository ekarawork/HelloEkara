
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  X,
  Save,
  Loader2,
  CalendarDays,
  FileText,
  Flag,
  Tag,
  Bell,
  AlignLeft,
} from "lucide-react";

import type {
  EmployeeTask,
  EmployeeTaskPriority,
  CreateEmployeeTaskPayload,
  UpdateEmployeeTaskPayload,
} from "@/src/types/employee/employeeTask.types";

/* ========================= Props ========================= */

interface EmployeeTaskFormProps {
  task?: EmployeeTask | null;

  onSubmit: (
    payload:
      | CreateEmployeeTaskPayload
      | UpdateEmployeeTaskPayload
  ) => void | Promise<void>;

  onCancel: () => void;

  isLoading?: boolean;
}

/* ========================= Form Data ========================= */

interface EmployeeTaskFormData {
  title: string;
  description: string;
  category: string;
  priority: EmployeeTaskPriority;
  task_date: string;
  due_date: string;
  reminder_at: string;
  notes: string;
}

/* ========================= Constants ========================= */

const PRIORITY_OPTIONS: {
  label: string;
  value: EmployeeTaskPriority;
}[] = [
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
  { label: "Urgent", value: "URGENT" },
];

/* ========================= Helpers ========================= */

const getDateValue = (
  value?: string | Date | null
): string => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateTimeValue = (
  value?: string | Date | null
): string => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const getInitialFormData = (
  task?: EmployeeTask | null
): EmployeeTaskFormData => ({
  title: task?.title ?? "",
  description: task?.description ?? "",
  category: task?.category ?? "",
  priority: task?.priority ?? "MEDIUM",
  task_date: getDateValue(task?.task_date),
  due_date: getDateValue(task?.due_date),
  reminder_at: getDateTimeValue(task?.reminder_at),
  notes: task?.notes ?? "",
});

/* ========================= Component ========================= */

export default function EmployeeTaskForm({
  task = null,
  onSubmit,
  onCancel,
  isLoading = false,
}: EmployeeTaskFormProps) {
  const isEditMode = Boolean(task);

  /* ========================= Form State ========================= */

  const [formData, setFormData] =
    useState<EmployeeTaskFormData>(
      () => getInitialFormData(task)
    );

  const [errors, setErrors] = useState<
    Partial<Record<keyof EmployeeTaskFormData, string>>
  >({});

  /* ========================= Reset Form ========================= */

  useEffect(() => {
    setFormData(getInitialFormData(task));
    setErrors({});
  }, [task]);

  /* ========================= Field Handler ========================= */

  const handleChange = (
    field: keyof EmployeeTaskFormData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  /* ========================= Validation ========================= */

  const validateForm = (): boolean => {
    const newErrors: Partial<
      Record<keyof EmployeeTaskFormData, string>
    > = {};

    if (!formData.title.trim()) {
      newErrors.title = "Task title is required.";
    } else if (formData.title.trim().length > 255) {
      newErrors.title = "Task title cannot exceed 255 characters.";
    }

    if (!formData.task_date) {
      newErrors.task_date = "Task date is required.";
    }

    if (
      formData.due_date &&
      formData.task_date &&
      formData.due_date < formData.task_date
    ) {
      newErrors.due_date =
        "Due date cannot be earlier than task date.";
    }

    if (
      formData.reminder_at &&
      formData.task_date &&
      formData.reminder_at.slice(0, 10) < formData.task_date
    ) {
      newErrors.reminder_at =
        "Reminder cannot be earlier than task date.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* ========================= Submit ========================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading || !validateForm()) {
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      category: formData.category.trim() || undefined,
      priority: formData.priority,
      task_date: formData.task_date,
      due_date: formData.due_date || undefined,
      reminder_at: formData.reminder_at
        ? new Date(formData.reminder_at).toISOString()
        : undefined,
      notes: formData.notes.trim() || undefined,
    };

    await onSubmit(payload);
  };

  /* ========================= Styles ========================= */

  const inputClassName =
    "mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50 sm:text-[11px]";

  const labelClassName =
    "block text-[9px] font-medium text-slate-500 sm:text-[10px]";

  const errorClassName =
    "mt-1 text-[9px] font-medium text-red-600 sm:text-[10px]";

  /* ========================= Render ========================= */

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 px-3 py-4 backdrop-blur-[2px] sm:px-5">

      <div className="flex max-h-[calc(100vh-32px)] w-full max-w-[700px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.22)]">

        {/* ========================= Header ========================= */}

        <div className="shrink-0 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">

            <div>
              <div className="flex items-center gap-2">

                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
                  <FileText size={16} />
                </div>

                <div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                    {isEditMode ? "Edit Task" : "Create New Task"}
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-400 sm:text-[11px]">
                    {isEditMode
                      ? "Update your personal task details."
                      : "Create and organize your personal task."}
                  </p>
                </div>

              </div>
            </div>

            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              aria-label="Close form"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={16} strokeWidth={1.8} />
            </button>

          </div>
        </div>

        {/* ========================= Form ========================= */}

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <div className="space-y-3.5 px-5 py-4 sm:px-6">

            {/* ========================= Title ========================= */}

            <div>
              <FormLabel>
                Task title <span className="text-red-500">*</span>
              </FormLabel>

              <input
                type="text"
                value={formData.title}
                onChange={(event) =>
                  handleChange("title", event.target.value)
                }
                placeholder="Enter task title"
                maxLength={255}
                disabled={isLoading}
                className={`${inputClassName} ${
                  errors.title ? "border-red-400" : ""
                }`}
              />

              {errors.title && (
                <p className={errorClassName}>{errors.title}</p>
              )}
            </div>

            {/* ========================= Description ========================= */}

            <div>
              <FormLabel>
                Description
              </FormLabel>

              <div className="relative mt-1.5">
                <AlignLeft
                  size={14}
                  className="absolute left-2.5 top-2.5 text-slate-400"
                />

                <textarea
                  value={formData.description}
                  onChange={(event) =>
                    handleChange("description", event.target.value)
                  }
                  placeholder="Write task description..."
                  rows={2}
                  disabled={isLoading}
                  className="w-full resize-y rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-2.5 text-[10px] text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50 sm:text-[11px]"
                />
              </div>
            </div>

            {/* ========================= Category & Priority ========================= */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* Category */}

              <div className="min-w-0">
                <FormLabel>
                  Category
                </FormLabel>

                <div className="relative">
                  <Tag
                    size={14}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={formData.category}
                    onChange={(event) =>
                      handleChange("category", event.target.value)
                    }
                    placeholder="e.g. Personal, Work"
                    maxLength={100}
                    disabled={isLoading}
                    className={`${inputClassName} pl-8`}
                  />
                </div>
              </div>

              {/* Priority */}

              <div className="min-w-0">
                <FormLabel>
                  Priority
                </FormLabel>

                <div className="relative">
                  <Flag
                    size={14}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    value={formData.priority}
                    onChange={(event) =>
                      handleChange("priority", event.target.value)
                    }
                    disabled={isLoading}
                    className={`${inputClassName} appearance-none pl-8`}
                  >
                    {PRIORITY_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

            </div>

            {/* ========================= Task Date & Due Date ========================= */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* Task Date */}

              <div className="min-w-0">
                <FormLabel>
                  Task date <span className="text-red-500">*</span>
                </FormLabel>

                <div className="relative">
                  <CalendarDays
                    size={14}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="date"
                    value={formData.task_date}
                    onChange={(event) =>
                      handleChange("task_date", event.target.value)
                    }
                    disabled={isLoading}
                    className={`${inputClassName} pl-8 ${
                      errors.task_date ? "border-red-400" : ""
                    }`}
                  />
                </div>

                {errors.task_date && (
                  <p className={errorClassName}>
                    {errors.task_date}
                  </p>
                )}
              </div>

              {/* Due Date */}

              <div className="min-w-0">
                <FormLabel>
                  Due date
                </FormLabel>

                <div className="relative">
                  <CalendarDays
                    size={14}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="date"
                    min={formData.task_date || undefined}
                    value={formData.due_date}
                    onChange={(event) =>
                      handleChange("due_date", event.target.value)
                    }
                    disabled={isLoading}
                    className={`${inputClassName} pl-8 ${
                      errors.due_date ? "border-red-400" : ""
                    }`}
                  />
                </div>

                {errors.due_date && (
                  <p className={errorClassName}>
                    {errors.due_date}
                  </p>
                )}
              </div>

            </div>

            {/* ========================= Reminder ========================= */}

            <div>
              <FormLabel>
                Reminder date & time
              </FormLabel>

              <div className="relative">
                <Bell
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="datetime-local"
                  value={formData.reminder_at}
                  min={
                    formData.task_date
                      ? `${formData.task_date}T00:00`
                      : undefined
                  }
                  onChange={(event) =>
                    handleChange("reminder_at", event.target.value)
                  }
                  disabled={isLoading}
                  className={`${inputClassName} pl-8 ${
                    errors.reminder_at ? "border-red-400" : ""
                  }`}
                />
              </div>

              {errors.reminder_at && (
                <p className={errorClassName}>
                  {errors.reminder_at}
                </p>
              )}

              <p className="mt-1 text-[8px] text-slate-400 sm:text-[9px]">
                Optional: Set a reminder for this task.
              </p>
            </div>

            {/* ========================= Notes ========================= */}

            <div>
              <FormLabel>
                Notes
              </FormLabel>

              <textarea
                value={formData.notes}
                onChange={(event) =>
                  handleChange("notes", event.target.value)
                }
                placeholder="Add any additional notes..."
                rows={2}
                disabled={isLoading}
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50 sm:text-[11px]"
              />
            </div>

          </div>

          {/* ========================= Footer ========================= */}

          <div className="sticky bottom-0 border-t border-slate-100 bg-white px-5 py-3 sm:px-6">
            <div className="flex items-center justify-end gap-2">

              <button
                type="button"
                onClick={onCancel}
                disabled={isLoading}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#2E3192] px-3.5 text-[10px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#27297f] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2
                      size={13}
                      className="animate-spin"
                    />
                    {isEditMode ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <Save size={13} />
                    {isEditMode ? "Update Task" : "Create Task"}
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

/* ========================= Form Label ========================= */

function FormLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <label className="block text-[9px] font-medium text-slate-500 sm:text-[10px]">
      {children}
    </label>
  );
}
