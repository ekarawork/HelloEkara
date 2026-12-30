
"use client";

import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useState,
} from "react";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Radio,
  FileText,
  Info,
  LoaderCircle,
  Check,
  X,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  EmployeeSocialCalendarLive,
  SocialCalendarLivePlatform,
  CreateEmployeeSocialCalendarLivePayload,
  UpdateEmployeeSocialCalendarLivePayload,
} from "@/src/types/employee/socialCalendarLive.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarLiveFormProps {
  mode?: "create" | "edit";
  live?: EmployeeSocialCalendarLive | null;
  isLoading?: boolean;
  defaultLiveDate?: string;

  onSubmit: (
    payload:
      | CreateEmployeeSocialCalendarLivePayload
      | UpdateEmployeeSocialCalendarLivePayload
  ) => void | Promise<void>;

  onCancel: () => void;
}

/* =========================================================
   PLATFORM OPTIONS
========================================================= */

const PLATFORM_OPTIONS: {
  value: SocialCalendarLivePlatform;
  label: string;
}[] = [
  {
    value: "meta",
    label: "Meta",
  },
  {
    value: "google",
    label: "Google",
  },
];

/* =========================================================
   HELPERS
========================================================= */

const getTodayDate = (): string => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isValidDate = (date: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);
  const selectedDate = new Date(year, month - 1, day);

  return (
    selectedDate.getFullYear() === year &&
    selectedDate.getMonth() === month - 1 &&
    selectedDate.getDate() === day
  );
};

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

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarLiveForm({
  mode = "create",
  live = null,
  isLoading = false,
  defaultLiveDate,
  onSubmit,
  onCancel,
}: SocialCalendarLiveFormProps) {
  const [liveDate, setLiveDate] = useState<string>(getTodayDate());

  const [platform, setPlatform] =
    useState<SocialCalendarLivePlatform>("meta");

  const [notes, setNotes] = useState<string>("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [openDropdown, setOpenDropdown] = useState(false);

  /* =====================================================
     INITIALIZE FORM
  ===================================================== */

  useEffect(() => {
    if (mode === "edit" && live) {
      setLiveDate(
        live.post_date?.slice(0, 10) || getTodayDate()
      );

      setPlatform(live.platform);
      setNotes(live.notes || "");
      setErrors({});

      return;
    }

    setLiveDate(defaultLiveDate || getTodayDate());
    setPlatform("meta");
    setNotes("");
    setErrors({});
  }, [mode, live, defaultLiveDate]);

  /* =====================================================
     VALIDATION
  ===================================================== */

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!liveDate) {
      newErrors.post_date = "Live date is required.";
    } else if (!isValidDate(liveDate)) {
      newErrors.post_date = "Please enter a valid date.";
    }

    if (!platform) {
      newErrors.platform = "Platform is required.";
    } else if (
      !PLATFORM_OPTIONS.some(
        (option) => option.value === platform
      )
    ) {
      newErrors.platform = "Please select a valid platform.";
    }

    if (notes.length > 5000) {
      newErrors.notes =
        "Notes cannot be longer than 5000 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!validateForm()) return;

    if (mode === "edit") {
      const payload: UpdateEmployeeSocialCalendarLivePayload = {
        post_date: liveDate,
        platform,
        notes: notes.trim() || null,
      };

      await onSubmit(payload);
      return;
    }

    const payload: CreateEmployeeSocialCalendarLivePayload = {
      post_date: liveDate,
      platform,
      notes: notes.trim() || undefined,
    };

    await onSubmit(payload);
  };

  /* =====================================================
     CLEAR ERROR
  ===================================================== */

  const clearError = (fieldName: string) => {
    if (!errors[fieldName]) return;

    setErrors((previous) => ({
      ...previous,
      [fieldName]: "",
    }));
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <form
      onSubmit={handleSubmit}
      className={`${poppins.className} w-full`}
    >
      {/* TOP ACCENT */}

      <div className="mb-4 h-[3px] w-full rounded-full bg-gradient-to-r from-[#2E3192] via-indigo-500 to-blue-400" />

      <div className="space-y-4">

        {/* LIVE DETAILS */}

        <FormSection
          title="Live Details"
          description="Set up your social media live activity."
          icon={<Radio size={16} />}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* LIVE DATE */}

            <DatePickerField
              label="Live Date"
              value={liveDate}
              disabled={isLoading}
              error={errors.post_date}
              onChange={(value) => {
                setLiveDate(value);
                clearError("post_date");
              }}
            />

            {/* PLATFORM */}

            <CustomSelect
              label="Platform"
              value={platform}
              selectedLabel={
                PLATFORM_OPTIONS.find(
                  (option) => option.value === platform
                )?.label || "Select platform"
              }
              placeholder="Select platform"
              disabled={isLoading}
              isOpen={openDropdown}
              error={errors.platform}
              options={PLATFORM_OPTIONS.map((option) => ({
                label: option.label,
                value: option.value,
              }))}
              onToggle={() =>
                setOpenDropdown((previous) => !previous)
              }
              onClose={() => setOpenDropdown(false)}
              onSelect={(value) => {
                setPlatform(value as SocialCalendarLivePlatform);
                setOpenDropdown(false);
                clearError("platform");
              }}
            />

          </div>
        </FormSection>

        {/* NOTES */}

        <FormSection
          title="Additional Notes"
          description="Add any important information about this live activity."
          icon={<FileText size={16} />}
        >
          <div className="min-w-0">

            <div className="mb-2 flex items-center justify-between gap-2">
              <FormLabel>Notes</FormLabel>

              <span
                className={`text-[10px] font-semibold tabular-nums ${
                  notes.length >= 4800
                    ? "text-amber-600"
                    : "text-slate-500"
                }`}
              >
                {notes.length}/5000
              </span>
            </div>

            <textarea
              id="notes"
              name="notes"
              rows={5}
              value={notes}
              maxLength={5000}
              onChange={(event) => {
                setNotes(event.target.value);
                clearError("notes");
              }}
              disabled={isLoading}
              placeholder="Add notes about this social media live..."
              className={`min-h-[120px] w-full resize-y rounded-xl border bg-slate-100/80 px-3.5 py-3 text-[11px] font-medium leading-relaxed text-slate-800 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-500 hover:border-indigo-300 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 sm:text-xs ${
                errors.notes
                  ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                  : "border-slate-300/80"
              }`}
            />

            {errors.notes && (
              <p className="mt-1.5 text-[10px] font-medium text-red-600">
                {errors.notes}
              </p>
            )}

          </div>
        </FormSection>

        {/* INFORMATION */}

        <div className="flex items-start gap-3 rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-100/80 to-blue-100/70 px-3.5 py-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-200 bg-white text-[#2E3192] shadow-sm">
            <Info size={17} />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#252875]">
              Social Calendar Live
            </p>

            <p className="mt-1 text-[10px] leading-relaxed text-slate-700">
              {mode === "edit"
                ? "Update your social media live details and save the changes."
                : "Your new live activity will be saved with planned status."}
            </p>
          </div>

        </div>

      </div>

      {/* FOOTER */}

      <div className="sticky bottom-0 z-10 mt-5 border-t border-slate-200 bg-white/95 py-3.5 backdrop-blur-sm">

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">

          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-5 text-[11px] font-semibold text-slate-700 transition-all duration-200 hover:border-slate-400 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <X size={14} />
            Cancel
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-5 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.3)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? (
              <>
                <LoaderCircle size={15} className="animate-spin" />
                {mode === "edit" ? "Updating..." : "Saving..."}
              </>
            ) : (
              mode === "edit" ? "Update Live" : "Add Live"
            )}
          </button>

        </div>
      </div>
    </form>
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

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-100 to-blue-100 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-[11px] font-bold tracking-tight text-slate-900 sm:text-xs">
            {title}
          </h3>

          <p className="mt-0.5 text-[9px] font-medium text-slate-600 sm:text-[10px]">
            {description}
          </p>
        </div>

      </div>

      <div className="space-y-4 rounded-2xl border border-slate-300/80 bg-slate-100/70 p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.035)] sm:p-4">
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
}: {
  children: ReactNode;
}) {
  return (
    <label className="block text-[10px] font-bold text-slate-800 sm:text-[11px]">
      {children}
    </label>
  );
}

