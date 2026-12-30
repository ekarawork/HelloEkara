
"use client";

import {
  CalendarDays,
  UserRound,
  Wallet,
  CreditCard,
  Bell,
  CheckCircle2,
  Clock3,
  AlertCircle,
  CalendarRange,
  Hash,
  User,
  FileText,
  ShieldCheck,
  BellRing,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  Payment,
  PaymentReminderType,
} from "@/src/types/admin/payment.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface PaymentDetailsProps {
  payment: Payment;
}

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (
  date: string | null | undefined
): string => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (
  date: string | null | undefined
): string => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (
  value: number | string | null | undefined
): string => {
  const amount = Number(value || 0);

  if (Number.isNaN(amount)) {
    return "₹0";
  }

  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const getClientInitials = (
  name: string
): string => {
  const words = name
    .split(/\s+/)
    .filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
};

const getReminderLabel = (
  reminderType: PaymentReminderType
): string => {
  switch (reminderType) {
    case "before":
      return "Before due date";

    case "due_day":
      return "Due day";

    case "after":
      return "After due date";

    default:
      return "Reminder";
  }
};

const getStatusLabel = (
  status: Payment["status"]
): string => {
  switch (status) {
    case "paid":
      return "Paid";

    case "overdue":
      return "Overdue";

    case "due":
      return "Due";

    default:
      return status;
  }
};

/* =========================================================
   STATUS CONFIG
========================================================= */

function PaymentStatusBadge({
  status,
}: {
  status: Payment["status"];
}) {
  const config = {
    paid: {
      label: "Paid",
      className:
        "border-emerald-100 bg-emerald-50 text-emerald-600",
      icon: CheckCircle2,
    },

    due: {
      label: "Due",
      className:
        "border-amber-100 bg-amber-50 text-amber-600",
      icon: Clock3,
    },

    overdue: {
      label: "Overdue",
      className:
        "border-red-100 bg-red-50 text-red-600",
      icon: AlertCircle,
    },
  } as const;

  const current = config[status];
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${current.className}`}
    >
      <Icon size={12} strokeWidth={2} />
      {current.label}
    </span>
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentDetails({
  payment,
}: PaymentDetailsProps) {
  const clientName =
    payment.client?.name?.trim() ||
    "Unknown Client";

  const reminderCount =
    payment.reminders?.length || 0;

  return (
    <div
      className={`${poppins.className} space-y-5`}
    >
      {/* =====================================================
          PAYMENT OVERVIEW
      ===================================================== */}

      <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-blue-50/70 p-4 sm:p-5">

        <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-indigo-100/50 blur-2xl" />

        <div className="relative flex flex-wrap items-center gap-3">

          {/* AVATAR */}

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-sm font-bold text-[#2E3192] shadow-sm sm:h-14 sm:w-14">
            {getClientInitials(clientName)}
          </div>

          {/* CLIENT */}

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-indigo-400">
              Client payment
            </p>

            <h3 className="mt-1 truncate text-sm font-bold text-slate-900 sm:text-base">
              {clientName}
            </h3>

            <p className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
              <CalendarRange size={12} />

              Payment for{" "}
              {formatDate(payment.payment_month)}
            </p>
          </div>

          {/* STATUS */}

          <div className="ml-auto">
            <PaymentStatusBadge
              status={payment.status}
            />
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-1 gap-3 border-t border-indigo-100/80 pt-4 sm:grid-cols-2">

          <div>
            <p className="text-[9px] font-medium text-slate-400">
              Payment amount
            </p>

            <p className="mt-1 text-xl font-bold tracking-tight text-[#2E3192] sm:text-2xl">
              {formatCurrency(payment.amount)}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-[9px] font-medium text-slate-400">
              Due date
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-800">
              {formatDate(payment.due_date)}
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================
          PAYMENT INFORMATION
      ===================================================== */}

      <DetailSection
        title="Payment Information"
        description="Basic details of this payment record."
        icon={<CreditCard size={16} />}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <DetailItem
            icon={<UserRound size={15} />}
            label="Client"
            value={clientName}
          />

          <DetailItem
            icon={<CalendarRange size={15} />}
            label="Payment month"
            value={formatDate(payment.payment_month)}
          />

          <DetailItem
            icon={<Wallet size={15} />}
            label="Payment amount"
            value={formatCurrency(payment.amount)}
            highlight
          />

          <DetailItem
            icon={<CalendarDays size={15} />}
            label="Due date"
            value={formatDate(payment.due_date)}
          />

          <DetailItem
            icon={<Hash size={15} />}
            label="Payment ID"
            value={payment.uuid || "Not available"}
          />

          <DetailItem
            icon={<ShieldCheck size={15} />}
            label="Payment status"
            value={getStatusLabel(payment.status)}
          />

          <DetailItem
            icon={<CheckCircle2 size={15} />}
            label="Paid at"
            value={
              payment.paid_at
                ? formatDateTime(payment.paid_at)
                : "Not paid"
            }
          />
        </div>
      </DetailSection>

      {/* =====================================================
          PAYMENT SUMMARY
      ===================================================== */}

      <DetailSection
        title="Payment Summary"
        description="Quick overview of payment and reminder status."
        icon={<Wallet size={16} />}
      >
        <div className="grid grid-cols-2 gap-3">

          <MetricCard
            icon={<Wallet size={16} />}
            label="Payment Amount"
            value={formatCurrency(payment.amount)}
            iconClass="bg-indigo-50 text-[#2E3192]"
          />

          <MetricCard
            icon={<CalendarDays size={16} />}
            label="Due Date"
            value={formatDate(payment.due_date)}
            iconClass="bg-amber-50 text-amber-600"
          />

          <MetricCard
            icon={<CreditCard size={16} />}
            label="Payment Status"
            value={getStatusLabel(payment.status)}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <MetricCard
            icon={<BellRing size={16} />}
            label="Reminders"
            value={
              payment.enable_reminders
                ? "Enabled"
                : "Disabled"
            }
            iconClass="bg-blue-50 text-blue-600"
          />
        </div>
      </DetailSection>

      {/* =====================================================
          REMINDER INFORMATION
      ===================================================== */}

      <DetailSection
        title="Reminder Information"
        description="Configured automatic payment notifications."
        icon={<Bell size={16} />}
        rightContent={
          <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[9px] font-semibold text-[#2E3192]">
            {reminderCount} Configured
          </span>
        }
      >
        {payment.enable_reminders &&
        payment.reminders &&
        payment.reminders.length > 0 ? (
          <div className="space-y-3">
            {payment.reminders.map(
              (reminder, index) => (
                <div
                  key={
                    reminder.uuid ||
                    reminder.id
                  }
                  className="rounded-xl border border-slate-200/80 bg-white p-3.5 transition-all duration-200 hover:border-indigo-200 hover:shadow-sm sm:p-4"
                >
                  {/* REMINDER HEADER */}

                  <div className="flex items-start gap-3">

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                      <BellRing size={16} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[11px] font-bold text-slate-800">
                          {getReminderLabel(
                            reminder.reminder_type
                          )}
                        </p>

                        <span
                          className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold ${
                            reminder.enabled
                              ? "border-emerald-100 bg-emerald-50 text-emerald-600"
                              : "border-slate-200 bg-slate-50 text-slate-400"
                          }`}
                        >
                          {reminder.enabled
                            ? "Enabled"
                            : "Disabled"}
                        </span>
                      </div>

                      <p className="mt-1 text-[9px] text-slate-400">
                        Reminder {index + 1}
                      </p>
                    </div>
                  </div>

                  {/* OFFSET */}

                  {reminder.days_offset !== null &&
                    reminder.days_offset !== undefined && (
                      <div className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                        <Clock3
                          size={13}
                          className="shrink-0 text-[#2E3192]"
                        />

                        <p className="text-[10px] font-medium text-slate-600">
                          {reminder.reminder_type === "before"
                            ? `${reminder.days_offset} day${
                                reminder.days_offset === 1
                                  ? ""
                                  : "s"
                              } before due date`
                            : reminder.reminder_type === "after"
                              ? `${reminder.days_offset} day${
                                  reminder.days_offset === 1
                                    ? ""
                                    : "s"
                                } after due date`
                              : "On the due date"}
                        </p>
                      </div>
                    )}

                  {/* MESSAGE */}

                  <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <div className="mb-1.5 flex items-center gap-1.5">
                      <FileText
                        size={12}
                        className="text-slate-400"
                      />

                      <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                        Reminder message
                      </p>
                    </div>

                    <p className="break-words text-[10px] leading-relaxed text-slate-600">
                      {reminder.message ||
                        "No reminder message configured."}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/30 px-4 py-7 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">
              <Bell size={18} />
            </div>

            <p className="mt-3 text-[11px] font-semibold text-slate-700">
              No reminders configured
            </p>

            <p className="mt-1 text-[9px] leading-relaxed text-slate-400">
              {payment.enable_reminders
                ? "No payment reminders have been added yet."
                : "Payment reminders are currently disabled."}
            </p>
          </div>
        )}
      </DetailSection>

      {/* =====================================================
          REMINDER SETTINGS
      ===================================================== */}

      <DetailSection
        title="Reminder Settings"
        description="Current reminder configuration."
        icon={<Settings2Icon />}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailItem
            icon={<Bell size={15} />}
            label="Reminder system"
            value={
              payment.enable_reminders
                ? "Enabled"
                : "Disabled"
            }
          />

          <DetailItem
            icon={<BellRing size={15} />}
            label="Configured reminders"
            value={`${reminderCount}`}
          />
        </div>
      </DetailSection>

      {/* =====================================================
          RECORD INFORMATION
      ===================================================== */}

      <DetailSection
        title="Record Information"
        description="Creation and last update details."
        icon={<FileText size={16} />}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          {payment.creator && (
            <DetailItem
              icon={<User size={15} />}
              label="Created by"
              value={
                `${payment.creator.first_name || ""} ${
                  payment.creator.last_name || ""
                }`.trim() || "Unknown"
              }
            />
          )}

          {payment.updater && (
            <DetailItem
              icon={<UserRound size={15} />}
              label="Updated by"
              value={
                `${payment.updater.first_name || ""} ${
                  payment.updater.last_name || ""
                }`.trim() || "Unknown"
              }
            />
          )}

          <DetailItem
            icon={<CalendarDays size={15} />}
            label="Created at"
            value={formatDateTime(payment.createdAt)}
          />

          <DetailItem
            icon={<Clock3 size={15} />}
            label="Updated at"
            value={formatDateTime(payment.updatedAt)}
          />
        </div>
      </DetailSection>
    </div>
  );
}

