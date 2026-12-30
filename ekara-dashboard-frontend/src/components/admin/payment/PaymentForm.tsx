
"use client";

import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useState,
  Children,
isValidElement,
ReactElement,
} from "react";

import {
  X,
  Plus,
  Trash2,
  CreditCard,
  UserRound,
  CalendarDays,
  CalendarRange,
  IndianRupee,
  Bell,
  BellRing,
  Clock3,
  MessageSquare,
  Info,
  CheckCircle2,
  LoaderCircle,
  Settings2,
  FileText,
  ChevronDown,
  Check,
ChevronLeft,
ChevronRight,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  CreatePaymentPayload,
  PaymentReminderType,
  PaymentStatus,
  UpdatePaymentPayload,
} from "@/src/types/admin/payment.types";

import { useSettings } from "@/src/hooks/admin/useSettings";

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

export interface PaymentFormData {
  client_id: string;
  payment_month: string;
  amount: string;
  due_date: string;
  status: PaymentStatus;
  enable_reminders: boolean;
  reminders: PaymentReminderFormData[];
}

export interface PaymentReminderFormData {
  reminder_type: PaymentReminderType;
  enabled: boolean;
  days_offset: string;
  message: string;
}

export interface PaymentClientOption {
  id: number;
  uuid: string;
  name: string;
}

interface BasePaymentFormProps {
  clients?: PaymentClientOption[];
  onClose?: () => void;
  isLoading?: boolean;
  error?: string | null;
}

interface CreatePaymentFormProps
  extends BasePaymentFormProps {
  mode?: "add";
  initialData?: undefined;
  onSubmit?: (
    data: CreatePaymentPayload
  ) => void | Promise<void>;
}

interface UpdatePaymentFormProps
  extends BasePaymentFormProps {
  mode: "edit";
  initialData?: Partial<PaymentFormData>;
  onSubmit?: (
    data: UpdatePaymentPayload
  ) => void | Promise<void>;
}

type PaymentFormProps =
  | CreatePaymentFormProps
  | UpdatePaymentFormProps;

/* =========================================================
   CONSTANTS
========================================================= */

const REMINDER_TYPES: PaymentReminderType[] = [
  "before",
  "due_day",
  "after",
];

const reminderLabels: Record<
  PaymentReminderType,
  string
> = {
  before: "Before Due Date",
  due_day: "Due Day",
  after: "After Due Date",
};

const reminderDescriptions: Record<
  PaymentReminderType,
  string
> = {
  before: "Send a reminder before the payment due date.",
  due_day: "Send a reminder on the payment due date.",
  after: "Send a reminder after the payment due date.",
};

/* =========================================================
   DEFAULT REMINDER MESSAGE
========================================================= */

const getDefaultReminderMessage = (
  type: PaymentReminderType
): string => {
  switch (type) {
    case "due_day":
      return "Your monthly payment is due today. Please clear your due amount.";

    case "after":
      return "Your monthly payment is overdue. Please clear your due amount as soon as possible.";

    case "before":
    default:
      return "Your monthly payment is coming up. Please arrange the payment before the due date.";
  }
};

/* =========================================================
   CREATE REMINDER FROM SETTINGS
========================================================= */

