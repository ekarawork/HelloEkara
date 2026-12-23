"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  AlertCircle,
  Wallet,
  ArrowUpRight,
} from "lucide-react";

import {
  ClientPaymentHistory,
} from "@/src/types/client/payments.types";

/* =========================================================
   PROPS
========================================================= */

interface PaymentHistoryItemProps {
  payment: ClientPaymentHistory;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentHistoryItem({
  payment,
}: PaymentHistoryItemProps) {

  /* =======================================================
     FORMAT CURRENCY
  ======================================================= */

  const formatCurrency = (value: number): string => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

  /* =======================================================
     FORMAT DATE
  ======================================================= */

  const formatDate = (value: string | null): string => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* =======================================================
     STATUS CONFIG
  ======================================================= */

  const getStatusConfig = () => {
    switch (payment.status) {
      case "paid":
        return {
          label: "Paid",
          description: "Payment successfully received",
          className: "border-emerald-200 bg-emerald-50 text-emerald-700",
          icon: CheckCircle2,
          iconColor: "text-emerald-600",
          accent: "bg-emerald-500",
          iconBackground: "bg-emerald-50",
        };

      case "overdue":
        return {
          label: "Overdue",
          description: "Payment is past its due date",
          className: "border-red-200 bg-red-50 text-red-700",
          icon: AlertCircle,
          iconColor: "text-red-600",
          accent: "bg-red-500",
          iconBackground: "bg-red-50",
        };

      case "due":
      default:
        return {
          label: "Due",
          description: "Payment is awaiting completion",
          className: "border-amber-200 bg-amber-50 text-amber-700",
          icon: Clock3,
          iconColor: "text-amber-600",
          accent: "bg-amber-500",
          iconBackground: "bg-amber-50",
        };
    }
  };

  const status = getStatusConfig();
  const StatusIcon = status.icon;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md sm:p-5">

      {/* TOP ACCENT */}

      <div className={`absolute left-0 top-0 h-full w-1 ${status.accent}`} />

      <div className="space-y-4 pl-1">

        {/* HEADER */}

        <div className="flex flex-wrap items-start justify-between gap-3">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] transition-transform duration-300 group-hover:scale-105">
              <CreditCard size={19} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Payment Month
              </p>

              <h3 className="mt-1 truncate text-sm font-bold text-slate-800 sm:text-base">
                {formatDate(payment.paymentMonth)}
              </h3>
            </div>

          </div>

          {/* STATUS */}

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold sm:text-xs ${status.className}`}
          >
            <StatusIcon size={13} strokeWidth={2} />
            {status.label}
          </span>

        </div>

        {/* AMOUNT SECTION */}

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-indigo-100/80 bg-gradient-to-r from-indigo-50/80 via-blue-50/50 to-white p-3.5 sm:flex-row sm:items-center sm:px-4">

          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <Wallet size={13} className="text-indigo-500" />
              Payment Amount
            </div>

            <p className="mt-1.5 text-xl font-extrabold tracking-tight text-[#2E3192] sm:text-2xl">
              {formatCurrency(payment.amount)}
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500 sm:max-w-[170px] sm:justify-end sm:text-right">
            <span className={`h-2 w-2 shrink-0 rounded-full ${status.accent}`} />
            <span>{status.description}</span>
          </div>

        </div>

        {/* DATE INFORMATION */}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

          {/* DUE DATE */}

          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <CalendarDays size={16} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-400">
                Due Date
              </p>

              <p className="mt-0.5 truncate text-xs font-bold text-slate-700 sm:text-sm">
                {formatDate(payment.dueDate)}
              </p>
            </div>

          </div>

          {/* PAID DATE */}

          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-3">

            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${payment.paidAt ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
              <CheckCircle2 size={16} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-400">
                Paid Date
              </p>

              <p className="mt-0.5 truncate text-xs font-bold text-slate-700 sm:text-sm">
                {formatDate(payment.paidAt)}
              </p>
            </div>

          </div>

        </div>

      </div>
    </article>
  );
}