/* =========================================================
   SECTION ICON
========================================================= */

function Settings2Icon() {
  return (
    <div className="flex items-center justify-center">
      <BellRing size={16} />
    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  description,
  icon,
  rightContent,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  rightContent?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0">
      {/* SECTION HEADER */}

      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
            {icon}
          </div>

          <div className="min-w-0">
            <h4 className="text-[11px] font-bold text-slate-800 sm:text-xs">
              {title}
            </h4>

            <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400">
              {description}
            </p>
          </div>
        </div>

        {rightContent}
      </div>

      {/* SECTION CONTENT */}

      <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
        {children}
      </div>
    </section>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/30">
      {icon && (
        <div
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            highlight
              ? "bg-indigo-100 text-[#2E3192]"
              : "bg-white text-slate-400"
          }`}
        >
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-medium text-slate-400">
          {label}
        </p>

        <p
          className={`mt-1 break-all text-[10px] font-semibold leading-relaxed sm:text-[11px] ${
            highlight
              ? "text-[#2E3192]"
              : "text-slate-700"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   METRIC CARD
========================================================= */

function MetricCard({
  icon,
  label,
  value,
  iconClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  iconClass: string;
}) {
  return (
    <div className="group min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_5px_15px_rgba(46,49,146,0.07)] sm:p-3.5">
      <div className="flex items-start gap-2.5">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[9px] font-medium text-slate-400">
            {label}
          </p>

          <p className="mt-1 break-words text-[11px] font-bold leading-relaxed text-slate-800 sm:text-xs">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}
