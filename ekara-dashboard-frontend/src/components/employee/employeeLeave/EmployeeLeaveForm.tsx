"use client";

import {
  useRef,
  useState,
  useEffect,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  X,
  Upload,
  Image as ImageIcon,
  CalendarDays,
  Clock,
  Send,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  Info,
  UserRound,
  Sun,
  Timer,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  CreateEmployeeLeavePayload,
  EmployeeLeaveType,
  EmployeeLeaveDurationType,
  EmployeeLeaveHalfDaySession,
} from "@/src/types/employee/employeeLeave.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveFormProps {
  onSubmit: (
    payload: CreateEmployeeLeavePayload
  ) => Promise<void> | void;

  isSubmitting?: boolean;

  onCancel?: () => void;
}

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   CONSTANTS
========================================================= */

const leaveTypeOptions: {
  label: string;
  value: EmployeeLeaveType;
}[] = [
  { label: "Casual Leave", value: "CASUAL" },
  { label: "Sick Leave", value: "SICK" },
  { label: "Earned Leave", value: "EARNED" },
  { label: "Unpaid Leave", value: "UNPAID" },
  { label: "Emergency Leave", value: "EMERGENCY" },
  { label: "Other", value: "OTHER" },
];

const durationOptions: {
  label: string;
  value: EmployeeLeaveDurationType;
  description: string;
}[] = [
  {
    label: "Full Day",
    value: "FULL_DAY",
    description: "Complete day(s)",
  },
  {
    label: "Half Day",
    value: "HALF_DAY",
    description: "Half a day",
  },
  {
    label: "Hourly",
    value: "HOURLY",
    description: "1 or 2 hours",
  },
];

const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024;

const ALLOWED_ATTACHMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveForm({
  onSubmit,
  isSubmitting = false,
  onCancel,
}: EmployeeLeaveFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* =======================================================
     FORM STATE
  ======================================================= */

  const [leaveType, setLeaveType] =
    useState<EmployeeLeaveType>("CASUAL");

  const [durationType, setDurationType] =
    useState<EmployeeLeaveDurationType>("FULL_DAY");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [halfDaySession, setHalfDaySession] =
    useState<EmployeeLeaveHalfDaySession>("FIRST_HALF");

  const [startTime, setStartTime] = useState("09:00");

  const [hours, setHours] = useState<1 | 2>(1);

  const [reason, setReason] = useState("");

  const [attachment, setAttachment] = useState<File | null>(null);

  const [attachmentPreview, setAttachmentPreview] =
    useState<string | null>(null);

  const [validationError, setValidationError] =
    useState<string | null>(null);

    const [openLeaveTypeDropdown, setOpenLeaveTypeDropdown] =
  useState(false);

const [openDurationDropdown, setOpenDurationDropdown] =
  useState(false);
  
  const [openHoursDropdown, setOpenHoursDropdown] = useState(false);
  /* =======================================================
     DATE HELPERS
  ======================================================= */

  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  /* =======================================================
     ATTACHMENT HANDLER
  ======================================================= */

  const handleAttachmentChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setValidationError(null);

    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
      setValidationError(
        "Only JPG, PNG and WEBP images are allowed."
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_ATTACHMENT_SIZE) {
      setValidationError(
        "Supporting image must not exceed 5 MB."
      );

      event.target.value = "";
      return;
    }

    setAttachment(file);

    if (attachmentPreview) {
      URL.revokeObjectURL(attachmentPreview);
    }

    setAttachmentPreview(
      URL.createObjectURL(file)
    );
  };

  /* =======================================================
     REMOVE ATTACHMENT
  ======================================================= */

  const removeAttachment = () => {
    setAttachment(null);

    if (attachmentPreview) {
      URL.revokeObjectURL(attachmentPreview);
    }

    setAttachmentPreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /* =======================================================
     DURATION CHANGE
  ======================================================= */

  const handleDurationChange = (
    value: EmployeeLeaveDurationType
  ) => {
    setDurationType(value);

    if (value !== "FULL_DAY") {
      setEndDate("");
    }

    setValidationError(null);
  };

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError(null);

    if (!startDate) {
      setValidationError("Please select a start date.");
      return;
    }

    if (startDate < todayString) {
      setValidationError("Past dates cannot be selected.");
      return;
    }

    if (durationType === "FULL_DAY") {
      if (!endDate) {
        setValidationError("Please select an end date.");
        return;
      }

      if (endDate < startDate) {
        setValidationError(
          "End date cannot be before start date."
        );
        return;
      }
    }

    if (durationType === "HOURLY" && !startTime) {
      setValidationError("Please select a start time.");
      return;
    }

    if (!reason.trim()) {
      setValidationError("Please enter the leave reason.");
      return;
    }

    if (reason.trim().length < 5) {
      setValidationError(
        "Leave reason must be at least 5 characters."
      );
      return;
    }

    const payload: CreateEmployeeLeavePayload = {
      leave_type: leaveType,
      duration_type: durationType,
      start_date: startDate,
      end_date:
        durationType === "FULL_DAY"
          ? endDate
          : startDate,
      reason: reason.trim(),

      ...(durationType === "HALF_DAY" && {
        half_day_session: halfDaySession,
      }),

      ...(durationType === "HOURLY" && {
        start_time: startTime,
        hours,
      }),

      attachment,
    };

    try {
      await onSubmit(payload);
    } catch (submitError) {
      setValidationError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to submit leave request. Please try again."
      );
    }
  };


