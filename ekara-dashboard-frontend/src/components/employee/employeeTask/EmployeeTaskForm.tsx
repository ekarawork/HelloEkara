"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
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
  ClipboardList,
  StickyNote,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  EmployeeTask,
  EmployeeTaskPriority,
  CreateEmployeeTaskPayload,
  UpdateEmployeeTaskPayload,
} from "@/src/types/employee/employeeTask.types";

/* ========================= FONT ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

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

/* ========================= Reusable Styles ========================= */

const inputClassName =
  "mt-1.5 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-xs font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 sm:text-[13px]";

const labelClassName =
  "block text-[11px] font-semibold text-slate-600 sm:text-xs";

const errorClassName =
  "mt-1.5 text-[10px] font-medium text-red-500 sm:text-[11px]";

/* ========================= Reusable Components ========================= */

function FormLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <label className={labelClassName}>
      {children}
    </label>
  );
}


/* =========================================================
   CUSTOM PRIORITY SELECT
========================================================= */

interface CustomPrioritySelectProps {
  label: string;
  value: EmployeeTaskPriority;
  disabled?: boolean;
  onChange: (value: EmployeeTaskPriority) => void;
}

function CustomPrioritySelect({
  label,
  value,
  disabled = false,
  onChange,
}: CustomPrioritySelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = PRIORITY_OPTIONS.find(
    (option) => option.value === value
  );

  const priorityColors: Record<EmployeeTaskPriority, string> = {
    LOW: "bg-emerald-50 text-emerald-700",
    MEDIUM: "bg-amber-50 text-amber-700",
    HIGH: "bg-orange-50 text-orange-700",
    URGENT: "bg-red-50 text-red-600",
  };

  return (
    <div className="relative min-w-0">
      <FormLabel>{label}</FormLabel>

      <div className="relative mt-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen((previous) => !previous)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-xs font-semibold outline-none transition-all duration-200 ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : "border-slate-200 hover:border-indigo-200"
          } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2.5">
            <Flag
              size={16}
              className="shrink-0 text-slate-400"
            />

            <span className="truncate text-slate-700">
              {selectedOption?.label}
            </span>

            {selectedOption && (
              <span
                className={`rounded-md px-2 py-1 text-[9px] font-bold ${
                  priorityColors[value]
                }`}
              >
                {selectedOption.label}
              </span>
            )}
          </span>

          <ChevronDown
            size={17}
            className={`shrink-0 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Close priority dropdown"
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[110] cursor-default"
            />

            <div
              role="listbox"
              aria-label="Priority options"
              className="absolute left-0 top-[calc(100%+10px)] z-[120] w-full min-w-[220px] rounded-[18px] border border-slate-200/90 bg-white p-2 shadow-[0_18px_45px_rgba(15,23,42,0.15)]"
            >
              {PRIORITY_OPTIONS.map((option) => {
                const isSelected = option.value === value;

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
                    className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold transition-all duration-150 ${
                      isSelected
                        ? "bg-indigo-50/80 text-[#2E3192]"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                    }`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                      {isSelected && (
                        <Check
                          size={17}
                          strokeWidth={2.8}
                          className="text-[#2E3192]"
                        />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      {option.label}
                    </span>

                    <span
                      className={`rounded-md px-2 py-1 text-[9px] font-bold ${
                        priorityColors[option.value]
                      }`}
                    >
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   CUSTOM DATE PICKER
========================================================= */

interface CustomDatePickerProps {
  label: string;
  value: string;
  disabled?: boolean;
  minDate?: string;
  mode?: "date" | "datetime";
  error?: string;
  onChange: (value: string) => void;
}

function CustomDatePicker({
  label,
  value,
  disabled = false,
  minDate,
  mode = "date",
  error,
  onChange,
}: CustomDatePickerProps) {
  const today = new Date();

  const selectedDate = value
    ? parsePickerDate(value)
    : null;

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const initial = selectedDate ?? today;

    return new Date(
      initial.getFullYear(),
      initial.getMonth(),
      1
    );
  });

  const [selectedTime, setSelectedTime] = useState(() => {
    if (mode !== "datetime" || !value) return "09:00";

    const match = /T(\d{2}):(\d{2})/.exec(value);

    return match ? `${match[1]}:${match[2]}` : "09:00";
  });

  useEffect(() => {
    if (!selectedDate) return;

    setVisibleMonth(
      new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        1
      )
    );

    if (mode === "datetime") {
      const match = /T(\d{2}):(\d{2})/.exec(value);

      if (match) {
        setSelectedTime(`${match[1]}:${match[2]}`);
      }
    }
  }, [value, mode]);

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
  const totalDays = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from(
      { length: totalDays },
      (_, index) => index + 1
    ),
  ];

  const formatDate = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
  };

  const changeMonth = (direction: number) => {
    setVisibleMonth(
      new Date(year, month + direction, 1)
    );
  };

  const isToday = (day: number) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day;

  const isSelected = (day: number) =>
    selectedDate?.getFullYear() === year &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getDate() === day;

  const selectDate = (day: number) => {
    const date = new Date(year, month, day);
    const dateString = formatDate(date);

    if (minDate && dateString < minDate) return;

    if (mode === "datetime") {
      onChange(`${dateString}T${selectedTime}`);
    } else {
      onChange(dateString);
      setIsOpen(false);
    }
  };

  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) +
      (mode === "datetime" && value.includes("T")
        ? ` · ${selectedTime}`
        : "")
    : mode === "datetime"
      ? "Select date & time"
      : "Select date";

  const handleTimeChange = (time: string) => {
    setSelectedTime(time);

    if (selectedDate) {
      onChange(`${formatDate(selectedDate)}T${time}`);
    }
  };

    const updateTimeParts = (
    hour12: string,
    minute: string,
    period: string
  ) => {
    let hour = Number(hour12);

    if (period === "AM" && hour === 12) {
      hour = 0;
    } else if (period === "PM" && hour !== 12) {
      hour += 12;
    }

    const formattedTime = `${String(hour).padStart(2, "0")}:${minute}`;

    setSelectedTime(formattedTime);

    if (selectedDate) {
      onChange(`${formatDate(selectedDate)}T${formattedTime}`);
    }
  };

  const [currentHour, currentMinute] = selectedTime.split(":");

  const hour24 = Number(currentHour);
  const displayHour = String(hour24 % 12 || 12).padStart(2, "0");
  const displayPeriod = hour24 >= 12 ? "PM" : "AM";

  return (
    <div className="min-w-0">
      <FormLabel>{label}</FormLabel>

      <div className="relative mt-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen((previous) => !previous)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={`group flex h-11 w-full items-center gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-xs font-medium outline-none transition-all duration-200 ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : error
                ? "border-red-300"
                : "border-slate-200 hover:border-indigo-200"
          } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
        >
          <CalendarDays
            size={16}
            className={`shrink-0 ${
              isOpen ? "text-[#2E3192]" : "text-slate-400"
            }`}
          />

          <span
            className={`min-w-0 flex-1 truncate ${
              selectedDate ? "text-slate-700" : "text-slate-400"
            }`}
          >
            {displayValue}
          </span>

          <ChevronDown
            size={17}
            className={`shrink-0 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Close calendar"
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[120] cursor-default"
            />

            <div
              role="dialog"
              aria-label="Choose date"
              className="absolute left-0 top-[calc(100%+10px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[20px] border border-slate-200/90 bg-white p-4 shadow-[0_20px_55px_rgba(15,23,42,0.18)]"
            >
              {/* Calendar Header */}

              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                    {monthLabel}
                  </p>

                  <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                    Select a date
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              {/* Week Days */}

              <div className="mb-2 grid grid-cols-7 gap-1">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                  (day) => (
                    <div
                      key={day}
                      className="flex h-8 items-center justify-center text-[10px] font-bold text-slate-400"
                    >
                      {day}
                    </div>
                  )
                )}
              </div>

              {/* Date Grid */}

              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((day, index) => {
                  if (day === null) {
                    return (
                      <div
                        key={`empty-${index}`}
                        className="h-9"
                      />
                    );
                  }

                  const dateString = formatDate(
                    new Date(year, month, day)
                  );

                  const selected = isSelected(day);
                  const currentDay = isToday(day);
                  const isBeforeMin = Boolean(
                    minDate && dateString < minDate
                  );

                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={isBeforeMin}
                      onClick={() => selectDate(day)}
                      aria-label={`${monthLabel} ${day}`}
                      aria-pressed={selected}
                      className={`relative flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:text-slate-200 ${
                        selected
                          ? "bg-[#2E3192] text-white shadow-[0_3px_8px_rgba(46,49,146,0.25)]"
                          : currentDay
                            ? "border border-indigo-200 bg-indigo-50 text-[#2E3192] hover:bg-indigo-100"
                            : "text-slate-700 hover:bg-indigo-50 hover:text-[#2E3192]"
                      }`}
                    >
                      {day}

                      {currentDay && !selected && (
                        <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#2E3192]" />
                      )}
                    </button>
                  );
                })}
              </div>

{/* Custom Time Picker */}

{mode === "datetime" && (
  <div className="mt-4 border-t border-slate-100 pt-4">

    <div className="mb-3 flex items-center justify-between gap-2">
      <div>
        <p className="text-[11px] font-bold text-slate-700">
          Reminder time
        </p>

        <p className="mt-0.5 text-[9px] font-medium text-slate-400">
          Select your preferred time
        </p>
      </div>

      <div className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1.5">
        <span className="text-[9px] font-semibold text-indigo-400">
          TIME
        </span>

        <span className="text-xs font-bold text-[#2E3192]">
          {displayHour}:{currentMinute} {displayPeriod}
        </span>
      </div>
    </div>

    <div className="grid grid-cols-[1fr_auto_1fr_1fr] items-center gap-2">

      {/* Hour */}

      <div className="min-w-0">
        <label className="mb-1.5 block text-center text-[9px] font-bold uppercase tracking-wider text-slate-400">
          Hour
        </label>

        <div className="relative">
          <select
            value={displayHour}
            onChange={(event) =>
              updateTimeParts(
                event.target.value,
                currentMinute,
                displayPeriod
              )
            }
            className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-2 text-center text-sm font-bold text-slate-700 outline-none transition-all hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10"
          >
            {Array.from({ length: 12 }, (_, index) => {
              const hour = String(index + 1).padStart(2, "0");

              return (
                <option key={hour} value={hour}>
                  {hour}
                </option>
              );
            })}
          </select>

          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
      </div>

      {/* Separator */}

      <div className="mt-5 text-lg font-bold text-slate-300">
        :
      </div>

      {/* Minutes */}

      <div className="min-w-0">
        <label className="mb-1.5 block text-center text-[9px] font-bold uppercase tracking-wider text-slate-400">
          Minute
        </label>

        <div className="relative">
          <select
            value={currentMinute}
            onChange={(event) =>
              updateTimeParts(
                displayHour,
                event.target.value,
                displayPeriod
              )
            }
            className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-2 text-center text-sm font-bold text-slate-700 outline-none transition-all hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10"
          >
            {Array.from({ length: 60 }, (_, index) => {
              const minute = String(index).padStart(2, "0");

              return (
                <option key={minute} value={minute}>
                  {minute}
                </option>
              );
            })}
          </select>

          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
      </div>

      {/* AM / PM */}

      <div className="min-w-0">
        <label className="mb-1.5 block text-center text-[9px] font-bold uppercase tracking-wider text-slate-400">
          Period
        </label>

        <div className="flex h-11 flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-0.5">

          <button
            type="button"
            onClick={() =>
              updateTimeParts(
                displayHour,
                currentMinute,
                "AM"
              )
            }
            className={`flex flex-1 items-center justify-center rounded-lg text-[10px] font-bold transition-all ${
              displayPeriod === "AM"
                ? "bg-[#2E3192] text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            AM
          </button>

          <button
            type="button"
            onClick={() =>
              updateTimeParts(
                displayHour,
                currentMinute,
                "PM"
              )
            }
            className={`flex flex-1 items-center justify-center rounded-lg text-[10px] font-bold transition-all ${
              displayPeriod === "PM"
                ? "bg-[#2E3192] text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            PM
          </button>

        </div>
      </div>

    </div>

    <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2">
      <CalendarDays
        size={12}
        className="shrink-0 text-slate-400"
      />

      <p className="text-[9px] font-medium text-slate-500">
        Selected reminder time:{" "}
        <span className="font-bold text-[#2E3192]">
          {displayHour}:{currentMinute} {displayPeriod}
        </span>
      </p>
    </div>

  </div>
)}

              {/* Footer */}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setIsOpen(false);
                  }}
                  className="rounded-lg px-2 py-1.5 text-[10px] font-semibold text-slate-400 transition-colors hover:bg-slate-50 hover:text-red-500"
                >
                  Clear
                </button>

                <div className="flex items-center gap-2">
                  {mode === "datetime" && (
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedDate) {
                          onChange(
                            `${formatDate(selectedDate)}T${selectedTime}`
                          );
                        }
                        setIsOpen(false);
                      }}
                      disabled={!selectedDate}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-[10px] font-semibold text-slate-500 transition-colors hover:bg-slate-50 disabled:opacity-40"
                    >
                      Done
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const todayString = formatDate(today);

                      if (minDate && todayString < minDate) return;

                      if (mode === "datetime") {
                        onChange(`${todayString}T${selectedTime}`);
                      } else {
                        onChange(todayString);
                      }

                      setVisibleMonth(
                        new Date(
                          today.getFullYear(),
                          today.getMonth(),
                          1
                        )
                      );

                      setIsOpen(false);
                    }}
                    className="rounded-lg bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-[#2E3192] transition-colors hover:bg-indigo-100"
                  >
                    Today
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-[10px] font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

/* =========================================================
   DATE PARSER
========================================================= */

function parsePickerDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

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
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-xs font-bold text-slate-800 sm:text-sm">
            {title}
          </h3>

          <p className="mt-0.5 text-[10px] text-slate-400 sm:text-[11px]">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4">
        {children}
      </div>
    </section>
  );
}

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

  /* ========================= Render ========================= */

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[100] box-border flex w-screen max-w-[100vw] items-center justify-center overflow-x-hidden overflow-y-auto bg-slate-950/50 px-3 py-3 backdrop-blur-[3px] sm:px-5 sm:py-5`}
    >
      <div className="relative box-border flex max-h-[calc(100dvh-24px)] w-full min-w-0 max-w-[700px] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.25)] sm:max-h-[calc(100dvh-40px)]">

        {/* ========================= Top Accent ========================= */}

        <div className="absolute left-0 right-0 top-0 z-20 h-[3px] bg-gradient-to-r from-[#2E3192] via-indigo-500 to-blue-400" />

        {/* ========================= Header ========================= */}

        <div className="shrink-0 border-b border-slate-100 bg-white px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-center justify-between gap-3">

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2E3192] to-indigo-500 text-white shadow-md shadow-indigo-200/60 sm:h-12 sm:w-12">
                <FileText size={20} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                  {isEditMode ? "Edit Task" : "Create New Task"}
                </h2>

                <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
                  {isEditMode
                    ? "Update your personal task details."
                    : "Create and organize your personal task."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              aria-label="Close form"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={17} strokeWidth={2} />
            </button>

          </div>
        </div>

        {/* ========================= Form ========================= */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* ========================= Scrollable Content ========================= */}

          <div className="employee-task-form-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50/50 px-4 py-4 sm:px-6 sm:py-5">
            <div className="space-y-5">

              {/* ========================= Task Information ========================= */}

              <FormSection
                title="Task Information"
                description="Enter the basic details of your task."
                icon={<ClipboardList size={18} />}
              >
                {/* Task Title */}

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
                    aria-invalid={Boolean(errors.title)}
                    className={`${inputClassName} ${
                      errors.title
                        ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                        : ""
                    }`}
                  />

                  {errors.title && (
                    <p className={errorClassName}>
                      {errors.title}
                    </p>
                  )}
                </div>

                {/* Description */}

                <div>
                  <FormLabel>Description</FormLabel>

                  <div className="relative mt-1.5">
                    <AlignLeft
                      size={16}
                      className="absolute left-3.5 top-3 text-slate-400"
                    />

                    <textarea
                      value={formData.description}
                      onChange={(event) =>
                        handleChange("description", event.target.value)
                      }
                      placeholder="Write task description..."
                      rows={3}
                      disabled={isLoading}
                      className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 py-3 pl-10 pr-3.5 text-xs font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-100 sm:text-[13px]"
                    />
                  </div>
                </div>

                {/* Category & Priority */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  {/* Category */}

                  <div className="min-w-0">
                    <FormLabel>Category</FormLabel>

                    <div className="relative">
                      <Tag
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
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
                        className={`${inputClassName} pl-10`}
                      />
                    </div>
                  </div>

                  {/* Priority */}

                  <div className="min-w-0">
                    <CustomPrioritySelect
                      label="Priority"
                      value={formData.priority}
                      disabled={isLoading}
                      onChange={(value) => handleChange("priority", value)}
                    />
                  </div>

                </div>
              </FormSection>

              {/* ========================= Schedule & Reminder ========================= */}

              <FormSection
                title="Schedule & Reminder"
                description="Set the task date, deadline and reminder."
                icon={<CalendarDays size={18} />}
              >
                {/* Task Date & Due Date */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  {/* Task Date */}

                  <div className="min-w-0">
                    <CustomDatePicker
                      label="Task date *"
                      value={formData.task_date}
                      disabled={isLoading}
                      onChange={(value) => handleChange("task_date", value)}
                      error={errors.task_date}
                    />
                  </div>

                  {/* Due Date */}

                  <div className="min-w-0">
                    <CustomDatePicker
                      label="Due date"
                      value={formData.due_date}
                      disabled={isLoading}
                      minDate={formData.task_date}
                      onChange={(value) => handleChange("due_date", value)}
                      error={errors.due_date}
                    />
                  </div>

                </div>

                {/* Reminder */}

                <div>
                  <CustomDatePicker
                    label="Reminder date & time"
                    value={formData.reminder_at}
                    mode="datetime"
                    disabled={isLoading}
                    minDate={formData.task_date}
                    onChange={(value) => handleChange("reminder_at", value)}
                    error={errors.reminder_at}
                  />

                  <p className="mt-2 text-[10px] text-slate-400">
                    Optional: Set a reminder for this task.
                  </p>
                </div>
              </FormSection>

              {/* ========================= Additional Notes ========================= */}

              <FormSection
                title="Additional Notes"
                description="Add any extra information related to this task."
                icon={<StickyNote size={18} />}
              >
                <div>
                  <FormLabel>Notes</FormLabel>

                  <textarea
                    value={formData.notes}
                    onChange={(event) =>
                      handleChange("notes", event.target.value)
                    }
                    placeholder="Add any additional notes..."
                    rows={3}
                    disabled={isLoading}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-xs font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-100 sm:text-[13px]"
                  />
                </div>
              </FormSection>

            </div>
          </div>

          {/* ========================= Footer ========================= */}

          <div className="z-10 shrink-0 border-t border-slate-200 bg-white px-4 py-3.5 sm:px-6">
            <div className="flex items-center justify-between gap-3">

              <p className="hidden text-[10px] text-slate-400 sm:block">
                {isEditMode
                  ? "Make sure your task details are up to date."
                  : "Fill in the required fields to create your task."}
              </p>

              <div className="ml-auto flex items-center justify-end gap-2.5">

                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isLoading}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#252879] hover:shadow-md active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        size={15}
                        className="animate-spin"
                      />
                      {isEditMode ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    <>
                      <Save size={15} />
                      {isEditMode ? "Update Task" : "Create Task"}
                    </>
                  )}
                </button>

              </div>
            </div>
          </div>
        </form>
      </div>

      {/* ========================= Scrollbar ========================= */}

      <style jsx global>{`
        .employee-task-form-scroll {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 transparent;
        }

        .employee-task-form-scroll::-webkit-scrollbar {
          width: 5px;
        }

        .employee-task-form-scroll::-webkit-scrollbar-track {
          background: transparent;
        }

        .employee-task-form-scroll::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 20px;
        }

        .employee-task-form-scroll::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}