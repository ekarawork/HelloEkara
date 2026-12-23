"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Bell,
  AlertCircle,
  Wallet,
  ShieldCheck,
} from "lucide-react";

import { Poppins } from "next/font/google";

import DashboardPaymentSkeleton from "./DashboardPaymentSkeleton";

import {
  ClientDashboardPayment,
} from "@/src/types/client/dashboard.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface DashboardPaymentProps {
  payment: ClientDashboardPayment | null;
  isLoading: boolean;
}

/* =========================================================
   FORMAT CURRENCY
========================================================= */

const formatCurrency = (value: number): string => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

/* =========================================================
   FORMAT DATE
========================================================= */

const formatDate = (dateString: string | null): string => {
  if (!dateString) {
    return "—";
  }

  const date = new Date(
    `${dateString.substring(0, 10)}T00:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* =========================================================
   FORMAT PAYMENT MONTH
========================================================= */

const formatPaymentMonth = (dateString: string): string => {
  if (!dateString) {
    return "—";
  }

  const date = new Date(
    `${dateString.substring(0, 10)}T00:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

/* =========================================================
   STATUS CONFIG
========================================================= */

const getStatusConfig = (
  status: ClientDashboardPayment["status"]
) => {
  switch (status) {
    case "paid":
      return {
        label: "Paid",
        className:
          "border-emerald-200 bg-emerald-50 text-emerald-700",
        icon: CheckCircle2,
        dot: "bg-emerald-500",
      };

    case "overdue":
      return {
        label: "Overdue",
        className:
          "border-red-200 bg-red-50 text-red-700",
        icon: AlertCircle,
        dot: "bg-red-500",
      };

    case "due":
    default:
      return {
        label: "Due",
        className:
          "border-amber-200 bg-amber-50 text-amber-700",
        icon: Clock3,
        dot: "bg-amber-500",
      };
  }
};

/* =========================================================
   COMPONENT
========================================================= */

export default function DashboardPayment({
  payment,
  isLoading,
}: DashboardPaymentProps) {
  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <div className={poppins.className}>
        <DashboardPaymentSkeleton />
      </div>
    );
  }

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (!payment) {
    return (
      <section className={`${poppins.className} w-full`}>
        <div className="relative flex min-h-[280px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:px-6">
          <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-100/50 blur-3xl" />

          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#2E3192] ring-1 ring-inset ring-indigo-100">
              <CreditCard size={25} strokeWidth={1.8} />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">
              No Payment Information
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-400 sm:text-sm">
              Your payment details will appear here once billing information is available.
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* =======================================================
     STATUS
  ======================================================= */

  const statusConfig = getStatusConfig(payment.status);
  const StatusIcon = statusConfig.icon;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full`}>
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192] ring-1 ring-inset ring-indigo-100">
          <Wallet size={19} strokeWidth={1.8} />
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Payment
          </h2>

          <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">
            Current payment and billing information
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_12px_32px_rgba(46,49,146,0.08)] sm:p-6">
        {/* Top Accent */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#2E3192] via-indigo-500 to-violet-400" />

        {/* Background Decoration */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-100/60 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

        <div className="relative">
          {/* Payment Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-[#2E3192] ring-1 ring-inset ring-indigo-100">
                <CreditCard size={22} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Payment For
                </p>

                <h3 className="mt-1 truncate text-base font-bold text-slate-900 sm:text-lg">
                  {formatPaymentMonth(payment.paymentMonth)}
                </h3>
              </div>
            </div>

            {/* Status Badge */}
            <div
              className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold ${statusConfig.className}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`}
              />

              <StatusIcon size={14} strokeWidth={2} />

              <span>{statusConfig.label}</span>
            </div>
          </div>

          {/* Amount Highlight */}
          <div className="relative mt-6 overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-indigo-100/70 blur-2xl" />

            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Wallet size={15} className="text-[#2E3192]" />

                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Payment Amount
                  </p>
                </div>

                <p className="mt-2 break-all text-3xl font-extrabold tracking-tight text-[#2E3192] sm:text-4xl">
                  {formatCurrency(payment.amount)}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-white/80 bg-white/80 px-3 py-2 shadow-sm">
                <ShieldCheck
                  size={17}
                  className="text-[#2E3192]"
                />

                <span className="text-[10px] font-semibold text-slate-600">
                  Billing Details
                </span>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="mt-6">
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Payment Details
            </h4>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Due Date */}
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors duration-300 hover:border-indigo-100 hover:bg-indigo-50/40">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm ring-1 ring-slate-100">
                  <CalendarDays size={18} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Due Date
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-slate-800">
                    {formatDate(payment.dueDate)}
                  </p>
                </div>
              </div>

              {/* Paid Date */}
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors duration-300 hover:border-emerald-100 hover:bg-emerald-50/40">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm ring-1 ring-slate-100">
                  <CheckCircle2 size={18} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Paid Date
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-slate-800">
                    {formatDate(payment.paidAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Reminder Footer */}
          <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
                <Bell size={17} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800">
                  Payment Reminders
                </p>

                <p className="mt-0.5 text-[10px] text-slate-400">
                  Notifications for payment updates
                </p>
              </div>
            </div>

            <div
              className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                payment.remindersEnabled
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  payment.remindersEnabled
                    ? "bg-emerald-500"
                    : "bg-slate-400"
                }`}
              />

              {payment.remindersEnabled ? "Enabled" : "Disabled"}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}