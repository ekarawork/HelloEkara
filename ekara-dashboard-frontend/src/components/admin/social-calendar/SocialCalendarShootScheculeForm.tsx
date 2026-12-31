"use client";

import {
  FormEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Clock3,
  FileText,
  Info,
  Loader2,
  UserRound,
  Users,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  ShootSchedule,
  CreateShootSchedulePayload,
  UpdateShootSchedulePayload,
} from "@/src/types/admin/shootSchedule.types";

import {
  createShootScheduleSchema,
  updateShootScheduleSchema,
} from "@/src/validations/admin/shootSchedule.validation";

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

export interface ClientOption {
  id: number;
  uuid?: string;
  name: string;
}

export interface EmployeeOption {
  id: number;
  uuid?: string;
  name: string;
}

interface SocialCalendarShootScheculeFormProps {
  formId?: string;

  mode?: "create" | "edit";

  schedule?: ShootSchedule | null;

  clients?: ClientOption[];

  employees?: EmployeeOption[];

  isLoading?: boolean;

  defaultDate?: string;

  onSubmit: (
    payload:
      | CreateShootSchedulePayload
      | UpdateShootSchedulePayload
  ) => void | Promise<void>;

  onCancel: () => void;
}

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date: Date): string => {
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getTodayDate = (): string => {
  return formatDate(new Date());
};

const parseDate = (value: string): Date => {
  const [year, month, day] = value
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) {
    return new Date();
  }

  return new Date(year, month - 1, day);
};

const normalizeTime = (value?: string | null): string => {
  return value ? value.slice(0, 5) : "";
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarShootScheculeForm({
  formId,
  mode = "create",
  schedule = null,
  clients = [],
  employees = [],
  isLoading = false,
  defaultDate,
  onSubmit,
  onCancel,
}: SocialCalendarShootScheculeFormProps) {
  const [clientId, setClientId] = useState("");

  const [employeeId, setEmployeeId] = useState("");

  const [startDate, setStartDate] = useState(getTodayDate);

  const [endDate, setEndDate] = useState(getTodayDate);

  const [startTime, setStartTime] = useState("");

  const [endTime, setEndTime] = useState("");

  const [notes, setNotes] = useState("");

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  /* =======================================================
     INITIALIZE FORM
  ======================================================= */

  useEffect(() => {
    if (mode === "edit" && schedule) {
      setClientId(String(schedule.client_id));

      setEmployeeId(String(schedule.employee_id));

      setStartDate(
        schedule.start_date?.slice(0, 10) ||
          getTodayDate()
      );

      setEndDate(
        schedule.end_date?.slice(0, 10) ||
          getTodayDate()
      );

      setStartTime(normalizeTime(schedule.start_time));

      setEndTime(normalizeTime(schedule.end_time));

      setNotes(schedule.notes || "");

      setErrors({});

      return;
    }

    const initialDate = defaultDate || getTodayDate();

    setClientId("");
    setEmployeeId("");

    setStartDate(initialDate);
    setEndDate(initialDate);

    setStartTime("");
    setEndTime("");

    setNotes("");

    setErrors({});
  }, [mode, schedule, defaultDate]);

  /* =======================================================
     CLEAR FIELD ERROR
  ======================================================= */

  const clearError = (field: string) => {
    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const updated = { ...previous };

      delete updated[field];

      return updated;
    });
  };

  /* =======================================================
     VALIDATION
  ======================================================= */

  const validateForm = (): boolean => {
    const values = {
      client_id: clientId,
      employee_id: employeeId,
      start_date: startDate,
      end_date: endDate,
      start_time: startTime,
      end_time: endTime,
      notes: notes.trim() || undefined,
    };

    const schema =
      mode === "edit"
        ? updateShootScheduleSchema
        : createShootScheduleSchema;

    const result = schema.safeParse(values);

    if (result.success) {
      setErrors({});
      return true;
    }

    const newErrors: Record<string, string> = {};

    result.error.issues.forEach((issue) => {
      const field = String(issue.path[0] || "form");

      if (!newErrors[field]) {
        newErrors[field] = issue.message;
      }
    });

    setErrors(newErrors);

    return false;
  };

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading || !validateForm()) {
      return;
    }

    const payload: CreateShootSchedulePayload = {
      client_id: Number(clientId),

      employee_id: Number(employeeId),

      start_date: startDate,

      end_date: endDate,

      start_time: startTime,

      end_time: endTime,

      notes: notes.trim() || undefined,
    };

    await onSubmit(payload);
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
<form
  id={formId}
  onSubmit={handleSubmit}
  className={`${poppins.className} w-full min-w-0`}
