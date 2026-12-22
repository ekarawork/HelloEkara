
"use client";

import {
  useRef,
  useState,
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
} from "lucide-react";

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

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 px-3 py-4 backdrop-blur-[2px] sm:px-5">

      <div className="flex max-h-[calc(100vh-32px)] w-full max-w-[700px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.22)]">

        {/* ========================= HEADER ========================= */}

        <div className="shrink-0 border-b border-slate-100 px-5 py-4 sm:px-6">

          <div className="flex items-start justify-between gap-4">

            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Apply for Leave
              </h2>

              <p className="mt-0.5 text-[10px] text-slate-400 sm:text-[11px]">
                Submit your leave request with the required details.
              </p>
            </div>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isSubmitting}
                aria-label="Close"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={16} strokeWidth={1.8} />
              </button>
            )}

          </div>
        </div>

        {/* ========================= ERROR ========================= */}

        {validationError && (
          <div className="shrink-0 border-b border-red-100 bg-red-50 px-5 py-2.5 text-[10px] text-red-600 sm:px-6">
            {validationError}
          </div>
        )}

        {/* ========================= FORM ========================= */}

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto"
        >

          <div className="space-y-3.5 px-5 py-4 sm:px-6">

            {/* LEAVE TYPE + DURATION */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              <FormField label="Leave type">
                <select
                  value={leaveType}
                  onChange={(event) =>
                    setLeaveType(
                      event.target.value as EmployeeLeaveType
                    )
                  }
                  disabled={isSubmitting}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:opacity-50"
                >
                  {leaveTypeOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Leave duration">
                <select
                  value={durationType}
                  onChange={(event) =>
                    handleDurationChange(
                      event.target.value as EmployeeLeaveDurationType
                    )
                  }
                  disabled={isSubmitting}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:opacity-50"
                >
                  {durationOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormField>

            </div>

            {/* DURATION DESCRIPTION */}

            <div className="flex items-center gap-2 rounded-lg border border-[#B9BAFF] bg-[#F8F8FF] px-3 py-2">
              <Clock
                size={13}
                className="shrink-0 text-[#2E3192]"
              />

              <p className="text-[9px] text-slate-500">
                {
                  durationOptions.find(
                    (option) => option.value === durationType
                  )?.description
                }
              </p>
            </div>

            {/* DATE FIELDS */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              <FormField
                label={
                  durationType === "FULL_DAY"
                    ? "Start date"
                    : "Leave date"
                }
              >
                <input
                  type="date"
                  min={todayString}
                  value={startDate}
                  onChange={(event) => {
                    setStartDate(event.target.value);

                    if (
                      endDate &&
                      event.target.value > endDate
                    ) {
                      setEndDate("");
                    }

                    setValidationError(null);
                  }}
                  disabled={isSubmitting}
                  required
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:opacity-50"
                />
              </FormField>

              {durationType === "FULL_DAY" && (
                <FormField label="End date">
                  <input
                    type="date"
                    min={startDate || todayString}
                    value={endDate}
                    onChange={(event) =>
                      setEndDate(event.target.value)
                    }
                    disabled={isSubmitting || !startDate}
                    required
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:opacity-50"
                  />
                </FormField>
              )}

            </div>

            {/* HALF DAY SESSION */}

            {durationType === "HALF_DAY" && (
              <div>
                <FormLabel>
                  Half day session
                </FormLabel>

                <div className="mt-1.5 grid grid-cols-2 gap-2">

                  {[
                    {
                      label: "First Half",
                      value: "FIRST_HALF",
                    },
                    {
                      label: "Second Half",
                      value: "SECOND_HALF",
                    },
                  ].map((option) => {
                    const selected =
                      halfDaySession === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          setHalfDaySession(
                            option.value as EmployeeLeaveHalfDaySession
                          );
                        }}
                        className={`flex h-9 items-center justify-center rounded-lg border text-[10px] font-medium transition disabled:opacity-50 ${
                          selected
                            ? "border-[#B9BAFF] bg-[#F8F8FF] text-[#2E3192]"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}

                </div>
              </div>
            )}

            {/* HOURLY FIELDS */}

            {durationType === "HOURLY" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <FormField label="Start time">
                  <input
                    type="time"
                    value={startTime}
                    onChange={(event) =>
                      setStartTime(event.target.value)
                    }
                    disabled={isSubmitting}
                    required
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:opacity-50"
                  />
                </FormField>

                <FormField label="Number of hours">
                  <select
                    value={hours}
                    onChange={(event) =>
                      setHours(
                        Number(event.target.value) as 1 | 2
                      )
                    }
                    disabled={isSubmitting}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[10px] text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:opacity-50"
                  >
                    <option value={1}>1 Hour</option>
                    <option value={2}>2 Hours</option>
                  </select>
                </FormField>

              </div>
            )}

            {/* REASON */}

            <FormField label="Reason for leave">
              <textarea
                rows={3}
                maxLength={1000}
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value)
                }
                placeholder="Please explain the reason for your leave..."
                disabled={isSubmitting}
                required
                className="w-full resize-none rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] leading-5 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:opacity-50"
              />

              <div className="mt-1 flex justify-end">
                <span className="text-[8px] text-slate-400">
                  {reason.length}/1000 characters
                </span>
              </div>
            </FormField>

            {/* SUPPORTING IMAGE */}

            <div>
              <FormLabel>
                Supporting image
                <span className="ml-1 font-normal text-slate-400">
                  (Optional)
                </span>
              </FormLabel>

              <div className="mt-1.5 flex min-h-[56px] items-center gap-3 rounded-lg border border-slate-200 px-2.5 py-2">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-400">

                  {attachmentPreview ? (
                    <img
                      src={attachmentPreview}
                      alt="Attachment preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon
                      size={15}
                      strokeWidth={1.6}
                    />
                  )}

                </div>

                <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[10px] font-medium text-slate-600 transition hover:bg-slate-50">
                  <Upload
                    size={13}
                    strokeWidth={1.7}
                  />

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

                <span className="min-w-0 flex-1 truncate text-[10px] text-slate-400">
                  {attachment?.name || "No file chosen"}
                </span>

                {attachment && (
                  <button
                    type="button"
                    onClick={removeAttachment}
                    disabled={isSubmitting}
                    aria-label="Remove attachment"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                  >
                    <X size={14} />
                  </button>
                )}

              </div>

              <p className="mt-1 text-[8px] text-slate-400">
                JPG, PNG or WebP · max 5 MB
              </p>
            </div>

          </div>

          {/* ========================= FOOTER ========================= */}

          <div className="sticky bottom-0 border-t border-slate-100 bg-white px-5 py-3 sm:px-6">

            <div className="flex items-center justify-end gap-2">

              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isSubmitting}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#2E3192] px-3.5 text-[10px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#27297f] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={12} />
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

/* =========================================================
   FORM FIELD
========================================================= */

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

      <div className="mt-1.5">
        {children}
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
    <label className="block text-[9px] font-medium text-slate-500">
      {children}
    </label>
  );
}
