"use client";

import {
  ClipboardList,
} from "lucide-react";

import { Poppins } from "next/font/google";

import PaymentHistoryItem from "./PaymentHistoryItem";
import PaymentHistorySkeleton from "./PaymentHistorySkeleton";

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

interface PaymentHistoryProps {
  payments: ClientPaymentHistory[];
  isLoading: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentHistory({
  payments,
  isLoading,
}: PaymentHistoryProps) {

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <div className={poppins.className}>
        <PaymentHistorySkeleton />
      </div>
    );
  }

  /* =======================================================
     HEADER
  ======================================================= */

  const Header = () => (
    <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden border-b border-slate-100 px-4 py-4 sm:px-5">
      {/* Decorative Background */}

      <div className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full bg-indigo-50/70 blur-2xl" />

      {/* Title */}

      <div className="relative flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
          <ClipboardList
            size={19}
            strokeWidth={1.8}
          />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Payment History
          </h3>

          <p className="mt-0.5 text-[10px] leading-4 text-slate-500 sm:text-xs">
            View your recent payment records
          </p>
        </div>
      </div>

      {/* Payment Count */}

      <div className="relative inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[10px] font-semibold text-[#2E3192] sm:text-xs">
        <span className="tabular-nums">
          {payments.length}
        </span>

        {payments.length === 1
          ? "Payment"
          : "Payments"}
      </div>
    </div>
  );

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (payments.length === 0) {
    return (
      <section
        className={`${poppins.className} flex min-h-[250px] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]`}
      >
        <Header />

        <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
            <ClipboardList
              size={25}
              strokeWidth={1.6}
            />
          </div>

          <h4 className="text-sm font-bold text-slate-800">
            No payment history
          </h4>

          <p className="mt-1.5 max-w-xs text-[11px] leading-5 text-slate-500">
            Your payment records will appear here once payments are added.
          </p>
        </div>
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_28px_rgba(15,23,42,0.07)]`}
    >
      <Header />

      {/* ===================================================
          PAYMENT LIST
      =================================================== */}

      <div className="flex flex-col gap-2.5 p-3 sm:gap-3 sm:p-4">
        {payments.map((payment) => (
          <PaymentHistoryItem
            key={payment.uuid}
            payment={payment}
          />
        ))}
      </div>
    </section>
  );
}