const createReminderFromSettings = (
  type: PaymentReminderType,
  settings: {
    before_due_days: number;
    after_due_days: number;
  }
): PaymentReminderFormData => {
  return {
    reminder_type: type,
    enabled: true,
    days_offset:
      type === "due_day"
        ? "0"
        : type === "before"
          ? String(settings.before_due_days)
          : String(settings.after_due_days),
    message: getDefaultReminderMessage(type),
  };
};

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentForm(
  props: PaymentFormProps
) {
  const {
    initialData,
    clients = [],
    onClose,
    isLoading = false,
    error = null,
  } = props;

  const mode = props.mode ?? "add";
  const isEditMode = mode === "edit";

  /* =====================================================
     SETTINGS
  ===================================================== */

  const {
    paymentReminderSettings,
    isReminderLoading,
    fetchPaymentReminderSettings,
  } = useSettings();

  /* =====================================================
     STATE
  ===================================================== */

  const [formData, setFormData] =
    useState<PaymentFormData>({
      client_id: "",
      payment_month: "",
      amount: "",
      due_date: "",
      status: "due",
      enable_reminders: false,
      reminders: [],
    });

  const [validationError, setValidationError] =
    useState<string | null>(null);

  const [
    hasInitializedReminderDefaults,
    setHasInitializedReminderDefaults,
  ] = useState(false);

  /* =====================================================
     NORMALIZE PAYMENT MONTH
  ===================================================== */

  const normalizePaymentMonth = (
    value: string | undefined | null
  ): string => {
    if (!value) {
      return "";
    }

    return value.slice(0, 7);
  };

  /* =====================================================
     FETCH PAYMENT REMINDER SETTINGS
  ===================================================== */

  useEffect(() => {
    if (isEditMode) {
      return;
    }

    fetchPaymentReminderSettings().catch(() => {
      // Error/toast is handled inside useSettings.
    });
  }, [
    isEditMode,
    fetchPaymentReminderSettings,
  ]);

  /* =====================================================
     INITIAL DATA
  ===================================================== */

  useEffect(() => {
    if (!initialData) {
      return;
    }

    setFormData((previous) => ({
      ...previous,
      ...initialData,

      client_id:
        initialData.client_id !== undefined
          ? String(initialData.client_id)
          : previous.client_id,

      payment_month:
        initialData.payment_month !== undefined
          ? normalizePaymentMonth(
              initialData.payment_month
            )
          : previous.payment_month,

      amount:
        initialData.amount !== undefined
          ? String(initialData.amount)
          : previous.amount,

      due_date:
        initialData.due_date ?? previous.due_date,

      status:
        initialData.status ?? previous.status,

      enable_reminders:
        initialData.enable_reminders ??
        previous.enable_reminders,

      reminders:
        initialData.reminders
          ? initialData.reminders.map(
              (reminder) => ({
                reminder_type:
                  reminder.reminder_type,

                enabled:
                  reminder.enabled ?? true,

                days_offset:
                  reminder.days_offset !== null &&
                  reminder.days_offset !== undefined
                    ? String(reminder.days_offset)
                    : reminder.reminder_type === "due_day"
                      ? "0"
                      : "1",

                message: reminder.message || "",
              })
            )
          : previous.reminders,
    }));

    setHasInitializedReminderDefaults(true);
  }, [initialData]);

  /* =====================================================
     APPLY GLOBAL SETTINGS TO NEW PAYMENT
  ===================================================== */

  useEffect(() => {
    if (isEditMode) {
      return;
    }

    if (
      isReminderLoading ||
      !paymentReminderSettings
    ) {
      return;
    }

    if (hasInitializedReminderDefaults) {
      return;
    }

    const defaultReminders: PaymentReminderFormData[] =
      [];

    if (
      paymentReminderSettings.before_due_enabled
    ) {
      defaultReminders.push(
        createReminderFromSettings(
          "before",
          paymentReminderSettings
        )
      );
    }

    if (
      paymentReminderSettings.due_day_enabled
    ) {
      defaultReminders.push(
        createReminderFromSettings(
          "due_day",
          paymentReminderSettings
        )
      );
    }

    if (
      paymentReminderSettings.after_due_enabled
    ) {
      defaultReminders.push(
        createReminderFromSettings(
          "after",
          paymentReminderSettings
        )
      );
    }

    setFormData((previous) => ({
      ...previous,
      reminders: defaultReminders,
    }));

    setHasInitializedReminderDefaults(true);
  }, [
    isEditMode,
    isReminderLoading,
    paymentReminderSettings,
    hasInitializedReminderDefaults,
  ]);

  /* =====================================================
     INPUT CHANGE
  ===================================================== */

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError(null);
  };

  /* =====================================================
     CREATE DEFAULT REMINDERS
  ===================================================== */

  const getSettingsDefaultReminders =
    (): PaymentReminderFormData[] => {
      if (!paymentReminderSettings) {
        return [];
      }

      const reminders: PaymentReminderFormData[] =
        [];

      if (
        paymentReminderSettings.before_due_enabled
      ) {
        reminders.push(
          createReminderFromSettings(
            "before",
            paymentReminderSettings
          )
        );
      }

      if (
        paymentReminderSettings.due_day_enabled
      ) {
        reminders.push(
          createReminderFromSettings(
            "due_day",
            paymentReminderSettings
          )
        );
      }

      if (
        paymentReminderSettings.after_due_enabled
      ) {
        reminders.push(
          createReminderFromSettings(
            "after",
            paymentReminderSettings
          )
        );
      }

      return reminders;
    };

  /* =====================================================
     REMINDER TOGGLE
  ===================================================== */

  const handleReminderToggle = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const enabled = event.target.checked;

    setFormData((previous) => ({
      ...previous,
      enable_reminders: enabled,

      reminders: enabled
        ? previous.reminders.length > 0
          ? previous.reminders
          : getSettingsDefaultReminders()
        : [],
    }));

    setValidationError(null);
  };

  /* =====================================================
     ADD REMINDER
  ===================================================== */

  const handleAddReminder = () => {
    if (formData.reminders.length >= 3) {
      setValidationError(
        "A maximum of 3 reminders can be configured."
      );
      return;
    }

    const existingTypes =
      formData.reminders.map(
        (reminder) => reminder.reminder_type
      );

    const availableType =
      REMINDER_TYPES.find(
        (type) => !existingTypes.includes(type)
      );

    if (!availableType) {
      setValidationError(
        "All reminder types are already configured."
      );
      return;
    }

    const newReminder =
      paymentReminderSettings
        ? createReminderFromSettings(
            availableType,
            paymentReminderSettings
          )
        : {
            reminder_type: availableType,
            enabled: true,
            days_offset:
              availableType === "due_day"
                ? "0"
                : "1",
            message:
              getDefaultReminderMessage(
                availableType
              ),
          };

    setFormData((previous) => ({
      ...previous,
      reminders: [
        ...previous.reminders,
        newReminder,
      ],
    }));

    setValidationError(null);
  };

  /* =====================================================
     UPDATE REMINDER
  ===================================================== */

  const handleReminderChange = (
    index: number,
    field: keyof PaymentReminderFormData,
    value: string | boolean
  ) => {
    setFormData((previous) => {
      const reminders = [
        ...previous.reminders,
      ];

      if (!reminders[index]) {
        return previous;
      }

      reminders[index] = {
        ...reminders[index],
        [field]: value,
      };

      return {
        ...previous,
        reminders,
      };
    });

    setValidationError(null);
  };

  /* =====================================================
     REMOVE REMINDER
  ===================================================== */

  const handleRemoveReminder = (
    index: number
  ) => {
    setFormData((previous) => ({
      ...previous,
      reminders: previous.reminders.filter(
        (_, reminderIndex) =>
          reminderIndex !== index
      ),
    }));

    setValidationError(null);
  };

  /* =====================================================
     REMINDER TYPE CHANGE
  ===================================================== */

  const handleReminderTypeChange = (
    index: number,
    type: PaymentReminderType
  ) => {
    setFormData((previous) => {
      const reminders = [
        ...previous.reminders,
      ];

      if (!reminders[index]) {
        return previous;
      }

      const settingsDays =
        paymentReminderSettings
          ? type === "before"
            ? paymentReminderSettings.before_due_days
            : type === "after"
              ? paymentReminderSettings.after_due_days
              : 0
          : type === "due_day"
            ? 0
            : 1;

      reminders[index] = {
        ...reminders[index],
        reminder_type: type,
        days_offset: String(settingsDays),
        message: getDefaultReminderMessage(type),
      };

      return {
        ...previous,
        reminders,
      };
    });

    setValidationError(null);
  };

  /* =====================================================
     VALIDATE FORM
  ===================================================== */

  const validateForm = (): boolean => {
    if (!formData.client_id) {
      setValidationError("Client is required.");
      return false;
    }

    if (!formData.payment_month) {
      setValidationError(
        "Payment month is required."
      );
      return false;
    }

    if (!formData.amount) {
      setValidationError(
        "Payment amount is required."
      );
      return false;
    }

    if (!formData.due_date) {
      setValidationError("Due date is required.");
      return false;
    }

    const amount = Number(formData.amount);

    if (
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      setValidationError(
        "Payment amount must be a valid non-negative number."
      );
      return false;
    }

    if (!formData.enable_reminders) {
      return true;
    }

    if (formData.reminders.length === 0) {
      setValidationError(
        "At least one reminder is required when reminders are enabled."
      );
      return false;
    }

    if (formData.reminders.length > 3) {
      setValidationError(
        "A maximum of 3 reminders can be configured."
      );
      return false;
    }

    const reminderTypes =
      formData.reminders.map(
        (reminder) => reminder.reminder_type
      );

    if (
      new Set(reminderTypes).size !==
      reminderTypes.length
    ) {
      setValidationError(
        "Each reminder type can only be configured once."
      );
      return false;
    }

    for (
      let index = 0;
      index < formData.reminders.length;
      index++
    ) {
      const reminder =
        formData.reminders[index];

      if (!reminder.message.trim()) {
        setValidationError(
          `Reminder ${index + 1} message cannot be empty.`
        );
        return false;
      }

      if (
        reminder.message.trim().length > 5000
      ) {
        setValidationError(
          `Reminder ${index + 1} message cannot exceed 5000 characters.`
        );
        return false;
      }

      if (
        reminder.reminder_type === "before" ||
        reminder.reminder_type === "after"
      ) {
        if (!reminder.days_offset) {
          setValidationError(
            `Reminder ${index + 1} days are required.`
          );
          return false;
        }

        const days = Number(
          reminder.days_offset
        );

        if (
          !Number.isFinite(days) ||
          !Number.isInteger(days) ||
          days < 1
        ) {
          setValidationError(
            reminder.reminder_type === "before"
              ? "Before reminder must be at least 1 day before."
              : "After reminder must be at least 1 day after."
          );
          return false;
        }
      }

      if (
        reminder.reminder_type === "due_day"
      ) {
        if (
          reminder.days_offset !== "" &&
          Number(reminder.days_offset) !== 0
        ) {
          setValidationError(
            "Due day reminder offset must be 0."
          );
          return false;
        }
      }
    }

    return true;
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    setValidationError(null);

    if (!validateForm()) {
      return;
    }

    const amount = Number(formData.amount);

    const reminders =
      formData.enable_reminders
        ? formData.reminders.map(
            (reminder) => ({
              reminder_type:
                reminder.reminder_type,

              enabled: reminder.enabled,

              days_offset:
                reminder.reminder_type === "due_day"
                  ? 0
                  : Number(reminder.days_offset),

              message: reminder.message.trim(),
            })
          )
        : undefined;

    /* EDIT */

    if (props.mode === "edit") {
      const payload: UpdatePaymentPayload = {
        payment_month: formData.payment_month,
        amount,
        due_date: formData.due_date,
        status: formData.status,
        enable_reminders:
          formData.enable_reminders,
        reminders,
      };

      props.onSubmit?.(payload);

      return;
    }

    /* CREATE */

    const payload: CreatePaymentPayload = {
      client_id: Number(formData.client_id),
      payment_month: formData.payment_month,
      amount,
      due_date: formData.due_date,
      status: formData.status,
      enable_reminders:
        formData.enable_reminders,
      reminders,
    };

    props.onSubmit?.(payload);
  };

  /* =====================================================
     AVAILABLE REMINDER TYPES
  ===================================================== */

  const selectedReminderTypes =
    formData.reminders.map(
      (reminder) => reminder.reminder_type
    );

  const canAddReminder =
    formData.reminders.length < 3 &&
    REMINDER_TYPES.some(
      (type) =>
        !selectedReminderTypes.includes(type)
    );

  /* =====================================================
     RENDER
  ===================================================== */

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
                <CreditCard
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
                  ? "Edit Payment"
                  : "Add New Payment"}
              </h2>

              <p className="mt-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
                {isEditMode
                  ? "Update payment details, payment status and reminder configuration."
                  : "Create a client payment record and configure automatic payment reminders."}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close form"
              disabled={isLoading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-all duration-200 hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={17} />
            </button>

          </div>
        </div>

        {/* ERROR */}

        {(validationError || error) && (
          <div className="mx-4 mt-3 flex shrink-0 items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[10px] font-medium leading-relaxed text-red-600 sm:mx-6 sm:text-xs">
            <Info
              size={15}
              className="mt-0.5 shrink-0"
            />

            <span>
              {validationError || error}
            </span>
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

              {/* PAYMENT INFORMATION */}

              <FormSection
                title="Payment Information"
                description="Select the client and enter the payment details."
                icon={<CreditCard size={15} />}
              >
                <div className="grid grid-cols-1 gap-3">

                  <FormField
                    label="Client"
                    name="client_id"
                    type="select"
                    value={formData.client_id}
                    onChange={handleChange}
                    icon={<UserRound size={16} />}
                    disabled={
                      isLoading || isEditMode
                    }
                  >
                    <option value="">
                      Select client
                    </option>

                    {clients.map((client) => (
                      <option
                        key={client.id}
                        value={client.id}
                      >
                        {client.name}
                      </option>
                    ))}
                  </FormField>

                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <FormField
                    label="Payment month"
                    name="payment_month"
                    type="month"
                    value={formData.payment_month}
                    onChange={handleChange}
                    icon={<CalendarRange size={16} />}
                    disabled={isLoading}
                  />

                  <FormField
                    label="Payment status"
                    name="status"
                    type="select"
                    value={formData.status}
                    onChange={handleChange}
                    icon={<CheckCircle2 size={16} />}
                    disabled={isLoading}
                  >
                    <option value="due">
                      Due
                    </option>

                    <option value="paid">
                      Paid
                    </option>

                    <option value="overdue">
                      Overdue
                    </option>
                  </FormField>

                  <FormField
                    label="Payment amount"
                    name="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="50000.00"
                    value={formData.amount}
                    onChange={handleChange}
                    icon={<IndianRupee size={16} />}
                    disabled={isLoading}
                  />

                  <FormField
                    label="Due date"
                    name="due_date"
                    type="date"
                    value={formData.due_date}
                    onChange={handleChange}
                    icon={<CalendarDays size={16} />}
                    disabled={isLoading}
                  />

                </div>
              </FormSection>

              {/* PAYMENT REMINDERS */}

              <FormSection
                title="Payment Reminders"
                description="Manage automatic reminders for this payment."
                icon={<Bell size={15} />}
              >

                <div className="flex items-center justify-between gap-4 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 p-3.5">

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm">
                      {formData.enable_reminders ? (
                        <BellRing size={17} />
                      ) : (
                        <Bell size={17} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-slate-700">
                        Enable payment reminders
                      </p>

                      <p className="mt-1 text-[9px] leading-relaxed text-slate-500">
                        Automatically notify the client about payment due dates.
                      </p>
                    </div>

                  </div>

                  <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={formData.enable_reminders}
                      onChange={handleReminderToggle}
                      disabled={
                        isLoading ||
                        isReminderLoading
                      }
                      className="peer sr-only"
                    />

                    <div className="h-5 w-9 rounded-full bg-slate-300 transition peer-checked:bg-[#2E3192] peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#2E3192]/20 peer-disabled:cursor-not-allowed peer-disabled:opacity-50">
                      <div className="h-5 w-5 rounded-full border border-slate-200 bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
                    </div>
                  </label>

                </div>

                {isReminderLoading && !isEditMode && (
                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[10px] font-medium text-slate-500">
                    <LoaderCircle
                      size={13}
                      className="animate-spin text-[#2E3192]"
                    />
                    Loading reminder settings...
                  </div>
                )}

                {/* REMINDER CONFIGURATION */}

                {formData.enable_reminders && (
                  <div className="space-y-3">

                    <div className="flex items-center justify-between gap-3">

                      <div className="flex min-w-0 items-center gap-2.5">

                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                          <Settings2 size={15} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-slate-800">
                            Reminder configuration
                          </p>

                          <p className="mt-0.5 text-[9px] text-slate-400">
                            Configure up to 3 reminders.
                          </p>
                        </div>

                      </div>

                      {canAddReminder && (
                        <button
                          type="button"
                          onClick={handleAddReminder}
                          disabled={
                            isLoading ||
                            isReminderLoading
                          }
                          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-indigo-100 bg-white px-3 text-[10px] font-semibold text-[#2E3192] shadow-sm transition-all hover:border-indigo-300 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Plus size={14} />
                          Add reminder
                        </button>
                      )}

                    </div>

                    {/* REMINDER CARDS */}

                    {formData.reminders.map(
                      (reminder, index) => (
                        <div
                          key={`${reminder.reminder_type}-${index}`}
                          className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4"
                        >

                          {/* CARD HEADER */}

                          <div className="flex items-start justify-between gap-3">

                            <div className="flex min-w-0 items-center gap-2.5">

                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                                <BellRing size={15} />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[11px] font-bold text-slate-800">
                                  Reminder {index + 1}
                                </p>

                                <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400">
                                  {
                                    reminderDescriptions[
                                      reminder.reminder_type
                                    ]
                                  }
                                </p>
                              </div>

                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveReminder(index)
                              }
                              disabled={isLoading}
                              aria-label="Remove reminder"
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-all hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Trash2 size={14} />
                            </button>

                          </div>

                          {/* TYPE + DAYS */}

                          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

                            <FormField
                              label="Reminder type"
                              name={`reminder-${index}-type`}
                              type="select"
                              value={reminder.reminder_type}
                              onChange={(event) =>
                                handleReminderTypeChange(
                                  index,
                                  event.target.value as PaymentReminderType
                                )
                              }
                              icon={<Clock3 size={16} />}
                              disabled={isLoading}
                            >
                              {REMINDER_TYPES.map(
                                (type) => {
                                  const isUsedByOther =
                                    selectedReminderTypes.includes(
                                      type
                                    ) &&
                                    type !==
                                      reminder.reminder_type;

                                  return (
                                    <option
                                      key={type}
                                      value={type}
                                      disabled={isUsedByOther}
                                    >
                                      {reminderLabels[type]}
                                    </option>
                                  );
                                }
                              )}
                            </FormField>

                            <FormField
                              label={
                                reminder.reminder_type === "due_day"
                                  ? "Days offset"
                                  : reminder.reminder_type === "before"
                                    ? "Days before"
                                    : "Days after"
                              }
                              name={`reminder-${index}-days`}
                              type="number"
                              min={
                                reminder.reminder_type === "due_day"
                                  ? "0"
                                  : "1"
                              }
                              step="1"
                              value={
                                reminder.reminder_type === "due_day"
                                  ? "0"
                                  : reminder.days_offset
                              }
                              onChange={(event) =>
                                handleReminderChange(
                                  index,
                                  "days_offset",
                                  event.target.value
                                )
                              }
                              icon={<CalendarDays size={16} />}
                              disabled={
                                isLoading ||
                                reminder.reminder_type === "due_day"
                              }
                            />

                          </div>

                          {/* MESSAGE */}

                          <div className="mt-4">

                            <div className="mb-2 flex items-center justify-between gap-3">

                              <FormLabel>
                                Reminder message
                              </FormLabel>

                              <label className="flex cursor-pointer items-center gap-2">

                                <input
                                  type="checkbox"
                                  checked={reminder.enabled}
                                  onChange={(event) =>
                                    handleReminderChange(
                                      index,
                                      "enabled",
                                      event.target.checked
                                    )
                                  }
                                  disabled={isLoading}
                                  className="h-3.5 w-3.5 rounded border-slate-300 text-[#2E3192] accent-[#2E3192] focus:ring-[#2E3192]/20"
                                />

                                <span className="text-[9px] font-medium text-slate-500">
                                  Enabled
                                </span>

                              </label>

                            </div>

                            <div className="group relative">

                              <div className="pointer-events-none absolute left-3 top-3 text-slate-400 transition-colors group-focus-within:text-[#2E3192]">
                                <MessageSquare size={15} />
                              </div>

                              <textarea
                                value={reminder.message}
                                onChange={(event) =>
                                  handleReminderChange(
                                    index,
                                    "message",
                                    event.target.value
                                  )
                                }
                                placeholder="Enter reminder message..."
                                rows={3}
                                maxLength={5000}
                                disabled={isLoading}
                                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 pl-10 text-[10px] font-medium leading-relaxed text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60"
                              />

                            </div>

                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">

                              <p className="text-[9px] leading-relaxed text-slate-400">
                                You can use{" "}
                                <span className="font-semibold text-slate-600">
                                  {"{{days}}"}
                                </span>{" "}
                                for the reminder day value.
                              </p>

                              <span className="shrink-0 text-[9px] font-medium text-slate-400">
                                {reminder.message.length}/5000
                              </span>

                            </div>

                          </div>

                        </div>
                      )
                    )}

                    {/* EMPTY REMINDER */}

                    {formData.reminders.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/30 px-4 py-7 text-center">

                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">
                          <Bell size={18} />
                        </div>

                        <p className="mt-3 text-[11px] font-semibold text-slate-700">
                          No reminders configured
                        </p>

                        <p className="mt-1 text-[9px] leading-relaxed text-slate-400">
                          Add at least one reminder to enable payment reminders.
                        </p>

                        {canAddReminder && (
                          <button
                            type="button"
                            onClick={handleAddReminder}
                            disabled={
                              isLoading ||
                              isReminderLoading
                            }
                            className="mt-3 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-4 text-[10px] font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Plus size={14} />
                            Add reminder
                          </button>
                        )}

                      </div>
                    )}

                  </div>
                )}

              </FormSection>

              {/* INFORMATION */}

              <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  <Info size={16} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                    {isEditMode
                      ? "Payment information"
                      : "Payment setup"}
                  </p>

                  <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
                    {isEditMode
                      ? "Update the payment details and reminder configuration as required."
                      : "Payment reminders can be configured before, on, or after the due date. Review all payment details before saving."}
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
                onClick={onClose}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  isLoading ||
                  (!isEditMode && isReminderLoading)
                }
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                    Saving...
                  </>
                ) : (
                  isEditMode
                    ? "Update Payment"
                    : "Create Payment"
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
  name: string;
  value: string;
  placeholder?: string;
  type?: string;
  min?: string;
  step?: string;
  icon?: ReactNode;
  disabled?: boolean;
  children?: ReactNode;
  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
}


/* =========================================================
   CUSTOM FORM FIELD
========================================================= */

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  type?: string;
  min?: string;
  step?: string;
  icon?: ReactNode;
  disabled?: boolean;
  children?: ReactNode;
  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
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
  icon,
  disabled = false,
  children,
  onChange,
}: FormFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [calendarDate, setCalendarDate] = useState(() => {
    if (value) {
      const parts = value.split("-").map(Number);

      if (parts.length >= 2) {
        return new Date(
          parts[0],
          parts[1] - 1,
          type === "date" ? parts[2] || 1 : 1
        );
      }
    }

    return new Date();
  });

  const isSelect = type === "select";
  const isDate = type === "date";
  const isMonth = type === "month";
  const isCalendar = isDate || isMonth;

  const emitChange = (nextValue: string) => {
    onChange({
      target: {
        name,
        value: nextValue,
      },
    } as ChangeEvent<HTMLInputElement | HTMLSelectElement>);

    setIsOpen(false);
  };

  /* =========================
     SELECT OPTIONS
  ========================= */

  const options = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => {
      const option = child as ReactElement<{
        value: string;
        disabled?: boolean;
        children?: ReactNode;
      }>;

      return {
        value: String(option.props.value),
        label: option.props.children,
        disabled: option.props.disabled ?? false,
      };
    });

  const selectedOption = options.find(
    (option) => option.value === value
  );

  /* =========================
     CALENDAR HELPERS
  ========================= */

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const selectedDate = value
    ? (() => {
        const parts = value.split("-").map(Number);

        return new Date(
          parts[0],
          parts[1] - 1,
          isDate ? parts[2] : 1
        );
      })()
    : null;

  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth();

  const firstDay = new Date(
    calendarYear,
    calendarMonth,
    1
  ).getDay();

  const daysInMonth = new Date(
    calendarYear,
    calendarMonth + 1,
    0
  ).getDate();

  const calendarDays = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  const formatDateValue = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const formatMonthValue = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
  };

  const displayValue = () => {
    if (!value) {
      return isDate ? "Select due date" : "Select payment month";
    }

    if (isDate) {
      const parts = value.split("-").map(Number);

      return new Date(
        parts[0],
        parts[1] - 1,
        parts[2]
      ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }

    const parts = value.split("-").map(Number);

    return new Date(
      parts[0],
      parts[1] - 1,
      1
    ).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  };

  const changeCalendarMonth = (direction: number) => {
    setCalendarDate(
      new Date(
        calendarYear,
        calendarMonth + direction,
        1
      )
    );
  };

  const changeCalendarYear = (direction: number) => {
    setCalendarDate(
      new Date(
        calendarYear + direction,
        calendarMonth,
        1
      )
    );
  };

  const selectDate = (day: number) => {
    const selected = new Date(
      calendarYear,
      calendarMonth,
      day
    );

    emitChange(formatDateValue(selected));
  };

  const selectMonth = (month: number) => {
    const selected = new Date(
      calendarYear,
      month,
      1
    );

    emitChange(formatMonthValue(selected));
  };

  const selectToday = () => {
    const today = new Date();

    setCalendarDate(today);

    emitChange(
      isDate
        ? formatDateValue(today)
        : formatMonthValue(today)
    );
  };

  const openCalendar = () => {
    if (value) {
      const parts = value.split("-").map(Number);

      setCalendarDate(
        new Date(
          parts[0],
          parts[1] - 1,
          1
        )
      );
    } else {
      setCalendarDate(new Date());
    }

    setIsOpen((previous) => !previous);
  };

  /* =========================
     RENDER
  ========================= */

  return (
    <div className="min-w-0">
      <FormLabel>{label}</FormLabel>

      <div className="group relative mt-1.5">

        {/* LEFT ICON */}

        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 z-[2] flex -translate-y-1/2 items-center justify-center text-slate-400 transition-colors duration-200 group-focus-within:text-[#2E3192]">
            {icon}
          </div>
        )}

        {/* CUSTOM SELECT */}

        {isSelect && (
          <div className="relative">
            <button
              type="button"
              disabled={disabled}
              onClick={() => setIsOpen((previous) => !previous)}
              className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-slate-50/70 text-left text-[11px] font-medium outline-none transition-all duration-200 ${
                isOpen
                  ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                  : "border-slate-200 hover:border-indigo-200"
              } disabled:cursor-not-allowed disabled:opacity-60 ${
                icon ? "pl-10 pr-3" : "px-3"
              }`}
            >
              <span
                className={`min-w-0 truncate ${
                  selectedOption
                    ? "text-slate-700"
                    : "text-slate-400"
                }`}
              >
                {selectedOption?.label || "Select an option"}
              </span>

              <ChevronDown
                size={15}
                className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#2E3192]" : ""
                }`}
              />
            </button>

            {isOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close dropdown"
                  className="fixed inset-0 z-30 cursor-default"
                  onClick={() => setIsOpen(false)}
                />

                <div className="absolute left-0 right-0 top-[calc(100%+7px)] z-40 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_35px_rgba(15,23,42,0.14)]">
                  {options.map((option) => {
                    const isSelected = value === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={option.disabled}
                        onClick={() => emitChange(option.value)}
                        className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[11px] font-medium transition-all ${
                          isSelected
                            ? "bg-indigo-50 text-[#2E3192]"
                            : "text-slate-600 hover:bg-slate-50 hover:text-[#2E3192]"
                        } disabled:cursor-not-allowed disabled:opacity-35`}
                      >
                        <span className="min-w-0 truncate">
                          {option.label}
                        </span>

                        {isSelected && (
                          <Check
                            size={15}
                            className="shrink-0 text-[#2E3192]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* CUSTOM DATE / MONTH PICKER */}

        {isCalendar && (
          <div className="relative">
            <button
              type="button"
              disabled={disabled}
              onClick={openCalendar}
              className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-slate-50/70 text-left text-[11px] font-medium outline-none transition-all duration-200 ${
                isOpen
                  ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                  : "border-slate-200 hover:border-indigo-200"
              } disabled:cursor-not-allowed disabled:opacity-60 ${
                icon ? "pl-10 pr-3" : "px-3"
              }`}
            >
              <span
                className={`min-w-0 truncate ${
                  value ? "text-slate-700" : "text-slate-400"
                }`}
              >
                {displayValue()}
              </span>

              <ChevronDown
                size={15}
                className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#2E3192]" : ""
                }`}
              />
            </button>

            {isOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close calendar"
                  className="fixed inset-0 z-30 cursor-default"
                  onClick={() => setIsOpen(false)}
                />

                <div className="absolute left-0 top-[calc(100%+7px)] z-40 w-full min-w-[270px] max-w-[340px] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_15px_40px_rgba(15,23,42,0.16)] sm:p-4">

                  {/* CALENDAR HEADER */}

                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                        {isDate ? (
                          <CalendarDays size={16} />
                        ) : (
                          <CalendarRange size={16} />
                        )}
                      </div>

                      <div>
                        <p className="text-[11px] font-bold text-slate-800">
                          {isDate ? "Select date" : "Select month"}
                        </p>

                        <p className="text-[9px] text-slate-400">
                          {isDate
                            ? "Choose a payment due date"
                            : "Choose a payment month"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          isDate
                            ? changeCalendarMonth(-1)
                            : changeCalendarYear(-1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                      >
                        <ChevronLeft size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          isDate
                            ? changeCalendarMonth(1)
                            : changeCalendarYear(1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>

                  {/* MONTH / YEAR TITLE */}

                  <div className="mb-3 rounded-xl bg-indigo-50/70 px-3 py-2.5 text-center">
                    <p className="text-xs font-bold text-[#2E3192]">
                      {isDate
                        ? `${monthNames[calendarMonth]} ${calendarYear}`
                        : calendarYear}
                    </p>
                  </div>

                  {/* DATE GRID */}

                  {isDate && (
                    <>
                      <div className="mb-2 grid grid-cols-7 gap-1">
                        {weekdays.map((day) => (
                          <div
                            key={day}
                            className="py-1 text-center text-[9px] font-bold text-slate-400"
                          >
                            {day}
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((day, index) => {
                          if (!day) {
                            return (
                              <div key={`empty-${index}`} />
                            );
                          }

                          const isSelected =
                            selectedDate?.getFullYear() === calendarYear &&
                            selectedDate?.getMonth() === calendarMonth &&
                            selectedDate?.getDate() === day;

                          const today = new Date();

                          const isToday =
                            today.getFullYear() === calendarYear &&
                            today.getMonth() === calendarMonth &&
                            today.getDate() === day;

                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => selectDate(day)}
                              className={`flex aspect-square items-center justify-center rounded-lg text-[10px] font-semibold transition-all ${
                                isSelected
                                  ? "bg-gradient-to-br from-[#2E3192] to-[#4144B5] text-white shadow-md shadow-indigo-200"
                                  : isToday
                                    ? "border border-indigo-200 bg-indigo-50 text-[#2E3192]"
                                    : "text-slate-600 hover:bg-indigo-50 hover:text-[#2E3192]"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {/* MONTH GRID */}

                  {isMonth && (
                    <div className="grid grid-cols-3 gap-2">
                      {monthNames.map((month, index) => {
                        const isSelected =
                          selectedDate?.getFullYear() === calendarYear &&
                          selectedDate?.getMonth() === index;

                        return (
                          <button
                            key={month}
                            type="button"
                            onClick={() => selectMonth(index)}
                            className={`flex h-10 items-center justify-center rounded-xl text-[10px] font-semibold transition-all ${
                              isSelected
                                ? "bg-gradient-to-br from-[#2E3192] to-[#4144B5] text-white shadow-md shadow-indigo-200"
                                : "border border-slate-100 bg-slate-50 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                            }`}
                          >
                            {month.slice(0, 3)}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* CALENDAR FOOTER */}

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => emitChange("")}
                      className="rounded-lg px-2.5 py-2 text-[10px] font-semibold text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                    >
                      Clear
                    </button>

                    <button
                      type="button"
                      onClick={selectToday}
                      className="rounded-lg bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-[#2E3192] transition hover:bg-indigo-100"
                    >
                      {isDate ? "Today" : "Current month"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* NORMAL INPUT */}

        {!isSelect && !isCalendar && (
          <input
            type={type}
            name={name}
            value={value}
            placeholder={placeholder}
            min={min}
            step={step}
            onChange={onChange as (
              event: ChangeEvent<HTMLInputElement>
            ) => void}
            disabled={disabled}
            className={`h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
              icon ? "pl-10 pr-3" : "px-3"
            }`}
          />
        )}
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