>
      <div className="space-y-5">

        {/* =================================================
            SHOOT INFORMATION
        ================================================= */}

        <FormSection
          title="Shoot Information"
          description="Select the client and assigned employee for this shoot."
          icon={<Clapperboard size={16} />}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            <CustomSelectField
              label="Client"
              name="client_id"
              value={clientId}
              icon={<UserRound size={16} />}
              placeholder="Select client"
              options={clients.map((client) => ({
                value: String(client.id),
                label: client.name,
              }))}
              onChange={(value) => {
                setClientId(value);
                clearError("client_id");
              }}
              disabled={isLoading}
              error={errors.client_id}
              required
            />

            <CustomSelectField
              label="Assigned Employee"
              name="employee_id"
              value={employeeId}
              icon={<Users size={16} />}
              placeholder="Select employee"
              options={employees.map((employee) => ({
                value: String(employee.id),
                label: employee.name,
              }))}
              onChange={(value) => {
                setEmployeeId(value);
                clearError("employee_id");
              }}
              disabled={isLoading}
              error={errors.employee_id}
              required
            />

          </div>
        </FormSection>

        {/* =================================================
            SHOOT DATE & TIME
        ================================================= */}

        <FormSection
          title="Shoot Date & Time"
          description="Choose the start and end date and time for the shoot."
          icon={<CalendarDays size={16} />}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            <CustomDatePickerField
              label="Start Date"
              name="start_date"
              value={startDate}
              onChange={(value) => {
                setStartDate(value);

                clearError("start_date");
                clearError("end_date");
                clearError("end_time");

                if (!endDate || endDate < value) {
                  setEndDate(value);
                }
              }}
              disabled={isLoading}
              error={errors.start_date}
              required
            />

            <CustomDatePickerField
              label="End Date"
              name="end_date"
              value={endDate}
              onChange={(value) => {
                setEndDate(value);

                clearError("end_date");
                clearError("end_time");
              }}
              disabled={isLoading}
              error={errors.end_date}
              required
            />

          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            <TimeField
              label="Start Time"
              name="start_time"
              value={startTime}
              onChange={(value) => {
                setStartTime(value);

                clearError("start_time");
                clearError("end_time");
              }}
              disabled={isLoading}
              error={errors.start_time}
              required
            />

            <TimeField
              label="End Time"
              name="end_time"
              value={endTime}
              onChange={(value) => {
                setEndTime(value);
                clearError("end_time");
              }}
              disabled={isLoading}
              error={errors.end_time}
              required
            />

          </div>

          <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2.5">
            <Clock3
              size={14}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-[10px] leading-relaxed text-amber-700">
              End date and time must be after the start
              date and time.
            </p>
          </div>

        </FormSection>

        {/* =================================================
            SHOOT NOTES
        ================================================= */}

        <FormSection
          title="Shoot Notes"
          description="Add instructions or additional information for the shoot."
          icon={<FileText size={16} />}
        >
          <div className="min-w-0">

            <div className="mb-1.5 flex items-center justify-between gap-2">

              <FormLabel htmlFor="notes">
                Notes
              </FormLabel>

              <span className="text-[9px] font-medium tabular-nums text-slate-400">
                {notes.length}/5000
              </span>

            </div>

            <textarea
              id="notes"
              name="notes"
              rows={4}
              value={notes}
              maxLength={5000}
              disabled={isLoading}
              placeholder="Add shoot location, instructions or other details..."
              onChange={(event) => {
                setNotes(event.target.value);
                clearError("notes");
              }}
              className={`min-h-[110px] w-full resize-none rounded-xl border bg-slate-50/50 px-3 py-3 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                errors.notes
                  ? "border-red-300"
                  : "border-slate-200"
              }`}
            />

            {errors.notes && (
              <p className="mt-1.5 text-[10px] font-medium text-red-500">
                {errors.notes}
              </p>
            )}

          </div>
        </FormSection>

        {/* =================================================
            INFORMATION
        ================================================= */}

        <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm">
            <Info size={17} />
          </div>

          <div className="min-w-0">

            <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
              {mode === "edit"
                ? "Update Shoot Schedule"
                : "New Shoot Schedule"}
            </p>

            <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
              {mode === "edit"
                ? "Update the selected shoot schedule and save your changes."
                : "Create a shoot schedule for the selected client and employee. The new schedule will be saved as pending."}
            </p>

          </div>

        </div>

      </div>

      {/* ===================================================
          FOOTER
      =================================================== */}

      {/* <div className="sticky bottom-0 z-10 mt-5 border-t border-slate-100 bg-white py-3.5">

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">

          <button
            type="button"
            onClick={onCancel}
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
                <Loader2
                  size={15}
                  className="animate-spin"
                />

                {mode === "edit"
                  ? "Updating..."
                  : "Saving..."}
              </>
            ) : (
              <>
                <CheckCircle2 size={15} />

                {mode === "edit"
                  ? "Update Schedule"
                  : "Create Schedule"}
              </>
            )}
          </button>

        </div>

      </div> */}
    </form>
  );
}

