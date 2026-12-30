
"use client";

import {
  FormEvent,
  ReactNode,
  useEffect,
  useState,
} from "react";

import {
  X,
  Plus,
  FileText,
  UsersRound,
  Flag,
  CalendarDays,
  Clock3,
  Info,
  LoaderCircle,
  ClipboardList,
  AlignLeft,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

import TaskAssignment from "@/src/components/admin/task/TaskAssignment";

import type {
  TaskEmployee,
  TaskPriority,
} from "@/src/types/admin/task.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

export interface TaskFormData {
  title: string;
  description: string;
  clientId: number | null;
  employeeIds: number[];
  priority: TaskPriority;
  startDate: string;
  dueDate: string;
  estimatedHours: string;
}

export interface TaskFormClient {
  id: number;
  name: string;
}

interface TaskFormProps {
  mode?: "add" | "edit";
  initialData?: Partial<TaskFormData>;
  clients?: TaskFormClient[];
  employees?: TaskEmployee[];
  isLoading?: boolean;
  error?: string | null;
  onClose: () => void;
  onSubmit?: (
    data: TaskFormData
  ) => void | Promise<void>;
}

/* =========================================================
   DEFAULT FORM DATA
========================================================= */

const DEFAULT_FORM_DATA: TaskFormData = {
  title: "",
  description: "",
  clientId: null,
  employeeIds: [],
  priority: "MEDIUM",
  startDate: "",
  dueDate: "",
  estimatedHours: "",
};

/* =========================================================
   DATE HELPER
========================================================= */

function parseLocalDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  const date = new Date(year, month, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function TaskForm({
  mode = "add",
  initialData,
  clients = [],
  employees = [],
  isLoading = false,
  error = null,
  onClose,
  onSubmit,
}: TaskFormProps) {
  const isEditMode = mode === "edit";

  /* =====================================================
     FORM STATE
  ===================================================== */

  const [formData, setFormData] =
    useState<TaskFormData>(DEFAULT_FORM_DATA);

  const [errors, setErrors] =
    useState<Record<string, string>>({});

  const [isClientDropdownOpen, setIsClientDropdownOpen] =
    useState(false);

  /* =====================================================
     INITIAL DATA
  ===================================================== */

  useEffect(() => {
    if (!initialData) {
      setFormData({
        ...DEFAULT_FORM_DATA,
      });

      setErrors({});
      return;
    }

    setFormData({
      ...DEFAULT_FORM_DATA,
      ...initialData,
      estimatedHours:
        initialData.estimatedHours ?? "",
    });

    setErrors({});
  }, [initialData]);

  /* =====================================================
     FIELD CHANGE
  ===================================================== */

  const updateField = <
    K extends keyof TaskFormData
  >(
    field: K,
    value: TaskFormData[K]
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  };

  /* =====================================================
     VALIDATION
  ===================================================== */

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      nextErrors.title = "Task title is required.";
    } else if (formData.title.trim().length > 255) {
      nextErrors.title =
        "Task title cannot exceed 255 characters.";
    }

    if (!formData.clientId) {
      nextErrors.clientId = "Please select a client.";
    }

    if (formData.employeeIds.length === 0) {
      nextErrors.employeeIds =
        "Please assign at least one employee.";
    }

    if (
      formData.startDate &&
      formData.dueDate &&
      formData.dueDate < formData.startDate
    ) {
      nextErrors.dueDate =
        "Due date cannot be before start date.";
    }

    if (formData.estimatedHours) {
      const estimatedHours = Number(
        formData.estimatedHours
      );

      if (
        Number.isNaN(estimatedHours) ||
        estimatedHours < 0
      ) {
        nextErrors.estimatedHours =
          "Estimated hours must be valid.";
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading) return;

    if (!validateForm()) return;

    const submitData: TaskFormData = {
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      estimatedHours: formData.estimatedHours.trim(),
    };

    if (onSubmit) {
      await onSubmit(submitData);
    }
  };

  /* =====================================================
     CLOSE
  ===================================================== */

  const handleClose = () => {
    if (isLoading) return;

    setFormData({
      ...DEFAULT_FORM_DATA,
    });

    setErrors({});
    setIsClientDropdownOpen(false);

    onClose();
  };

  /* =====================================================
     RENDER
  ===================================================== */

  const selectedClient = clients.find(
    (client) => client.id === formData.clientId
  );

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[100] box-border flex w-screen max-w-[100vw] items-center justify-center overflow-x-hidden overflow-y-auto bg-slate-950/50 px-3 py-3 backdrop-blur-[3px] sm:px-5 sm:py-5`}
    >
      <div className="relative flex max-h-[calc(100dvh-24px)] w-full min-w-0 max-w-[760px] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.25)] sm:max-h-[calc(100dvh-40px)]">

        {/* TOP ACCENT */}

        <div className="absolute left-0 right-0 top-0 z-20 h-[3px] bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* HEADER */}

        <div className="shrink-0 border-b border-slate-100 bg-white px-4 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-6">
          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] sm:h-12 sm:w-12">
              {isEditMode ? (
                <ClipboardList
                  size={21}
                  strokeWidth={1.8}
                />
              ) : (
                <Plus
                  size={22}
                  strokeWidth={2}
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                {isEditMode
                  ? "Edit Task"
                  : "Create New Task"}
              </h2>

              <p className="mt-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
                {isEditMode
                  ? "Update task information, assignment and schedule."
                  : "Create a task, assign your team and configure its schedule."}
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close task form"
              disabled={isLoading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-all duration-200 hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={17} />
            </button>

          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mx-4 mt-3 flex shrink-0 items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[10px] font-medium leading-relaxed text-red-600 sm:mx-6 sm:text-xs">
            <Info
              size={15}
              className="mt-0.5 shrink-0"
            />

            <span>{error}</span>
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div
            className="
              min-h-0 flex-1 overflow-y-auto overscroll-contain
              px-4 py-4 sm:px-6 sm:py-5
              [&::-webkit-scrollbar]:w-[5px]
              [&::-webkit-scrollbar-track]:bg-slate-50
              [&::-webkit-scrollbar-thumb]:rounded-full
              [&::-webkit-scrollbar-thumb]:bg-indigo-200
              hover:[&::-webkit-scrollbar-thumb]:bg-[#2E3192]
              [scrollbar-color:#c7d2fe_#f8fafc]
              [scrollbar-width:thin]
            "
          >
            <div className="space-y-5">

              {/* TASK INFORMATION */}

              <FormSection
                title="Task Information"
                description="Enter the task title and describe the work requirements."
                icon={<FileText size={15} />}
              >
                <FormField
                  label="Task title"
                  placeholder="e.g. Create Instagram campaign"
                  value={formData.title}
                  onChange={(value) =>
                    updateField("title", value)
                  }
                  icon={<ClipboardList size={16} />}
                  disabled={isLoading}
                  maxLength={255}
                  error={errors.title}
                />

                <FormTextarea
                  label="Description"
                  placeholder="Describe the task, requirements, instructions..."
                  value={formData.description}
                  onChange={(value) =>
                    updateField("description", value)
                  }
                  icon={<AlignLeft size={16} />}
                  disabled={isLoading}
                />
              </FormSection>

              {/* ASSIGNMENT */}

              <FormSection
                title="Assignment"
                description="Select the client and assign employees to this task."
                icon={<UsersRound size={15} />}
              >
                {/* CLIENT CUSTOM SELECT */}

                <div className="min-w-0">
                  <FormLabel>
                    Client <RequiredMark />
                  </FormLabel>

                  <div className="relative mt-1.5">

                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() =>
                        setIsClientDropdownOpen((previous) => !previous)
                      }
                      className={`group flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:bg-white focus:ring-[3px] disabled:cursor-not-allowed disabled:opacity-60 ${
                        isClientDropdownOpen
                          ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                          : errors.clientId
                            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                            : "border-slate-200 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">

                        <Building2
                          size={16}
                          className={`shrink-0 transition-colors ${
                            isClientDropdownOpen
                              ? "text-[#2E3192]"
                              : "text-slate-400"
                          }`}
                        />

                        <span
                          className={`truncate text-[11px] font-medium ${
                            selectedClient
                              ? "text-slate-700"
                              : "text-slate-400"
                          }`}
                        >
                          {selectedClient?.name || "Select client"}
                        </span>

                      </span>

                      <ChevronDown
                        size={15}
                        className={`shrink-0 text-slate-400 transition-all duration-200 group-hover:text-[#2E3192] ${
                          isClientDropdownOpen
                            ? "rotate-180 text-[#2E3192]"
                            : ""
                        }`}
                      />
                    </button>

                    {isClientDropdownOpen && (
                      <>
                        <button
                          type="button"
                          aria-label="Close client dropdown"
                          onClick={() =>
                            setIsClientDropdownOpen(false)
                          }
                          className="fixed inset-0 z-[30] cursor-default bg-transparent"
                        />

                        <div className="absolute left-0 top-[calc(100%+10px)] z-[110] max-h-[260px] w-full overflow-y-auto rounded-[18px] border border-slate-200 bg-white p-2 shadow-[0_15px_45px_rgba(15,23,42,0.16)]">

                          {clients.length > 0 ? (
                            <div className="space-y-1">

                              {clients.map((client) => {
                                const isSelected =
                                  formData.clientId === client.id;

                                return (
                                  <button
                                    key={client.id}
                                    type="button"
                                    onClick={() => {
                                      updateField(
                                        "clientId",
                                        client.id
                                      );

                                      setIsClientDropdownOpen(false);
                                    }}
                                    className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-150 ${
                                      isSelected
                                        ? "bg-indigo-50 text-[#2E3192]"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-[#2E3192]"
                                    }`}
                                  >
                                    <span className="truncate text-[11px] font-medium">
                                      {client.name}
                                    </span>

                                    {isSelected && (
                                      <Check
                                        size={15}
                                        strokeWidth={2.5}
                                        className="shrink-0 text-[#2E3192]"
                                      />
                                    )}
                                  </button>
                                );
                              })}

                            </div>
                          ) : (
                            <div className="px-3 py-5 text-center text-[10px] font-medium text-slate-400">
                              No clients available
                            </div>
                          )}

                        </div>
                      </>
                    )}

                  </div>

                  {errors.clientId && (
                    <FieldError message={errors.clientId} />
                  )}
                </div>

                {/* EMPLOYEES */}

                <div className="min-w-0">
                  <FormLabel>
                    Assign Teams / Employees <RequiredMark />
                  </FormLabel>

                  <div className="mt-1.5">
                    <TaskAssignment
                      employees={employees}
                      selectedEmployeeIds={formData.employeeIds}
                      onChange={(selectedEmployees) =>
                        updateField(
                          "employeeIds",
                          selectedEmployees.map(
                            (employee) => employee.id
                          )
                        )
                      }
                      disabled={isLoading}
                    />
                  </div>

                  {errors.employeeIds && (
                    <FieldError message={errors.employeeIds} />
                  )}
                </div>
              </FormSection>

              {/* TASK SETTINGS */}

              <FormSection
                title="Task Settings"
                description="Choose the priority level for this task."
                icon={<Flag size={15} />}
              >
                <div className="min-w-0">
                  <FormLabel>
                    Task priority
                  </FormLabel>

                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(
                      [
                        "LOW",
                        "MEDIUM",
                        "HIGH",
                        "URGENT",
                      ] as TaskPriority[]
                    ).map((priority) => {
                      const active =
                        formData.priority === priority;

                      return (
                        <button
                          key={priority}
                          type="button"
                          onClick={() =>
                            updateField("priority", priority)
                          }
                          disabled={isLoading}
                          className={`flex h-10 items-center justify-center rounded-xl border px-3 text-[10px] font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                            active
                              ? getPriorityActiveClass(priority)
                              : "border-slate-200 bg-slate-50/50 text-slate-500 hover:border-indigo-200 hover:bg-indigo-50/50"
                          }`}
                        >
                          {priority}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </FormSection>

              {/* SCHEDULE */}

              <FormSection
                title="Schedule"
                description="Set the task start date, due date and estimated working hours."
                icon={<CalendarDays size={15} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  {/* START DATE */}

                  <DatePickerField
                    label="Start date"
                    placeholder="Select start date"
                    value={formData.startDate}
                    onChange={(value) =>
                      updateField("startDate", value)
                    }
                    disabled={isLoading}
                  />

                  {/* DUE DATE */}

                  <DatePickerField
                    label="Due date"
                    placeholder="Select due date"
                    value={formData.dueDate}
                    minDate={formData.startDate}
                    onChange={(value) =>
                      updateField("dueDate", value)
                    }
                    disabled={isLoading}
                    error={errors.dueDate}
                  />

                </div>

                {/* ESTIMATED HOURS */}

                <FormField
                  label="Estimated hours"
                  type="number"
                  placeholder="e.g. 8"
                  value={formData.estimatedHours}
                  onChange={(value) =>
                    updateField("estimatedHours", value)
                  }
                  icon={<Clock3 size={16} />}
                  disabled={isLoading}
                  min="0"
                  step="0.5"
                  error={errors.estimatedHours}
                />
              </FormSection>

              {/* INFORMATION */}

              <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  <Info size={16} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                    Task information
                  </p>

                  <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
                    {isEditMode
                      ? "Review the task details, client assignment, team members and schedule before updating."
                      : "Please review the task details, client assignment, team members and schedule before creating the task."}
                  </p>
                </div>

              </div>

            </div>
          </div>

          {/* FOOTER */}

          <div className="z-10 shrink-0 border-t border-slate-100 bg-white px-4 py-3.5 sm:px-6">
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">

              <button
                type="button"
                onClick={handleClose}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                    {isEditMode
                      ? "Updating..."
                      : "Creating..."}
                  </>
                ) : (
                  <>
                    {isEditMode ? (
                      <ClipboardList size={15} />
                    ) : (
                      <Plus size={15} />
                    )}

                    {isEditMode
                      ? "Update Task"
                      : "Create Task"}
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

/* =========================================================
   FORM SECTION
========================================================= */

function FormSection({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">

      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-[11px] font-bold text-slate-800 sm:text-xs">
            {title}
          </h3>

          <p className="mt-0.5 text-[9px] text-slate-400 sm:text-[10px]">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

interface FormFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  type?: string;
  icon?: ReactNode;
  disabled?: boolean;
  error?: string;
  maxLength?: number;
  min?: string;
  step?: string;
  onChange: (value: string) => void;
}

function FormField({
  label,
  value,
  placeholder,
  type = "text",
  icon,
  disabled = false,
  error,
  maxLength,
  min,
  step,
  onChange,
}: FormFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel>
        {label}
      </FormLabel>

      <div className="group relative mt-1.5">

        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 z-[1] flex -translate-y-1/2 items-center justify-center text-slate-400 transition-colors duration-200 group-focus-within:text-[#2E3192]">
            {icon}
          </div>
        )}

        <input
          type={type}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          min={min}
          step={step}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`h-11 w-full min-w-0 rounded-xl border bg-slate-50/50 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:bg-white focus:ring-[3px] disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? "border-red-300 focus:border-red-400 focus:ring-red-100"
              : "border-slate-200 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
          } ${
            icon ? "pl-10 pr-3" : "px-3"
          }`}
        />

      </div>

      {error && (
        <FieldError message={error} />
      )}

    </div>
  );
}

/* =========================================================
   CUSTOM DATE PICKER FIELD
========================================================= */

interface DatePickerFieldProps {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  minDate?: string;
}

function DatePickerField({
  label,
  value,
  placeholder,
  onChange,
  disabled = false,
  error,
  minDate,
}: DatePickerFieldProps) {
  const today = new Date();

  const selectedDate = value
    ? parseLocalDate(value)
    : null;

  const minimumDate = minDate
    ? parseLocalDate(minDate)
    : null;

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(
    selectedDate
      ? new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        )
      : new Date(
          today.getFullYear(),
          today.getMonth(),
          1
        )
  );

  useEffect(() => {
    if (selectedDate) {
      setVisibleMonth(
        new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        )
      );
    }
  }, [value]);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthLabel = visibleMonth.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  const firstDay = new Date(year, month, 1).getDay();

  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const displayDate = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: totalDays },
      (_, index) => index + 1
    ),
  ];

  const changeMonth = (direction: number) => {
    setVisibleMonth(
      new Date(year, month + direction, 1)
    );
  };

  const isBeforeMinimum = (day: number) => {
    if (!minimumDate) return false;

    const currentDate = new Date(year, month, day);

    return currentDate < minimumDate;
  };

  const isSelected = (day: number) =>
    selectedDate?.getFullYear() === year &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getDate() === day;

  const isToday = (day: number) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day;

  const selectDate = (day: number) => {
    if (isBeforeMinimum(day)) return;

    const date = new Date(year, month, day);

    onChange(formatLocalDate(date));
    setIsOpen(false);
  };

  const handleToday = () => {
    const todayValue = formatLocalDate(today);

    if (minDate && todayValue < minDate) return;

    onChange(todayValue);

    setVisibleMonth(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      )
    );

    setIsOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
  };

const isTodayDisabled =
  !!minimumDate &&
  formatLocalDate(today) < formatLocalDate(minimumDate);

  return (
    <div className="relative min-w-0">

      <FormLabel>
        {label}
      </FormLabel>

      {/* DATE TRIGGER */}

      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((previous) => !previous)}
        className={`group mt-1.5 flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:bg-white focus:ring-[3px] disabled:cursor-not-allowed disabled:opacity-60 ${
          isOpen
            ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
            : error
              ? "border-red-300 focus:border-red-400 focus:ring-red-100"
              : "border-slate-200 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">

          <CalendarDays
            size={16}
            className="shrink-0 text-slate-400 transition-colors group-hover:text-[#2E3192]"
          />

          <span
            className={`truncate text-[11px] font-medium ${
              displayDate
                ? "text-slate-700"
                : "text-slate-400"
            }`}
          >
            {displayDate || placeholder}
          </span>

        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#2E3192]" : ""
          }`}
        />
      </button>

      {error && (
        <FieldError message={error} />
      )}

      {/* CALENDAR POPUP */}

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close calendar"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[120] cursor-default bg-transparent"
          />

          <div className="absolute left-0 top-[calc(100%+10px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[18px] border border-slate-200 bg-white p-3.5 shadow-[0_15px_45px_rgba(15,23,42,0.16)] sm:p-4">

            {/* CALENDAR HEADER */}

            <div className="mb-4 flex items-center justify-between gap-2">

              <div className="min-w-0">
                <p className="text-[12px] font-bold text-slate-800">
                  {monthLabel}
                </p>

                <p className="mt-0.5 text-[9px] text-slate-400">
                  Select {label.toLowerCase()}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">

                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronRight size={16} />
                </button>

              </div>
            </div>

            {/* WEEK DAYS */}

            <div className="mb-2 grid grid-cols-7 gap-1">
              {[
                "Su",
                "Mo",
                "Tu",
                "We",
                "Th",
                "Fr",
                "Sa",
              ].map((day) => (
                <div
                  key={day}
                  className="flex h-8 items-center justify-center text-[9px] font-semibold text-slate-400"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* DATE GRID */}

            <div className="grid grid-cols-7 gap-1">

              {calendarCells.map((day, index) => (
                <div
                  key={`${year}-${month}-${index}`}
                  className="flex aspect-square items-center justify-center"
                >

                  {day ? (
                    <button
                      type="button"
                      disabled={isBeforeMinimum(day)}
                      onClick={() => selectDate(day)}
                      className={`relative flex h-full w-full items-center justify-center rounded-lg text-[10px] font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent ${
                        isSelected(day)
                          ? "bg-[#2E3192] text-white shadow-sm"
                          : isBeforeMinimum(day)
                            ? "text-slate-300"
                            : isToday(day)
                              ? "border border-indigo-200 bg-indigo-50 font-bold text-[#2E3192] hover:bg-indigo-100"
                              : "text-slate-600 hover:bg-indigo-50 hover:text-[#2E3192]"
                      }`}
                    >
                      {day}

                      {isToday(day) &&
                        !isSelected(day) &&
                        !isBeforeMinimum(day) && (
                          <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#2E3192]" />
                        )}
                    </button>
                  ) : (
                    <span />
                  )}

                </div>
              ))}

            </div>

            {/* FOOTER */}

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">

              <button
                type="button"
                onClick={handleClear}
                className="rounded-lg px-2.5 py-2 text-[10px] font-semibold text-slate-500 transition-colors hover:bg-red-50 hover:text-red-500"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={handleToday}
                disabled={isTodayDisabled}
                className="rounded-lg bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-[#2E3192] transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Today
              </button>

            </div>

          </div>
        </>
      )}

    </div>
  );
}

/* =========================================================
   FORM TEXTAREA
========================================================= */

function FormTextarea({
  label,
  value,
  placeholder,
  icon,
  disabled = false,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  icon?: ReactNode;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="min-w-0">

      <FormLabel>
        {label}
      </FormLabel>

      <div className="group relative mt-1.5">

        {icon && (
          <div className="pointer-events-none absolute left-3 top-3 z-[1] text-slate-400 transition-colors duration-200 group-focus-within:text-[#2E3192]">
            {icon}
          </div>
        )}

        <textarea
          rows={4}
          maxLength={10000}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`w-full min-w-0 resize-none rounded-xl border border-slate-200 bg-slate-50/50 py-3 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            icon ? "pl-10 pr-3" : "px-3"
          }`}
        />

      </div>
    </div>
  );
}

/* =========================================================
   FORM LABEL
========================================================= */

function FormLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <label className="block text-[10px] font-semibold text-slate-600 sm:text-[11px]">
      {children}
    </label>
  );
}

/* =========================================================
   REQUIRED MARK
========================================================= */

function RequiredMark() {
  return (
    <span className="ml-1 text-red-500">
      *
    </span>
  );
}

/* =========================================================
   FIELD ERROR
========================================================= */

function FieldError({
  message,
}: {
  message: string;
}) {
  return (
    <p className="mt-1.5 text-[9px] font-medium leading-relaxed text-red-500">
      {message}
    </p>
  );
}

/* =========================================================
   PRIORITY ACTIVE CLASS
========================================================= */

function getPriorityActiveClass(
  priority: TaskPriority
) {
  switch (priority) {
    case "LOW":
      return "border-emerald-200 bg-emerald-50 text-emerald-600 shadow-sm";

    case "MEDIUM":
      return "border-[#2E3192]/20 bg-[#2E3192]/10 text-[#2E3192] shadow-sm";

    case "HIGH":
      return "border-orange-200 bg-orange-50 text-orange-600 shadow-sm";

    case "URGENT":
      return "border-red-200 bg-red-50 text-red-600 shadow-sm";

    default:
      return "border-[#2E3192]/20 bg-[#2E3192]/10 text-[#2E3192]";
  }
}
