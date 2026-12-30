
"use client";

import { useEffect, useState } from "react";

import type { ChangeEvent } from "react";

import {
  Bell,
  CalendarClock,
  Loader2,
  Save,
  CheckCircle2,
  Clock3,
  CalendarDays,
} from "lucide-react";

import { Poppins } from "next/font/google";

import { useSettings } from "@/src/hooks/admin/useSettings";

import PaymentReminderSettingsSkeleton from "./PaymentReminderSettingsSkeleton";

import type {
  PaymentReminderSettings as PaymentReminderSettingsType,
} from "@/src/types/admin/settings.types";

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

type PaymentReminderSettingsState = Pick<
  PaymentReminderSettingsType,
  | "before_due_enabled"
  | "before_due_days"
  | "due_day_enabled"
  | "after_due_enabled"
  | "after_due_days"
>;

/* =========================================================
   DEFAULT SETTINGS
========================================================= */

const DEFAULT_SETTINGS: PaymentReminderSettingsState = {
  before_due_enabled: true,
  before_due_days: 3,

  due_day_enabled: true,

  after_due_enabled: true,
  after_due_days: 1,
};

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentReminderSettings() {
  /* =======================================================
     HOOK
  ======================================================= */

  const {
    paymentReminderSettings,
    isReminderLoading,
    isReminderUpdating,
    fetchPaymentReminderSettings,
    updatePaymentReminderSettings,
  } = useSettings();

  /* =======================================================
     STATE
  ======================================================= */

  const [settings, setSettings] =
    useState<PaymentReminderSettingsState>(
      DEFAULT_SETTINGS
    );

  const [saved, setSaved] = useState(false);

  /* =======================================================
     FETCH SETTINGS
  ======================================================= */

  useEffect(() => {
    const loadSettings = async () => {
      try {
        await fetchPaymentReminderSettings();
      } catch {
        // Error/toast is already handled inside useSettings.
      }
    };

    loadSettings();
  }, [fetchPaymentReminderSettings]);

  /* =======================================================
     SYNC API DATA WITH LOCAL STATE
  ======================================================= */

  useEffect(() => {
    if (!paymentReminderSettings) {
      return;
    }

    setSettings({
      before_due_enabled:
        paymentReminderSettings.before_due_enabled,

      before_due_days:
        paymentReminderSettings.before_due_days,

      due_day_enabled:
        paymentReminderSettings.due_day_enabled,

      after_due_enabled:
        paymentReminderSettings.after_due_enabled,

      after_due_days:
        paymentReminderSettings.after_due_days,
    });

    setSaved(false);
  }, [paymentReminderSettings]);

  /* =======================================================
     TOGGLE HANDLER
  ======================================================= */

  const handleToggle = (
    field:
      | "before_due_enabled"
      | "due_day_enabled"
      | "after_due_enabled"
  ) => {
    setSettings((current) => ({
      ...current,
      [field]: !current[field],
    }));

    setSaved(false);
  };

  /* =======================================================
     DAYS CHANGE HANDLER
  ======================================================= */

  const handleDaysChange = (
    field:
      | "before_due_days"
      | "after_due_days",
    value: string
  ) => {
    const parsedValue = Number(value);

    setSettings((current) => ({
      ...current,
      [field]: Number.isNaN(parsedValue)
        ? 0
        : parsedValue,
    }));

    setSaved(false);
  };

  /* =======================================================
     SAVE
  ======================================================= */

  const handleSave = async () => {
    try {
      setSaved(false);

      await updatePaymentReminderSettings({
        before_due_enabled:
          settings.before_due_enabled,

        before_due_days:
          settings.before_due_days,

        due_day_enabled:
          settings.due_day_enabled,

        after_due_enabled:
          settings.after_due_enabled,

        after_due_days:
          settings.after_due_days,
      });

      setSaved(true);
    } catch {
      // Error/toast is already handled inside useSettings.
    }
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (isReminderLoading) {
    return <PaymentReminderSettingsSkeleton />;
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`${poppins.className} w-full min-w-0 space-y-5 sm:space-y-6`}
    >
      {/* ===================================================
          MAIN SETTINGS CARD
      =================================================== */}

      <section className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_16px_rgba(15,23,42,0.035)]">

        {/* TOP ACCENT */}

        <div className="h-1 w-full bg-gradient-to-r from-[#2E3192] via-indigo-500 to-indigo-300" />

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <Bell
              size={20}
              strokeWidth={1.9}
            />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              Payment Reminders
            </h2>

            <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
              Configure when payment reminders should be
              sent to clients.
            </p>
          </div>
        </div>

        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="space-y-4 p-4 sm:p-5 lg:p-6">

          {/* INTRODUCTION */}

          <div className="flex items-start gap-3 rounded-xl border border-indigo-100/80 bg-indigo-50/50 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
              <Clock3 size={17} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                Automated Payment Notifications
              </p>

              <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                Enable or disable reminders and choose how
                many days before or after the due date
                clients should receive notifications.
              </p>
            </div>
          </div>

          {/* =================================================
              BEFORE DUE DATE
          ================================================= */}

          <div
            className={`
              rounded-xl border p-4 transition-all duration-200 sm:p-5
              ${
                settings.before_due_enabled
                  ? "border-indigo-100 bg-white shadow-[0_2px_10px_rgba(46,49,146,0.035)]"
                  : "border-slate-200 bg-slate-50/50"
              }
            `}
          >
            {/* CARD HEADER */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
                  <CalendarClock
                    size={19}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs font-semibold text-slate-800 sm:text-sm">
                    Before Due Date
                  </h3>

                  <p className="mt-1 max-w-xl text-[11px] leading-5 text-slate-500 sm:text-xs">
                    Send a reminder to the client before
                    the payment due date.
                  </p>
                </div>
              </div>

              {/* TOGGLE */}

              <button
                type="button"
                role="switch"
                aria-label="Enable before due date reminder"
                aria-checked={settings.before_due_enabled}
                onClick={() =>
                  handleToggle("before_due_enabled")
                }
                className={`
                  relative inline-flex h-6 w-11 shrink-0
                  items-center rounded-full
                  transition-all duration-200
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#2E3192]/30
                  focus-visible:ring-offset-2
                  ${
                    settings.before_due_enabled
                      ? "bg-[#2E3192] shadow-sm"
                      : "bg-slate-300"
                  }
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 rounded-full
                    bg-white shadow-sm
                    transition-transform duration-200
                    ${
                      settings.before_due_enabled
                        ? "translate-x-6"
                        : "translate-x-1"
                    }
                  `}
                />
              </button>
            </div>

            {/* DAYS INPUT */}

            {settings.before_due_enabled && (
              <div className="mt-5 border-t border-slate-100 pt-4 sm:ml-[52px]">
                <label
                  htmlFor="before_due_days"
                  className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
                >
                  Send Reminder
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    id="before_due_days"
                    type="number"
                    min={1}
                    max={365}
                    value={settings.before_due_days}
                    onChange={(event) =>
                      handleDaysChange(
                        "before_due_days",
                        event.target.value
                      )
                    }
                    className="
                      h-[42px] w-24 rounded-xl
                      border border-slate-200
                      bg-slate-50/60 px-3
                      text-sm font-medium text-slate-800
                      outline-none transition-all duration-200
                      hover:border-slate-300 hover:bg-white
                      focus:border-[#7779D5] focus:bg-white
                      focus:ring-[3px] focus:ring-indigo-100
                    "
                  />

                  <span className="text-[11px] text-slate-500 sm:text-xs">
                    day(s) before the due date
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* =================================================
              DUE DATE
          ================================================= */}

          <div
            className={`
              rounded-xl border p-4 transition-all duration-200 sm:p-5
              ${
                settings.due_day_enabled
                  ? "border-indigo-100 bg-white shadow-[0_2px_10px_rgba(46,49,146,0.035)]"
                  : "border-slate-200 bg-slate-50/50"
              }
            `}
          >
            {/* CARD HEADER */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
                  <Bell
                    size={19}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs font-semibold text-slate-800 sm:text-sm">
                    Due Date
                  </h3>

                  <p className="mt-1 max-w-xl text-[11px] leading-5 text-slate-500 sm:text-xs">
                    Send a payment reminder to the client
                    on the payment due date.
                  </p>
                </div>
              </div>

              {/* TOGGLE */}

              <button
                type="button"
                role="switch"
                aria-label="Enable due date reminder"
                aria-checked={settings.due_day_enabled}
                onClick={() =>
                  handleToggle("due_day_enabled")
                }
                className={`
                  relative inline-flex h-6 w-11 shrink-0
                  items-center rounded-full
                  transition-all duration-200
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#2E3192]/30
                  focus-visible:ring-offset-2
                  ${
                    settings.due_day_enabled
                      ? "bg-[#2E3192] shadow-sm"
                      : "bg-slate-300"
                  }
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 rounded-full
                    bg-white shadow-sm
                    transition-transform duration-200
                    ${
                      settings.due_day_enabled
                        ? "translate-x-6"
                        : "translate-x-1"
                    }
                  `}
                />
              </button>
            </div>

            {/* STATUS */}

            <div className="mt-4 border-t border-slate-100 pt-4 sm:ml-[52px]">
              <div
                className={`
                  inline-flex items-center gap-2 rounded-lg
                  px-3 py-2 text-[11px] font-medium
                  ${
                    settings.due_day_enabled
                      ? "bg-green-50 text-green-700"
                      : "bg-slate-100 text-slate-500"
                  }
                `}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    settings.due_day_enabled
                      ? "bg-green-500"
                      : "bg-slate-400"
                  }`}
                />

                {settings.due_day_enabled
                  ? "Reminder enabled for the due date"
                  : "Due date reminder is disabled"}
              </div>
            </div>
          </div>

          {/* =================================================
              AFTER DUE DATE
          ================================================= */}

          <div
            className={`
              rounded-xl border p-4 transition-all duration-200 sm:p-5
              ${
                settings.after_due_enabled
                  ? "border-indigo-100 bg-white shadow-[0_2px_10px_rgba(46,49,146,0.035)]"
                  : "border-slate-200 bg-slate-50/50"
              }
            `}
          >
            {/* CARD HEADER */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
                  <CalendarDays
                    size={19}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs font-semibold text-slate-800 sm:text-sm">
                    After Due Date
                  </h3>

                  <p className="mt-1 max-w-xl text-[11px] leading-5 text-slate-500 sm:text-xs">
                    Send a reminder when the payment
                    becomes overdue.
                  </p>
                </div>
              </div>

              {/* TOGGLE */}

              <button
                type="button"
                role="switch"
                aria-label="Enable after due date reminder"
                aria-checked={settings.after_due_enabled}
                onClick={() =>
                  handleToggle("after_due_enabled")
                }
                className={`
                  relative inline-flex h-6 w-11 shrink-0
                  items-center rounded-full
                  transition-all duration-200
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#2E3192]/30
                  focus-visible:ring-offset-2
                  ${
                    settings.after_due_enabled
                      ? "bg-[#2E3192] shadow-sm"
                      : "bg-slate-300"
                  }
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 rounded-full
                    bg-white shadow-sm
                    transition-transform duration-200
                    ${
                      settings.after_due_enabled
                        ? "translate-x-6"
                        : "translate-x-1"
                    }
                  `}
                />
              </button>
            </div>

            {/* DAYS INPUT */}

            {settings.after_due_enabled && (
              <div className="mt-5 border-t border-slate-100 pt-4 sm:ml-[52px]">
                <label
                  htmlFor="after_due_days"
                  className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
                >
                  Send Reminder
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    id="after_due_days"
                    type="number"
                    min={1}
                    max={365}
                    value={settings.after_due_days}
                    onChange={(event) =>
                      handleDaysChange(
                        "after_due_days",
                        event.target.value
                      )
                    }
                    className="
                      h-[42px] w-24 rounded-xl
                      border border-slate-200
                      bg-slate-50/60 px-3
                      text-sm font-medium text-slate-800
                      outline-none transition-all duration-200
                      hover:border-slate-300 hover:bg-white
                      focus:border-[#7779D5] focus:bg-white
                      focus:ring-[3px] focus:ring-indigo-100
                    "
                  />

                  <span className="text-[11px] text-slate-500 sm:text-xs">
                    day(s) after the due date
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">

          {/* SAVE STATUS */}

          <div className="min-h-5">
            {saved && (
              <p className="flex items-center gap-2 text-xs font-medium text-green-600">
                <CheckCircle2 size={15} />
                Payment reminder settings saved successfully.
              </p>
            )}
          </div>

          {/* SAVE BUTTON */}

          <button
            type="button"
            onClick={handleSave}
            disabled={isReminderUpdating}
            className="
              inline-flex h-11 items-center justify-center gap-2
              rounded-xl bg-[#2E3192] px-6
              text-xs font-semibold text-white
              shadow-[0_4px_12px_rgba(46,49,146,0.18)]
              transition-all duration-200
              hover:bg-[#27297F] hover:shadow-md
              active:scale-[0.98]
              disabled:cursor-not-allowed disabled:opacity-60
              sm:min-w-[155px] sm:text-sm
            "
          >
            {isReminderUpdating ? (
              <>
                <Loader2
                  size={16}
                  className="animate-spin"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