/* =========================================================
   CUSTOM SELECT FIELD
========================================================= */

interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectFieldProps {
  label: string;
  name: string;
  value: string;
  options: CustomSelectOption[];
  icon?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

function CustomSelectField({
  label,
  name,
  value,
  options,
  icon,
  disabled = false,
  required = false,
  error,
  placeholder = "Select option",
  onChange,
}: CustomSelectFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(
    (option) => option.value === value
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen]);

  return (
    <div className="min-w-0">

      <FormLabel htmlFor={name} required={required}>
        {label}
      </FormLabel>

      <div
        ref={dropdownRef}
        className="relative mt-1.5"
      >
        <button
          type="button"
          id={name}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-invalid={Boolean(error)}
          onClick={() => {
            setIsOpen((previous) => !previous);
          }}
          className={`group flex h-11 w-full items-center gap-2.5 rounded-xl border bg-slate-50/50 px-3 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? "border-red-300"
              : isOpen
                ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                : "border-slate-200"
          }`}
        >
          {icon && (
            <span className="shrink-0 text-slate-400 transition-colors group-hover:text-[#2E3192]">
              {icon}
            </span>
          )}

          <span
            className={`min-w-0 flex-1 truncate text-[11px] font-medium ${
              selectedOption
                ? "text-slate-700"
                : "text-slate-400"
            }`}
          >
            {selectedOption?.label || placeholder}
          </span>

          <ChevronDown
            size={15}
            className={`shrink-0 text-slate-400 transition-transform duration-200 ${
              isOpen
                ? "rotate-180 text-[#2E3192]"
                : ""
            }`}
          />
        </button>

        {isOpen && !disabled && (
          <div className="absolute left-0 right-0 top-[calc(100%+7px)] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_35px_rgba(15,23,42,0.14)]">

            <div
              role="listbox"
              aria-label={label}
              className="max-h-52 space-y-1 overflow-y-auto"
            >
              {options.length === 0 ? (
                <p className="px-3 py-3 text-[11px] text-slate-400">
                  No options available.
                </p>
              ) : (
                options.map((option) => {
                  const isSelected =
                    value === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(option.value);
                        setIsOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[11px] transition-all duration-150 ${
                        isSelected
                          ? "bg-indigo-50 font-semibold text-[#2E3192]"
                          : "font-medium text-slate-600 hover:bg-slate-50 hover:text-[#2E3192]"
                      }`}
                    >
                      <span className="truncate">
                        {option.label}
                      </span>

                      {isSelected && (
                        <Check
                          size={14}
                          className="shrink-0 text-[#2E3192]"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>

          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-[9px] font-medium text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}

/* =========================================================
   CUSTOM DATE PICKER
========================================================= */

interface CustomDatePickerFieldProps {
  label: string;
  name: string;
  value: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onChange: (value: string) => void;
}

function CustomDatePickerField({
  label,
  name,
  value,
  disabled = false,
  required = false,
  error,
  onChange,
}: CustomDatePickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const selected = value
      ? parseDate(value)
      : new Date();

    return new Date(
      selected.getFullYear(),
      selected.getMonth(),
      1
    );
  });

  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen]);

  const selectedDate = value
    ? parseDate(value)
    : null;

  const year = visibleMonth.getFullYear();

  const month = visibleMonth.getMonth();

  const firstDay = new Date(year, month, 1);

  const startOffset = (firstDay.getDay() + 6) % 7;

  const gridStart = new Date(
    year,
    month,
    1 - startOffset
  );

  const calendarDays = Array.from(
    { length: 42 },
    (_, index) =>
      new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + index
      )
  );

  const today = getTodayDate();

  const changeMonth = (amount: number) => {
    setVisibleMonth(
      new Date(year, month + amount, 1)
    );
  };

  const selectDate = (date: Date) => {
    onChange(formatDate(date));
    setIsOpen(false);
  };

  const displayDate = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select date";

  return (
    <div className="min-w-0">

      <FormLabel htmlFor={name} required={required}>
        {label}
      </FormLabel>

      <div
        ref={calendarRef}
        className="relative mt-1.5"
      >
        <button
          type="button"
          id={name}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-invalid={Boolean(error)}
          onClick={() => {
            if (!isOpen) {
              const selected = value
                ? parseDate(value)
                : new Date();

              setVisibleMonth(
                new Date(
                  selected.getFullYear(),
                  selected.getMonth(),
                  1
                )
              );
            }

            setIsOpen((previous) => !previous);
          }}
          className={`group flex h-11 w-full items-center gap-2.5 rounded-xl border bg-slate-50/50 px-3 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? "border-red-300"
              : isOpen
                ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                : "border-slate-200"
          }`}
        >
          <CalendarDays
            size={16}
            className="shrink-0 text-slate-400 transition-colors group-hover:text-[#2E3192]"
          />

          <span
            className={`min-w-0 flex-1 truncate text-[11px] font-medium ${
              selectedDate
                ? "text-slate-700"
                : "text-slate-400"
            }`}
          >
            {displayDate}
          </span>

          <ChevronDown
            size={15}
            className={`shrink-0 text-slate-400 transition-transform duration-200 ${
              isOpen
                ? "rotate-180 text-[#2E3192]"
                : ""
            }`}
          />
        </button>

        {isOpen && !disabled && (
          <div
            role="dialog"
            aria-label={`Choose ${label}`}
            className="absolute left-0 top-[calc(100%+7px)] z-[60] w-[min(280px,80vw)] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_15px_40px_rgba(15,23,42,0.16)] sm:p-4"
          >

            {/* CALENDAR HEADER */}

            <div className="mb-4 flex items-center justify-between gap-2">

              <div>

                <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                  Select date
                </p>

                <p className="mt-1 text-sm font-bold text-slate-800">
                  {visibleMonth.toLocaleDateString(
                    "en-US",
                    {
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </p>

              </div>

              <div className="flex items-center gap-1">

                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => changeMonth(-1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronLeft size={15} />
                </button>

                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => changeMonth(1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronRight size={15} />
                </button>

              </div>

            </div>

            {/* WEEK DAYS */}

            <div className="mb-2 grid grid-cols-7">

              {[
                "Mon",
                "Tue",
                "Wed",
                "Thu",
                "Fri",
                "Sat",
                "Sun",
              ].map((day) => (
                <div
                  key={day}
                  className="py-2 text-center text-[9px] font-semibold text-slate-400"
                >
                  {day}
                </div>
              ))}

            </div>

            {/* CALENDAR DAYS */}

            <div className="grid grid-cols-7 gap-y-1">

              {calendarDays.map((date) => {
                const dateString = formatDate(date);

                const isCurrentMonth =
                  date.getMonth() === month;

                const isSelected =
                  value === dateString;

                const isToday =
                  today === dateString;

                return (
                  <button
                    key={dateString}
                    type="button"
                    aria-label={dateString}
                    aria-pressed={isSelected}
                    onClick={() => selectDate(date)}
                    className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-medium transition-all duration-150 ${
                      isSelected
                        ? "bg-[#2E3192] font-bold text-white shadow-md shadow-indigo-200"
                        : isToday
                          ? "border border-indigo-200 bg-indigo-50 font-bold text-[#2E3192]"
                          : isCurrentMonth
                            ? "text-slate-600 hover:bg-indigo-50 hover:text-[#2E3192]"
                            : "text-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}

            </div>

            {/* CALENDAR FOOTER */}

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">

              <button
                type="button"
                onClick={() => selectDate(new Date())}
                className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-[#2E3192] transition hover:bg-indigo-50"
              >
                Today
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 transition hover:bg-slate-100"
              >
                Close
              </button>

            </div>

          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-[9px] font-medium text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}

/* =========================================================
   TIME FIELD
========================================================= */

interface TimeFieldProps {
  label: string;
  name: string;
  value: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onChange: (value: string) => void;
}

function TimeField({
  label,
  name,
  value,
  disabled = false,
  required = false,
  error,
  onChange,
}: TimeFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel htmlFor={name} required={required}>
        {label}
      </FormLabel>

      <div className="group relative mt-1.5">

        <div className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center text-slate-400 transition-colors group-focus-within:text-[#2E3192]">
          <Clock3 size={16} />
        </div>

        <input
          id={name}
          name={name}
          type="time"
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          className={`h-11 w-full min-w-0 rounded-xl border bg-slate-50/50 pl-10 pr-3 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? "border-red-300"
              : "border-slate-200"
          }`}
        />

      </div>

      {error && (
        <p className="mt-1.5 text-[9px] font-medium text-red-500">
          {error}
        </p>
      )}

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

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">

          <h3 className="text-[11px] font-bold text-slate-800 sm:text-xs">
            {title}
          </h3>

          <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400 sm:text-[10px]">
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
   FORM LABEL
========================================================= */

function FormLabel({
  children,
  required = false,
  htmlFor,
}: {
  children: ReactNode;
  required?: boolean;
  htmlFor?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-[10px] font-semibold text-slate-600 sm:text-[11px]"
    >
      {children}

      {required && (
        <span className="ml-0.5 text-red-500">
          *
        </span>
      )}
    </label>
  );
}