return (
  <div
    className={`${poppins.className} fixed inset-0 z-[100] box-border flex w-screen max-w-[100vw] items-center justify-center overflow-x-hidden overflow-y-auto bg-slate-950/50 px-3 py-3 backdrop-blur-[3px] sm:px-5 sm:py-5`}
  >
    <div className="relative box-border flex max-h-[calc(100dvh-24px)] w-full min-w-0 max-w-[700px] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.25)] sm:max-h-[calc(100dvh-40px)]">

      {/* TOP ACCENT */}
      <div className="absolute left-0 right-0 top-0 z-10 h-[3px] bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

      {/* HEADER */}
      <div className="shrink-0 border-b border-slate-100 bg-white px-4 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] sm:h-12 sm:w-12">
            <FilePlus2 size={21} strokeWidth={1.8} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
              Apply for Leave
            </h2>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
              Submit your leave request with the required details.
            </p>
          </div>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              aria-label="Close form"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-all duration-200 hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={17} />
            </button>
          )}
        </div>
      </div>

      {/* ERROR */}
      {validationError && (
        <div className="mx-4 mt-3 flex shrink-0 items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[10px] font-medium leading-relaxed text-red-600 sm:mx-6 sm:text-xs">
          <Info size={15} className="mt-0.5 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5
          [&::-webkit-scrollbar]:w-[5px]
          [&::-webkit-scrollbar-track]:bg-slate-50
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-indigo-200
          hover:[&::-webkit-scrollbar-thumb]:bg-[#2E3192]
          [scrollbar-color:#c7d2fe_#f8fafc]
          [scrollbar-width:thin]"
        >
          <div className="space-y-5">

            {/* LEAVE DETAILS */}
            <FormSection
              title="Leave Details"
              description="Choose your leave category and duration."
              icon={<FilePlus2 size={15} />}
              >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <FormField label="Leave type">
                  <CustomSelect
                    label="Leave type"
                    value={leaveType}
                    selectedLabel={
                      leaveTypeOptions.find(
                        (option) => option.value === leaveType
                      )?.label || "Select leave type"
                    }
                    placeholder="Select leave type"
                    disabled={isSubmitting}
                    isOpen={openLeaveTypeDropdown}
                    options={leaveTypeOptions.map((option) => ({
                      label: option.label,
                      value: option.value,
                    }))}
                    onToggle={() => {
                      setOpenDurationDropdown(false);
                      setOpenLeaveTypeDropdown((previous) => !previous);
                    }}
                    onClose={() => setOpenLeaveTypeDropdown(false)}
                    onSelect={(value) => {
                      setLeaveType(value as EmployeeLeaveType);
                      setOpenLeaveTypeDropdown(false);
                    }}
                  />
                </FormField>

                <FormField label="Leave duration">
                  <CustomSelect
                    label="Leave duration"
                    value={durationType}
                    selectedLabel={
                      durationOptions.find(
                        (option) => option.value === durationType
                      )?.label || "Select duration"
                    }
                    placeholder="Select duration"
                    disabled={isSubmitting}
                    isOpen={openDurationDropdown}
                    options={durationOptions.map((option) => ({
                      label: option.label,
                      value: option.value,
                    }))}
                    onToggle={() => {
                      setOpenLeaveTypeDropdown(false);
                      setOpenDurationDropdown((previous) => !previous);
                    }}
                    onClose={() => setOpenDurationDropdown(false)}
                    onSelect={(value) => {
                      handleDurationChange(value as EmployeeLeaveDurationType);
                      setOpenDurationDropdown(false);
                    }}
                  />
                </FormField>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  <Clock size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                    {durationOptions.find(
                      (option) => option.value === durationType
                    )?.label}
                  </p>
                  <p className="mt-0.5 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
                    {durationOptions.find(
                      (option) => option.value === durationType
                    )?.description}
                  </p>
                </div>
              </div>
            </FormSection>

            {/* DATE DETAILS */}
            <FormSection
              title="Leave Schedule"
              description="Select the date or period for your leave."
              icon={<CalendarDays size={15} />}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DatePickerField
                  label={
                    durationType === "FULL_DAY"
                      ? "Start date"
                      : "Leave date"
                  }
                  value={startDate}
                  minDate={todayString}
                  disabled={isSubmitting}
                  placeholder="Select start date"
                  onChange={(value) => {
                    setStartDate(value);

                    if (endDate && value > endDate) {
                      setEndDate("");
                    }

                    setValidationError(null);
                  }}
                />

                {durationType === "FULL_DAY" && (
                  <DatePickerField
                    label="End date"
                    value={endDate}
                    minDate={startDate || todayString}
                    disabled={isSubmitting || !startDate}
                    placeholder="Select end date"
                    onChange={(value) => {
                      setEndDate(value);
                      setValidationError(null);
                    }}
                  />
                )}
              </div>

              {durationType === "HALF_DAY" && (
                <div>
                  <FormLabel>Half day session</FormLabel>

                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {[
                      { label: "First Half", value: "FIRST_HALF" },
                      { label: "Second Half", value: "SECOND_HALF" },
                    ].map((option) => {
                      const selected =
                        halfDaySession === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          disabled={isSubmitting}
                          onClick={() =>
                            setHalfDaySession(
                              option.value as EmployeeLeaveHalfDaySession
                            )
                          }
                          className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-[11px] font-semibold transition-all duration-200 disabled:opacity-50 ${
                            selected
                              ? "border-indigo-200 bg-indigo-50 text-[#2E3192] shadow-sm"
                              : "border-slate-200 bg-slate-50/50 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/50"
                          }`}
                        >
                          {selected && <Check size={14} />}
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {durationType === "HOURLY" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <TimePickerField
                      label="Start time"
                      value={startTime}
                      disabled={isSubmitting}
                      placeholder="Select start time"
                      onChange={setStartTime}
                    />

                  <FormField label="Number of hours">
                    <CustomSelect
                      label="Number of hours"
                      value={String(hours)}
                      selectedLabel={hours === 1 ? "1 Hour" : "2 Hours"}
                      placeholder="Select hours"
                      disabled={isSubmitting}
                      isOpen={openHoursDropdown}
                      options={[
                        { label: "1 Hour", value: "1" },
                        { label: "2 Hours", value: "2" },
                      ]}
                      onToggle={() => {
                        setOpenLeaveTypeDropdown(false);
                        setOpenDurationDropdown(false);
                        setOpenHoursDropdown((previous) => !previous);
                      }}
                      onClose={() => setOpenHoursDropdown(false)}
                      onSelect={(value) => {
                        setHours(Number(value) as 1 | 2);
                        setOpenHoursDropdown(false);
                      }}
                    />
                  </FormField>
                </div>
              )}
            </FormSection>

            {/* REASON */}
            <FormSection
              title="Reason for Leave"
              description="Tell us why you need to take leave."
              icon={<Info size={15} />}
            >
              <div>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Please explain the reason for your leave..."
                  disabled={isSubmitting}
                  required
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-[11px] font-medium leading-5 text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:opacity-50 sm:text-xs"
                />

                <div className="mt-1.5 flex justify-end">
                  <span className="text-[9px] font-medium text-slate-400">
                    {reason.length}/1000 characters
                  </span>
                </div>
              </div>
            </FormSection>

            {/* ATTACHMENT */}
            <FormSection
              title="Supporting Document"
              description="Attach an image if it supports your leave request."
              icon={<ImageIcon size={15} />}
            >
              <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/30 p-3 sm:flex-row sm:items-center">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-400 shadow-sm">
                  {attachmentPreview ? (
                    <img
                      src={attachmentPreview}
                      alt="Attachment preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon size={22} strokeWidth={1.5} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-slate-700">
                    {attachment?.name || "Upload supporting image"}
                  </p>
                  <p className="mt-1 text-[9px] leading-relaxed text-slate-400">
                    JPG, PNG or WebP · Maximum file size 5 MB
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-indigo-100 bg-white px-3 text-[10px] font-semibold text-[#2E3192] shadow-sm transition-all hover:border-indigo-300 hover:bg-indigo-50">
                    <Upload size={14} />
                    Choose file

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAttachmentChange}
                      disabled={isSubmitting}
                      className="hidden"
                    />
                  </label>

                  {attachment && (
                    <button
                      type="button"
                      onClick={removeAttachment}
                      disabled={isSubmitting}
                      aria-label="Remove attachment"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 bg-white text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              </div>
            </FormSection>

          </div>
        </div>

        {/* FOOTER */}
        <div className="z-10 shrink-0 border-t border-slate-100 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isSubmitting}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={14} />
                  Submit Leave Request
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

function FormField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <FormLabel>{label}</FormLabel>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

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


interface DatePickerFieldProps {
  label: string;
  value: string;
  minDate?: string;
  disabled?: boolean;
  placeholder: string;
  onChange: (value: string) => void;
}

function DatePickerField({
  label,
  value,
  minDate,
  disabled = false,
  placeholder,
  onChange,
}: DatePickerFieldProps) {
  const today = new Date();

  const todayString = formatLocalDate(today);
  const selectedDate = value ? parseLocalDate(value) : null;
  const minimumDate = minDate ? parseLocalDate(minDate) : null;

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const initialDate = selectedDate || today;

    return new Date(
      initialDate.getFullYear(),
      initialDate.getMonth(),
      1
    );
  });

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
    const date = new Date(year, month, day);
    onChange(formatLocalDate(date));
    setIsOpen(false);
  };

  const isDisabledDate = (day: number) => {
    const date = new Date(year, month, day);
    const dateValue = formatLocalDate(date);

    return dateValue < (minimumDate ? formatLocalDate(minimumDate) : todayString);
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
    : placeholder;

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
          className={`group flex h-11 w-full items-center gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-[11px] font-medium outline-none transition-all duration-200 sm:text-xs ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : "border-slate-200 hover:border-indigo-200"
          } disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-400`}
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
              aria-label={`Choose ${label.toLowerCase()}`}
              className="absolute left-0 top-[calc(100%+10px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[20px] border border-slate-200/90 bg-white p-4 shadow-[0_20px_55px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
            >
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
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              <div className="mb-2 grid grid-cols-7 gap-1">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                  <div
                    key={day}
                    className="flex h-8 items-center justify-center text-[10px] font-bold text-slate-400"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} className="h-9" />;
                  }

                  const selected = isSelected(day);
                  const currentDay = isToday(day);
                  const dateDisabled = isDisabledDate(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={dateDisabled}
                      onClick={() => selectDate(day)}
                      aria-label={`${monthLabel} ${day}`}
                      aria-pressed={selected}
                      className={`relative flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent ${
                        selected
                          ? "bg-[#2E3192] text-white shadow-[0_3px_8px_rgba(46,49,146,0.25)]"
                          : currentDay
                            ? "border border-indigo-200 bg-indigo-50 text-[#2E3192] hover:bg-indigo-100"
                            : "text-slate-700 hover:bg-indigo-50 hover:text-[#2E3192]"
                      }`}
                    >
                      {day}

                      {currentDay && !selected && !dateDisabled && (
                        <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#2E3192]" />
                      )}
                    </button>
                  );
                })}
              </div>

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

                <button
                  type="button"
                  disabled={todayString < (minimumDate ? formatLocalDate(minimumDate) : todayString)}
                  onClick={() => {
                    onChange(todayString);
                    setVisibleMonth(
                      new Date(today.getFullYear(), today.getMonth(), 1)
                    );
                    setIsOpen(false);
                  }}
                  className="rounded-lg bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-[#2E3192] transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Today
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function formatLocalDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");

  return `${yyyy}-${mm}-${dd}`;
}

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

type TimePickerFieldProps = {
  label: string;
  value: string;
  disabled?: boolean;
  placeholder?: string;
  onChange: (value: string) => void;
};

function TimePickerField({
  label,
  value,
  disabled = false,
  placeholder = "Select time",
  onChange,
}: TimePickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getTimeParts = (time: string) => {
    const match = /^(\d{2}):(\d{2})$/.exec(time);

    if (!match) {
      return { hour: "09", minute: "00", period: "AM" };
    }

    const hours = Number(match[1]);

    return {
      hour: String(hours % 12 || 12).padStart(2, "0"),
      minute: match[2],
      period: hours >= 12 ? "PM" : "AM",
    };
  };

  const initialTime = getTimeParts(value);

  const [selectedHour, setSelectedHour] = useState(initialTime.hour);
  const [selectedMinute, setSelectedMinute] = useState(initialTime.minute);
  const [selectedPeriod, setSelectedPeriod] = useState(initialTime.period);

  useEffect(() => {
    const time = getTimeParts(value);

    setSelectedHour(time.hour);
    setSelectedMinute(time.minute);
    setSelectedPeriod(time.period);
  }, [value]);

  const hours = Array.from({ length: 12 }, (_, index) =>
    String(index + 1).padStart(2, "0")
  );

  const minutes = Array.from({ length: 60 }, (_, index) =>
    String(index).padStart(2, "0")
  );

  const displayValue = value
    ? (() => {
        const time = getTimeParts(value);
        return `${Number(time.hour)}:${time.minute} ${time.period}`;
      })()
    : placeholder;

  const handleConfirm = () => {
    let hour = Number(selectedHour);

    if (selectedPeriod === "PM" && hour !== 12) {
      hour += 12;
    } else if (selectedPeriod === "AM" && hour === 12) {
      hour = 0;
    }

    onChange(
      `${String(hour).padStart(2, "0")}:${selectedMinute}`
    );

    setIsOpen(false);
  };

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
          className={`group flex h-11 w-full items-center gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-[11px] font-medium outline-none transition-all duration-200 sm:text-xs ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : "border-slate-200 hover:border-indigo-200"
          } disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-400`}
        >
          <Clock
            size={16}
            className={`shrink-0 ${
              isOpen ? "text-[#2E3192]" : "text-slate-400"
            }`}
          />

          <span
            className={`min-w-0 flex-1 truncate ${
              value ? "text-slate-700" : "text-slate-400"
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
              aria-label="Close time picker"
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[120] cursor-default"
            />

            <div
              role="dialog"
              aria-label={`Choose ${label.toLowerCase()}`}
              className="absolute left-0 top-[calc(100%+10px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[20px] border border-slate-200/90 bg-white p-4 shadow-[0_20px_55px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold tracking-tight text-slate-900">
                    Select time
                  </p>
                  <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                    Choose hour, minute and period
                  </p>
                </div>

                <div className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-[#2E3192]">
                  {Number(selectedHour)}:{selectedMinute} {selectedPeriod}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {/* Hours */}
                <div className="min-w-0">
                  <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Hour
                  </p>

                  <div className="h-[180px] overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/60 p-1">
                    {hours.map((hour) => (
                      <button
                        key={hour}
                        type="button"
                        onClick={() => setSelectedHour(hour)}
                        className={`mb-1 flex h-9 w-full items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                          selectedHour === hour
                            ? "bg-[#2E3192] text-white shadow-sm"
                            : "text-slate-600 hover:bg-indigo-50 hover:text-[#2E3192]"
                        }`}
                      >
                        {hour}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Minutes */}
                <div className="min-w-0">
                  <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Minute
                  </p>

                  <div className="h-[180px] overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/60 p-1">
                    {minutes.map((minute) => (
                      <button
                        key={minute}
                        type="button"
                        onClick={() => setSelectedMinute(minute)}
                        className={`mb-1 flex h-9 w-full items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                          selectedMinute === minute
                            ? "bg-[#2E3192] text-white shadow-sm"
                            : "text-slate-600 hover:bg-indigo-50 hover:text-[#2E3192]"
                        }`}
                      >
                        {minute}
                      </button>
                    ))}
                  </div>
                </div>

                {/* AM / PM */}
                <div className="min-w-0">
                  <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Period
                  </p>

                  <div className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-1">
                    {["AM", "PM"].map((period) => (
                      <button
                        key={period}
                        type="button"
                        onClick={() => setSelectedPeriod(period)}
                        className={`flex h-10 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                          selectedPeriod === period
                            ? "bg-[#2E3192] text-white shadow-sm"
                            : "text-slate-600 hover:bg-indigo-50 hover:text-[#2E3192]"
                        }`}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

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

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="rounded-lg bg-[#2E3192] px-4 py-2 text-[10px] font-bold text-white shadow-sm transition-all hover:bg-[#252879] active:scale-[0.98]"
                >
                  Done
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}