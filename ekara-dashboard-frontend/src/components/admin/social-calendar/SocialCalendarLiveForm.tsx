"use client";

import {
  FormEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Loader2,
  UserRound,
  CalendarDays,
  Globe,
  FileText,
  Info,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  SocialCalendarLive,
  CreateSocialCalendarLivePayload,
  SocialCalendarLivePlatform,
} from "@/src/types/admin/socialCalendarLive.types";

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

interface SocialCalendarEmployeeOption {
  id: number;
  uuid?: string;
  first_name: string;
  last_name: string;
  email?: string;
}

interface SocialCalendarLiveFormProps {
  mode?: "create" | "edit";
  live?: SocialCalendarLive | null;
  employees?: SocialCalendarEmployeeOption[];
  isLoading?: boolean;
  defaultLiveDate?: string;

  onSubmit: (
    payload: CreateSocialCalendarLivePayload
  ) => void | Promise<void>;

  onCancel: () => void;
}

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

interface CustomDatePickerFieldProps {
  label: string;
  name: string;
  value: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onChange: (value: string) => void;
}

/* =========================================================
   OPTIONS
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

const getEmployeeName = (
  employee: SocialCalendarEmployeeOption
): string => {
  return `${employee.first_name || ""} ${employee.last_name || ""}`.trim();
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarLiveForm({
  mode = "create",
  live = null,
  employees = [],
  isLoading = false,
  defaultLiveDate,
  onSubmit,
  onCancel,
}: SocialCalendarLiveFormProps) {
  const [employeeId, setEmployeeId] = useState<string>("");

  const [liveDate, setLiveDate] = useState<string>(getTodayDate());

  const [platform, setPlatform] =
    useState<SocialCalendarLivePlatform>("meta");

  const [notes, setNotes] = useState<string>("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  /* =====================================================
     INITIALIZE FORM
  ===================================================== */

  useEffect(() => {
    if (mode === "edit" && live) {
      setEmployeeId(String(live.employee_id));

      setLiveDate(
        live.post_date?.slice(0, 10) || getTodayDate()
      );

      setPlatform(live.platform);

      setNotes(live.notes || "");

      setErrors({});

      return;
    }

    setEmployeeId("");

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

    if (!employeeId) {
      newErrors.employee_id = "Employee is required.";
    } else if (
      !employees.some(
        (employee) => employee.id === Number(employeeId)
      )
    ) {
      newErrors.employee_id = "Please select a valid employee.";
    }

    if (!liveDate) {
      newErrors.post_date = "Live date is required.";
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(liveDate)) {
      newErrors.post_date =
        "Live date must be in YYYY-MM-DD format.";
    } else {
      const [year, month, day] = liveDate.split("-").map(Number);

      const selectedDate = new Date(year, month - 1, day);

      if (
        selectedDate.getFullYear() !== year ||
        selectedDate.getMonth() !== month - 1 ||
        selectedDate.getDate() !== day
      ) {
        newErrors.post_date = "Please enter a valid date.";
      }
    }

    if (!platform) {
      newErrors.platform = "Platform is required.";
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

    if (!validateForm()) {
      return;
    }

    const payload: CreateSocialCalendarLivePayload = {
      employee_id: Number(employeeId),
      post_date: liveDate,
      platform,
      notes: notes.trim() || undefined,
    };

    await onSubmit(payload);
  };

  /* =====================================================
     ERROR CLEAR
  ===================================================== */

  const clearError = (fieldName: string) => {
    if (!errors[fieldName]) {
      return;
    }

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
      className={`${poppins.className} w-full min-w-0`}
    >
      <div className="space-y-5">

        {/* LIVE INFORMATION */}

        <FormSection
          title="Live Information"
          description="Assign an employee, select the live date and platform."
          icon={<FileText size={16} />}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            {/* EMPLOYEE */}

            <CustomSelectField
              label="Employee"
              name="employee_id"
              value={employeeId}
              icon={<UserRound size={16} />}
              placeholder="Select employee"
              options={employees.map((employee) => ({
                value: String(employee.id),
                label: getEmployeeName(employee),
              }))}
              onChange={(value) => {
                setEmployeeId(value);
                clearError("employee_id");
              }}
              disabled={isLoading}
              error={errors.employee_id}
              required
            />

            {/* LIVE DATE */}

            <CustomDatePickerField
              label="Live date"
              name="post_date"
              value={liveDate}
              onChange={(value) => {
                setLiveDate(value);
                clearError("post_date");
              }}
              disabled={isLoading}
              error={errors.post_date}
              required
            />

          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            {/* PLATFORM */}

            <CustomSelectField
              label="Platform"
              name="platform"
              value={platform}
              icon={<Globe size={16} />}
              options={PLATFORM_OPTIONS}
              onChange={(value) => {
                setPlatform(
                  value as SocialCalendarLivePlatform
                );

                clearError("platform");
              }}
              disabled={isLoading}
              error={errors.platform}
              required
            />

          </div>
        </FormSection>

        {/* NOTES */}

        <FormSection
          title="Live Notes"
          description="Add additional instructions or information about this live activity."
          icon={<FileText size={16} />}
        >
          <div className="min-w-0">

            <div className="mb-1.5 flex items-center justify-between gap-2">
              <FormLabel>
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
              onChange={(event) => {
                setNotes(event.target.value);
                clearError("notes");
              }}
              disabled={isLoading}
              placeholder="Add notes about this social media live..."
              className={`min-h-[110px] w-full resize-none rounded-xl border bg-slate-50/50 px-3 py-3 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                errors.notes
                  ? "border-red-300 focus:border-red-500 focus:ring-red-100"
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

        {/* INFORMATION */}

        <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm">
            <Info size={17} />
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
              Social calendar live
            </p>

            <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
              {mode === "edit"
                ? "Update the selected social media live details and save your changes."
                : "Assign a social media live activity to an employee. New live activities are automatically saved with planned status."}
            </p>
          </div>

        </div>

      </div>

      {/* FOOTER */}

      <div className="sticky bottom-0 z-10 mt-5 border-t border-slate-100 bg-white px-0 py-3.5">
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
                {mode === "edit" ? "Updating..." : "Saving..."}
              </>
            ) : (
              <>
                <CheckCircle2 size={15} />
                {mode === "edit" ? "Update Live" : "Add Live"}
              </>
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
}: {
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-[10px] font-semibold text-slate-600 sm:text-[11px]">
      {children}

      {required && (
        <span className="ml-0.5 text-red-500">*</span>
      )}
    </label>
  );
}

/* =========================================================
   CUSTOM DROPDOWN
========================================================= */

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
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div className="min-w-0">

      <FormLabel required={required}>
        {label}
      </FormLabel>

      <div ref={dropdownRef} className="relative mt-1.5">

        <button
          type="button"
          id={name}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((previous) => !previous)}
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
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div className="absolute left-0 right-0 top-[calc(100%+7px)] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_35px_rgba(15,23,42,0.14)]">
            <div
              role="listbox"
              aria-label={label}
              className="max-h-52 space-y-1 overflow-y-auto"
            >
              {options.length > 0 ? (
                options.map((option) => {
                  const isSelected = value === option.value;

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
                      <span>{option.label}</span>

                      {isSelected && (
                        <Check
                          size={14}
                          className="shrink-0 text-[#2E3192]"
                        />
                      )}
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-3 text-center text-[10px] text-slate-400">
                  No options available
                </p>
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

function CustomDatePickerField({
  label,
  name,
  value,
  disabled = false,
  required = false,
  error,
  onChange,
}: CustomDatePickerFieldProps) {
  const parseDate = (
    dateString: string | Date | null | undefined
  ): Date => {
    if (!dateString) return new Date();

    if (dateString instanceof Date) {
      return Number.isNaN(dateString.getTime())
        ? new Date()
        : new Date(
            dateString.getFullYear(),
            dateString.getMonth(),
            dateString.getDate()
          );
    }

    const normalizedDate = String(dateString).slice(0, 10);

    const [year, month, day] = normalizedDate
      .split("-")
      .map(Number);

    if (!year || !month || !day) return new Date();

    const parsedDate = new Date(year, month - 1, day);

    return Number.isNaN(parsedDate.getTime())
      ? new Date()
      : parsedDate;
  };

  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const selectedDate = value ? parseDate(value) : new Date();

    return new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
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

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  const selectedDate = value ? parseDate(value) : null;

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;

  const gridStart = new Date(year, month, 1 - startOffset);

  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    return new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index
    );
  });

  const today = formatDate(new Date());

  const displayDate = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select live date";

  const changeMonth = (amount: number) => {
    setVisibleMonth(new Date(year, month + amount, 1));
  };

  const selectDate = (date: Date) => {
    onChange(formatDate(date));
    setIsOpen(false);
  };

  return (
    <div className="min-w-0">

      <FormLabel required={required}>
        {label}
      </FormLabel>

      <div ref={calendarRef} className="relative mt-1.5">

        <button
          type="button"
          id={name}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => {
            if (!isOpen) {
              const selected = value ? parseDate(value) : new Date();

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
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            role="dialog"
            aria-label="Choose live date"
            className="absolute left-0 top-[calc(100%+7px)] z-[60] w-full min-w-[280px] max-w-[340px] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_15px_40px_rgba(15,23,42,0.16)] sm:p-4"
          >

            {/* CALENDAR HEADER */}

            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                  Select date
                </p>

                <p className="mt-1 text-sm font-bold text-slate-800">
                  {visibleMonth.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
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
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                (day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-[9px] font-semibold text-slate-400"
                  >
                    {day}
                  </div>
                )
              )}
            </div>

            {/* CALENDAR DAYS */}

            <div className="grid grid-cols-7 gap-y-1">
              {calendarDays.map((date) => {
                const dateString = formatDate(date);
                const isCurrentMonth = date.getMonth() === month;
                const isSelected = value === dateString;
                const isToday = today === dateString;

                return (
                  <button
                    key={dateString}
                    type="button"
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