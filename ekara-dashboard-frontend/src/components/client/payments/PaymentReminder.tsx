"use client";

import {
  Bell,
  BellOff,
  CheckCircle2,
  Info,
  ShieldCheck,
} from "lucide-react";

import { Poppins } from "next/font/google";

import PaymentReminderSkeleton from "./PaymentReminderSkeleton";

import {
  ClientPaymentHistory,
} from "@/src/types/client/payments.types";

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

interface PaymentReminderProps {
  payments: ClientPaymentHistory[];
  isLoading: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentReminder({
  payments,
  isLoading,
}: PaymentReminderProps) {

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <div className={poppins.className}>
        <PaymentReminderSkeleton />
      </div>
    );
  }

  /* =======================================================
     REMINDER STATUS
  ======================================================= */

  const remindersEnabled = payments.some(
    (payment) => payment.remindersEnabled
  );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} group relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_8px_28px_rgba(15,23,42,0.07)]`}
    >
      {/* Top Accent */}

      <div
        className={`absolute left-0 top-0 h-[3px] w-full ${
          remindersEnabled
            ? "bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-400"
            : "bg-gradient-to-r from-slate-300 via-slate-400 to-slate-300"
        }`}
      />

      {/* Decorative Background */}

      <div className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full bg-indigo-50/70 blur-2xl transition-colors duration-300 group-hover:bg-indigo-100/70" />

      {/* Header */}

      <div className="relative flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
            remindersEnabled
              ? "border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700"
              : "border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 text-slate-500"
          }`}
        >
          {remindersEnabled ? (
            <Bell size={20} strokeWidth={1.8} />
          ) : (
            <BellOff size={20} strokeWidth={1.8} />
          )}
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Payment Reminders
          </h2>

          <p className="mt-0.5 text-[10px] leading-4 text-slate-500 sm:text-xs">
            Stay updated about your payment due dates
          </p>
        </div>
      </div>

      {/* Content */}

      <div className="relative space-y-3 p-4 sm:p-5">

        {/* Status Panel */}

        <div
          className={`rounded-xl border p-4 transition-colors duration-200 ${
            remindersEnabled
              ? "border-emerald-100 bg-emerald-50/40"
              : "border-slate-100 bg-slate-50/80"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                remindersEnabled
                  ? "bg-emerald-100/80 text-emerald-700"
                  : "bg-slate-200/70 text-slate-500"
              }`}
            >
              {remindersEnabled ? (
                <CheckCircle2 size={18} strokeWidth={1.9} />
              ) : (
                <Info size={18} strokeWidth={1.9} />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-bold text-slate-800 sm:text-sm">
                  {remindersEnabled
                    ? "Payment reminders are enabled"
                    : "Payment reminders are not enabled"}
                </p>

                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-[9px] font-bold ${
                    remindersEnabled
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {remindersEnabled ? "ACTIVE" : "INACTIVE"}
                </span>
              </div>

              <p className="mt-1.5 text-[10px] font-medium leading-5 text-slate-500 sm:text-xs">
                {remindersEnabled
                  ? "You may receive payment reminders according to the reminder schedule configured for your payments."
                  : "No payment reminder is currently enabled for your available payment records."}
              </p>
            </div>
          </div>
        </div>

        {/* Admin Information */}

        <div className="flex items-start gap-2.5 rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-3">
          <ShieldCheck
            className="mt-0.5 shrink-0 text-[#2E3192]"
            size={15}
            strokeWidth={1.8}
          />

          <p className="text-[10px] font-medium leading-5 text-slate-600 sm:text-xs">
            Reminder settings are managed by the administrator.
          </p>
        </div>
      </div>
    </section>
  );
}