/* =========================================================
   CUSTOM SELECT
========================================================= */

interface CustomSelectProps {
  label: string;
  value: string;
  selectedLabel: string;
  placeholder: string;
  disabled?: boolean;
  isOpen: boolean;
  error?: string;
  options: {
    label: string;
    value: string;
  }[];
  onToggle: () => void;
  onClose: () => void;
  onSelect: (value: string) => void;
}

function CustomSelect({
  label,
  value,
  selectedLabel,
  placeholder,
  disabled = false,
  isOpen,
  error,
  options,
  onToggle,
  onClose,
  onSelect,
}: CustomSelectProps) {
  return (
    <div className="relative min-w-0">

      <FormLabel>{label}</FormLabel>

      <div className="relative mt-1.5">

        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-200/70 px-3.5 text-left text-[11px] font-semibold outline-none transition-all duration-200 sm:text-xs disabled:cursor-not-allowed disabled:opacity-50 ${
            error
              ? "border-red-400"
              : isOpen
                ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                : "border-slate-300 hover:border-indigo-400"
          }`}
        >
          <span
            className={`min-w-0 flex-1 truncate ${
              value ? "text-slate-800" : "text-slate-500"
            }`}
          >
            {selectedLabel || placeholder}
          </span>

          <ChevronDown
            size={17}
            strokeWidth={1.9}
            className={`shrink-0 text-slate-600 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Close dropdown"
              onClick={onClose}
              className="fixed inset-0 z-30 cursor-default"
            />

            <div
              role="listbox"
              aria-label={`${label} options`}
              className="absolute left-0 top-[calc(100%+9px)] z-[110] max-h-[220px] w-full min-w-[180px] overflow-y-auto rounded-[16px] border border-slate-300 bg-white p-2 shadow-[0_18px_45px_rgba(15,23,42,0.2)]"
            >
              {options.map((option) => {
                const isSelected = option.value === value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => onSelect(option.value)}
                    className={`flex min-h-[43px] w-full items-center gap-3 rounded-xl px-3 text-left text-[11px] font-semibold transition-all sm:text-xs ${
                      isSelected
                        ? "bg-indigo-100 text-[#252875]"
                        : "text-slate-700 hover:bg-slate-100 hover:text-[#2E3192]"
                    }`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                      {isSelected && (
                        <Check
                          size={16}
                          strokeWidth={2.8}
                          className="text-[#2E3192]"
                        />
                      )}
                    </span>

                    <span className="min-w-0 flex-1 truncate">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

      </div>

      {error && (
        <p className="mt-1.5 text-[10px] font-medium text-red-600">
          {error}
        </p>
      )}

    </div>
  );
}

/* =========================================================
   CUSTOM DATE PICKER
========================================================= */

interface DatePickerFieldProps {
  label: string;
  value: string;
  disabled?: boolean;
  error?: string;
  onChange: (value: string) => void;
}

function DatePickerField({
  label,
  value,
  disabled = false,
  error,
  onChange,
}: DatePickerFieldProps) {
  const today = new Date();
  const selectedDate = value ? parseLocalDate(value) : null;

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(() =>
    selectedDate
      ? new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        )
      : new Date(today.getFullYear(), today.getMonth(), 1)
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

  const monthLabel = visibleMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: totalDays }, (_, index) => index + 1),
  ];

  const changeMonth = (direction: number) => {
    setVisibleMonth(new Date(year, month + direction, 1));
  };

  const selectDate = (day: number) => {
    onChange(formatDate(new Date(year, month, day)));
    setIsOpen(false);
  };

  const isToday = (day: number) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day;

  const isSelected = (day: number) =>
    selectedDate?.getFullYear() === year &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getDate() === day;

  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select live date";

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
          className={`group flex h-11 w-full items-center gap-3 rounded-xl border bg-slate-200/70 px-3.5 text-left text-[11px] font-semibold outline-none transition-all duration-200 sm:text-xs disabled:cursor-not-allowed disabled:opacity-50 ${
            error
              ? "border-red-400"
              : isOpen
                ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                : "border-slate-300 hover:border-indigo-400"
          }`}
        >
          <CalendarDays
            size={16}
            className={`shrink-0 ${
              isOpen
                ? "text-[#2E3192]"
                : "text-slate-600"
            }`}
          />

          <span
            className={`min-w-0 flex-1 truncate ${
              selectedDate ? "text-slate-800" : "text-slate-500"
            }`}
          >
            {displayValue}
          </span>

          <ChevronDown
            size={17}
            className={`shrink-0 text-slate-600 transition-transform duration-200 ${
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
              aria-label="Choose live date"
              className="absolute left-0 top-[calc(100%+9px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[18px] border border-slate-300 bg-white p-4 shadow-[0_20px_55px_rgba(15,23,42,0.22)] animate-in fade-in slide-in-from-top-2 duration-200"
            >

              {/* CALENDAR HEADER */}

              <div className="mb-4 flex items-center justify-between gap-2">

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                    {monthLabel}
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold text-slate-500">
                    Select a live date
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">

                  <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-100 hover:text-[#2E3192]"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-100 hover:text-[#2E3192]"
                  >
                    <ChevronRight size={17} />
                  </button>

                </div>
              </div>

              {/* WEEK DAYS */}

              <div className="mb-2 grid grid-cols-7 gap-1">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                  (day) => (
                    <div
                      key={day}
                      className="flex h-8 items-center justify-center text-[10px] font-bold text-slate-500"
                    >
                      {day}
                    </div>
                  )
                )}
              </div>

              {/* DATE GRID */}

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

                  const selected = isSelected(day);
                  const currentDay = isToday(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => selectDate(day)}
                      aria-label={`${monthLabel} ${day}`}
                      aria-pressed={selected}
                      className={`relative flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold transition-all duration-150 ${
                        selected
                          ? "bg-[#2E3192] text-white shadow-[0_3px_8px_rgba(46,49,146,0.3)]"
                          : currentDay
                            ? "border border-indigo-300 bg-indigo-100 text-[#2E3192] hover:bg-indigo-200"
                            : "text-slate-800 hover:bg-indigo-100 hover:text-[#2E3192]"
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

              {/* CALENDAR FOOTER */}

              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">

                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setIsOpen(false);
                  }}
                  className="rounded-lg px-2 py-1.5 text-[10px] font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-red-600"
                >
                  Clear
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onChange(formatDate(today));
                    setVisibleMonth(
                      new Date(
                        today.getFullYear(),
                        today.getMonth(),
                        1
                      )
                    );
                    setIsOpen(false);
                  }}
                  className="rounded-lg bg-indigo-100 px-3 py-1.5 text-[10px] font-bold text-[#2E3192] transition-colors hover:bg-indigo-200"
                >
                  Today
                </button>

              </div>
            </div>
          </>
        )}

      </div>

      {error && (
        <p className="mt-1.5 text-[10px] font-medium text-red-600">
          {error}
        </p>
      )}

    </div>
  );
}
