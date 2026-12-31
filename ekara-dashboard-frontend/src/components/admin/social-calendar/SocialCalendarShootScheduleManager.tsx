"use client";

import { useState, type ComponentProps } from "react";

import {
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";

import SocialCalendarShootScheculeForm from "@/src/components/admin/social-calendar/SocialCalendarShootScheculeForm";

import SocialCalendarShootScheduleModal from "@/src/components/admin/social-calendar/SocialCalendarShootScheduleModal";

import SocialCalendarShootScheduleDetails from "@/src/components/admin/social-calendar/SocialCalendarShootScheduleDetails";

import type {
  ShootSchedule,
  CreateShootSchedulePayload,
  UpdateShootSchedulePayload,
} from "@/src/types/admin/shootSchedule.types";

/* =========================================================
   TYPES
========================================================= */

type FormProps = ComponentProps<
  typeof SocialCalendarShootScheculeForm
>;

export type ScheduleAction =
  | "delete"
  | "confirm"
  | "delay"
  | "complete"
  | "cancel";

export type ShootScheduleManagerMode =
  | "create"
  | "edit"
  | "details"
  | null;

/* =========================================================
   DELAY PAYLOAD
========================================================= */

export interface DelayShootSchedulePayload {
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  notes: string;
}

interface SocialCalendarShootScheduleManagerProps {
  mode: ShootScheduleManagerMode;

  schedule: ShootSchedule | null;

  clients: FormProps["clients"];

  employees: FormProps["employees"];

  defaultDate?: FormProps["defaultDate"];

  isLoading?: boolean;

  onClose: () => void;

  onSubmit: (
    payload:
      | CreateShootSchedulePayload
      | UpdateShootSchedulePayload
  ) => void | Promise<void>;

  onEdit: (schedule: ShootSchedule) => void;

  onAction: (
    action: ScheduleAction,
    schedule: ShootSchedule,
    reason?: string,
    delayPayload?: DelayShootSchedulePayload
  ) => Promise<boolean>;
}

/* =========================================================
   CONSTANTS
========================================================= */

const FORM_ID = "social-calendar-shoot-schedule-form";

const ACTION_CONFIG: Record<
  ScheduleAction,
  {
    title: string;
    description: string;
    buttonText: string;
    requireReason: boolean;
  }
> = {
  delete: {
    title: "Delete Shoot Schedule",
    description:
      "Are you sure you want to delete this shoot schedule? This action cannot be undone.",
    buttonText: "Delete Schedule",
    requireReason: false,
  },

  confirm: {
    title: "Confirm Shoot Schedule",
    description:
      "Are you sure you want to confirm this shoot schedule?",
    buttonText: "Confirm Schedule",
    requireReason: false,
  },

  delay: {
    title: "Delay Shoot Schedule",
    description:
      "Select the new shoot date and time, and provide a reason for rescheduling.",
    buttonText: "Delay Schedule",
    requireReason: true,
  },

  complete: {
    title: "Complete Shoot Schedule",
    description:
      "Are you sure you want to mark this shoot schedule as completed?",
    buttonText: "Mark Completed",
    requireReason: false,
  },

  cancel: {
    title: "Cancel Shoot Schedule",
    description:
      "Please provide a reason for cancelling this shoot schedule.",
    buttonText: "Cancel Schedule",
    requireReason: true,
  },
};

/* =========================================================
   INPUT STYLES
========================================================= */

const INPUT_CLASS =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100 disabled:cursor-not-allowed disabled:opacity-50";

const LABEL_CLASS =
  "text-sm font-medium text-gray-700";

/* =========================================================
   EMPTY DELAY FORM
========================================================= */

const EMPTY_DELAY_FORM = {
  start_date: "",
  end_date: "",
  start_time: "",
  end_time: "",
};

/* =========================================================
   DATE / TIME HELPERS
========================================================= */

const getDateInputValue = (
  value?: string | null
): string => {
  if (!value) return "";

  return value.slice(0, 10);
};

const getTimeInputValue = (
  value?: string | null
): string => {
  if (!value) return "";

  return value.slice(0, 5);
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarShootScheduleManager({
  mode,
  schedule,
  clients,
  employees,
  defaultDate,
  isLoading = false,
  onClose,
  onSubmit,
  onEdit,
  onAction,
}: SocialCalendarShootScheduleManagerProps) {
  const [pendingAction, setPendingAction] =
    useState<ScheduleAction | null>(null);

  const [actionSchedule, setActionSchedule] =
    useState<ShootSchedule | null>(null);

  const [reason, setReason] = useState("");

  const [actionLoading, setActionLoading] =
    useState(false);

  /* =======================================================
     DELAY FORM STATE
  ======================================================= */

  const [delayForm, setDelayForm] = useState({
    ...EMPTY_DELAY_FORM,
  });

  const [delayError, setDelayError] =
    useState("");

  /* =======================================================
     RESET ACTION FORM
  ======================================================= */

  const resetActionForm = () => {
    setPendingAction(null);
    setActionSchedule(null);
    setReason("");
    setDelayError("");

    setDelayForm({
      ...EMPTY_DELAY_FORM,
    });
  };

  /* =======================================================
     CLOSE MANAGER
  ======================================================= */

  const handleClose = () => {
    if (isLoading || actionLoading) return;

    resetActionForm();

    onClose();
  };

  /* =======================================================
     OPEN ACTION CONFIRMATION
  ======================================================= */

  const openAction = (
    action: ScheduleAction,
    selectedSchedule: ShootSchedule
  ) => {
    setReason("");
    setDelayError("");

    setActionSchedule(selectedSchedule);
    setPendingAction(action);

    /* Prefill existing schedule date and time */

    if (action === "delay") {
      setDelayForm({
        start_date: getDateInputValue(
          selectedSchedule.start_date
        ),

        end_date: getDateInputValue(
          selectedSchedule.end_date
        ),

        start_time: getTimeInputValue(
          selectedSchedule.start_time
        ),

        end_time: getTimeInputValue(
          selectedSchedule.end_time
        ),
      });
    } else {
      setDelayForm({
        ...EMPTY_DELAY_FORM,
      });
    }
  };

  /* =======================================================
     CLOSE ACTION CONFIRMATION
  ======================================================= */

  const closeAction = () => {
    if (actionLoading || isLoading) return;

    resetActionForm();
  };

  /* =======================================================
     UPDATE DELAY FORM
  ======================================================= */

  const updateDelayField = (
    field: keyof typeof EMPTY_DELAY_FORM,
    value: string
  ) => {
    setDelayForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setDelayError("");
  };

  /* =======================================================
     VALIDATE DELAY FORM
  ======================================================= */

  const validateDelayForm = (): boolean => {
    if (
      !delayForm.start_date ||
      !delayForm.end_date ||
      !delayForm.start_time ||
      !delayForm.end_time
    ) {
      setDelayError(
        "Please select all new date and time fields."
      );

      return false;
    }

    if (!reason.trim()) {
      setDelayError(
        "Please enter a delay reason."
      );

      return false;
    }

    const startDateTime =
      `${delayForm.start_date}T${delayForm.start_time}`;

    const endDateTime =
      `${delayForm.end_date}T${delayForm.end_time}`;

    if (endDateTime <= startDateTime) {
      setDelayError(
        "End date and time must be after the start date and time."
      );

      return false;
    }

    setDelayError("");

    return true;
  };

  /* =======================================================
     EXECUTE ACTION
  ======================================================= */

  const handleConfirmAction = async () => {
    if (!pendingAction || !actionSchedule) return;

    if (actionLoading || isLoading) return;

    const config = ACTION_CONFIG[pendingAction];

    if (config.requireReason && !reason.trim()) {
      return;
    }

    let delayPayload:
      | DelayShootSchedulePayload
      | undefined;

    if (pendingAction === "delay") {
      if (!validateDelayForm()) {
        return;
      }

      delayPayload = {
        start_date: delayForm.start_date,
        end_date: delayForm.end_date,
        start_time: delayForm.start_time,
        end_time: delayForm.end_time,
        notes: reason.trim(),
      };
    }

    try {
      setActionLoading(true);

      const success = await onAction(
        pendingAction,
        actionSchedule,
        reason.trim() || undefined,
        delayPayload
      );

      if (!success) {
        return;
      }

      resetActionForm();

    } finally {
      setActionLoading(false);
    }
  };

  /* =======================================================
     FORM SUBMIT
  ======================================================= */

  const handleFormSubmit = async (
    payload:
      | CreateShootSchedulePayload
      | UpdateShootSchedulePayload
  ) => {
    await onSubmit(payload);
  };

  const isFormOpen =
    mode === "create" || mode === "edit";

  const actionConfig = pendingAction
    ? ACTION_CONFIG[pendingAction]
    : null;

  const isDelayFormIncomplete =
    pendingAction === "delay" &&
    (
      !delayForm.start_date ||
      !delayForm.end_date ||
      !delayForm.start_time ||
      !delayForm.end_time
    );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      {/* =================================================
          CREATE / EDIT SHOOT SCHEDULE
      ================================================= */}

      {isFormOpen && (
        <SocialCalendarShootScheduleModal
          open={isFormOpen}
          mode={mode === "edit" ? "edit" : "create"}
          isLoading={isLoading}
          formId={FORM_ID}
          onClose={handleClose}
        >
          <SocialCalendarShootScheculeForm
            key={
              mode === "edit"
                ? `edit-${schedule?.uuid ?? schedule?.id}`
                : `create-${defaultDate ?? "new"}`
            }
            formId={FORM_ID}
            mode={mode === "edit" ? "edit" : "create"}
            schedule={
              mode === "edit"
                ? schedule ?? undefined
                : undefined
            }
            clients={clients}
            employees={employees}
            isLoading={isLoading}
            defaultDate={defaultDate}
            onSubmit={handleFormSubmit}
            onCancel={handleClose}
          />
        </SocialCalendarShootScheduleModal>
      )}

      {/* =================================================
          SHOOT SCHEDULE DETAILS MODAL
      ================================================= */}

      {mode === "details" &&
        schedule &&
        !pendingAction && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-label="Shoot Schedule Details"
            onClick={handleClose}
          >
            <div
              className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              <SocialCalendarShootScheduleDetails
                schedule={schedule}
                isLoading={isLoading}
                onEdit={onEdit}
                onDelete={(item) =>
                  openAction("delete", item)
                }
                onConfirm={(item) =>
                  openAction("confirm", item)
                }
                onDelay={(item) =>
                  openAction("delay", item)
                }
                onComplete={(item) =>
                  openAction("complete", item)
                }
                onCancel={(item) =>
                  openAction("cancel", item)
                }
              />
            </div>
          </div>
        )}

      {/* =================================================
          ACTION CONFIRMATION MODAL
      ================================================= */}

      {pendingAction &&
        actionSchedule &&
        actionConfig && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shoot-action-title"
          >
            <div
              className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${
                pendingAction === "delay"
                  ? "max-w-lg"
                  : "max-w-md"
              }`}
            >
              {/* =========================================
                  HEADER
              ========================================= */}

              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-100 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <AlertTriangle size={22} />
                  </div>

                  <h2
                    id="shoot-action-title"
                    className="text-lg font-semibold text-gray-900"
                  >
                    {actionConfig.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeAction}
                  disabled={actionLoading || isLoading}
                  className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>

              {/* =========================================
                  BODY
              ========================================= */}

              <div className="space-y-4 overflow-y-auto px-6 py-5">
                <p className="text-sm leading-6 text-gray-600">
                  {actionConfig.description}
                </p>

                {/* =====================================
                    DELAY DATE AND TIME FIELDS
                ===================================== */}

                {pendingAction === "delay" && (
                  <div className="space-y-4">
                    {/* START DATE / END DATE */}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label
                          htmlFor="delay-start-date"
                          className={LABEL_CLASS}
                        >
                          New Start Date
                          <span className="ml-1 text-red-500">
                            *
                          </span>
                        </label>

                        <input
                          id="delay-start-date"
                          type="date"
                          value={delayForm.start_date}
                          onChange={(event) =>
                            updateDelayField(
                              "start_date",
                              event.target.value
                            )
                          }
                          disabled={
                            actionLoading || isLoading
                          }
                          required
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="delay-end-date"
                          className={LABEL_CLASS}
                        >
                          New End Date
                          <span className="ml-1 text-red-500">
                            *
                          </span>
                        </label>

                        <input
                          id="delay-end-date"
                          type="date"
                          value={delayForm.end_date}
                          min={
                            delayForm.start_date ||
                            undefined
                          }
                          onChange={(event) =>
                            updateDelayField(
                              "end_date",
                              event.target.value
                            )
                          }
                          disabled={
                            actionLoading || isLoading
                          }
                          required
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    {/* START TIME / END TIME */}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label
                          htmlFor="delay-start-time"
                          className={LABEL_CLASS}
                        >
                          New Start Time
                          <span className="ml-1 text-red-500">
                            *
                          </span>
                        </label>

                        <input
                          id="delay-start-time"
                          type="time"
                          value={delayForm.start_time}
                          onChange={(event) =>
                            updateDelayField(
                              "start_time",
                              event.target.value
                            )
                          }
                          disabled={
                            actionLoading || isLoading
                          }
                          required
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="delay-end-time"
                          className={LABEL_CLASS}
                        >
                          New End Time
                          <span className="ml-1 text-red-500">
                            *
                          </span>
                        </label>

                        <input
                          id="delay-end-time"
                          type="time"
                          value={delayForm.end_time}
                          onChange={(event) =>
                            updateDelayField(
                              "end_time",
                              event.target.value
                            )
                          }
                          disabled={
                            actionLoading || isLoading
                          }
                          required
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* =====================================
                    REASON FIELD
                ===================================== */}

                {actionConfig.requireReason && (
                  <div className="space-y-2">
                    <label
                      htmlFor="shoot-action-reason"
                      className={LABEL_CLASS}
                    >
                      {pendingAction === "delay"
                        ? "Delay Reason"
                        : "Reason"}

                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <textarea
                      id="shoot-action-reason"
                      value={reason}
                      onChange={(event) => {
                        setReason(event.target.value);
                        setDelayError("");
                      }}
                      placeholder={
                        pendingAction === "delay"
                          ? "Enter reason for delaying the shoot schedule..."
                          : "Enter reason..."
                      }
                      rows={4}
                      disabled={
                        actionLoading || isLoading
                      }
                      className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100 disabled:opacity-50"
                    />
                  </div>
                )}

                {/* =====================================
                    VALIDATION ERROR
                ===================================== */}

                {pendingAction === "delay" &&
                  delayError && (
                    <p
                      role="alert"
                      className="text-sm text-red-600"
                    >
                      {delayError}
                    </p>
                  )}
              </div>

              {/* =========================================
                  FOOTER
              ========================================= */}

              <div className="flex shrink-0 justify-end gap-3 border-t border-gray-100 px-6 py-4">
                <button
                  type="button"
                  onClick={closeAction}
                  disabled={actionLoading || isLoading}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Go Back
                </button>

                <button
                  type="button"
                  onClick={handleConfirmAction}
                  disabled={
                    actionLoading ||
                    isLoading ||
                    (
                      actionConfig.requireReason &&
                      !reason.trim()
                    ) ||
                    isDelayFormIncomplete
                  }
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    pendingAction === "delete" ||
                    pendingAction === "cancel"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-gray-900 hover:bg-gray-800"
                  }`}
                >
                  {actionLoading && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {actionConfig.buttonText}
                </button>
              </div>
            </div>
          </div>
        )}
    </>
  );
}