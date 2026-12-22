
"use client";

import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useState,
} from "react";

import { Loader2 } from "lucide-react";

import type {
  EmployeeSocialCalendarLive,
  SocialCalendarLivePlatform,
  CreateEmployeeSocialCalendarLivePayload,
  UpdateEmployeeSocialCalendarLivePayload,
} from "@/src/types/employee/socialCalendarLive.types";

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
  /* ========================= FORM STATES ========================= */

  const [liveDate, setLiveDate] = useState<string>(getTodayDate());

  const [platform, setPlatform] =
    useState<SocialCalendarLivePlatform>("meta");

  const [notes, setNotes] = useState<string>("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  /* ========================= INITIALIZE FORM ========================= */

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

  /* ========================= VALIDATION ========================= */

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

  /* ========================= SUBMIT ========================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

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

  /* ========================= CLEAR ERROR ========================= */

  const clearError = (fieldName: string) => {
    if (!errors[fieldName]) {
      return;
    }

    setErrors((previous) => ({
      ...previous,
      [fieldName]: "",
    }));
  };

  /* ========================= RENDER ========================= */

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full"
    >
      {/* ========================= FORM CONTENT ========================= */}

      <div className="space-y-3.5">

        {/* ========================= LIVE DATE ========================= */}

        <FormField
          label="Live date"
          name="post_date"
          type="date"
          value={liveDate}
          onChange={(event) => {
            setLiveDate(event.target.value);
            clearError("post_date");
          }}
          disabled={isLoading}
          error={errors.post_date}
          required
        />

        {/* ========================= PLATFORM ========================= */}

        <SelectField
          label="Platform"
          name="platform"
          value={platform}
          onChange={(event) => {
            setPlatform(
              event.target.value as SocialCalendarLivePlatform
            );

            clearError("platform");
          }}
          disabled={isLoading}
          error={errors.platform}
          required
        >
          <option value="">
            Select platform
          </option>

          {PLATFORM_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </SelectField>

        {/* ========================= NOTES ========================= */}

        <div className="min-w-0">

          <div className="flex items-center justify-between">

            <FormLabel>
              Notes
            </FormLabel>

            <span className="text-[8px] text-slate-400">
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
            className={`mt-1.5 min-h-[90px] w-full resize-none rounded-lg border bg-white px-2.5 py-2 text-[10px] text-slate-700 outline-none transition-all placeholder:text-slate-400 ${
              errors.notes
                ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                : "border-slate-200 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
          />

          {errors.notes && (
            <p className="mt-1 text-[9px] text-red-500">
              {errors.notes}
            </p>
          )}

        </div>

        {/* ========================= INFO ========================= */}

        <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">

          <p className="text-[9px] font-medium text-slate-500">
            Social calendar live
          </p>

          <p className="mt-1 text-[8px] leading-relaxed text-slate-400">
            {mode === "edit"
              ? "Update your social media live details and save the changes."
              : "Add your social media live activity. Your entry will be saved with planned status."}
          </p>

        </div>

      </div>

      {/* ========================= FOOTER ========================= */}

      <div className="sticky bottom-0 mt-3.5 border-t border-slate-100 bg-white px-0 py-3">

        <div className="flex items-center justify-end gap-2">

          {/* CANCEL */}

          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          {/* SUBMIT */}

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#2E3192] px-3.5 text-[10px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#27297f] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading && (
              <Loader2
                size={13}
                strokeWidth={2}
                className="animate-spin"
              />
            )}

            {isLoading
              ? mode === "edit"
                ? "Updating..."
                : "Saving..."
              : mode === "edit"
                ? "Update Live"
                : "Add Live"}
          </button>

        </div>

      </div>

    </form>
  );
};

/* =========================================================
   FORM FIELD
========================================================= */

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  type?: string;
  min?: string;
  step?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onChange: (
    event: ChangeEvent<HTMLInputElement>
  ) => void;
}

function FormField({
  label,
  name,
  value,
  placeholder,
  type = "text",
  min,
  step,
  disabled = false,
  required = false,
  error,
  onChange,
}: FormFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel required={required}>
        {label}
      </FormLabel>

      <input
        id={name}
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        min={min}
        step={step}
        disabled={disabled}
        onChange={onChange}
        className={`mt-1.5 h-9 w-full rounded-lg border bg-white px-2.5 text-[10px] text-slate-700 outline-none transition-all placeholder:text-slate-400 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
            : "border-slate-200 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
        } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
      />

      {error && (
        <p className="mt-1 text-[9px] text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}

/* =========================================================
   SELECT FIELD
========================================================= */

interface SelectFieldProps {
  label: string;
  name: string;
  value: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  children: ReactNode;
  onChange: (
    event: ChangeEvent<HTMLSelectElement>
  ) => void;
}

function SelectField({
  label,
  name,
  value,
  disabled = false,
  required = false,
  error,
  children,
  onChange,
}: SelectFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel required={required}>
        {label}
      </FormLabel>

      <select
        id={name}
        name={name}
        value={value}
        disabled={disabled}
        onChange={onChange}
        className={`mt-1.5 h-9 w-full rounded-lg border bg-white px-2.5 text-[10px] text-slate-700 outline-none transition-all ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
            : "border-slate-200 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
        } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
      >
        {children}
      </select>

      {error && (
        <p className="mt-1 text-[9px] text-red-500">
          {error}
        </p>
      )}

    </div>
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
    <label className="block text-[9px] font-medium text-slate-500">

      {children}

      {required && (
        <span className="ml-0.5 text-red-500">
          *
        </span>
      )}

    </label>
  );
}
