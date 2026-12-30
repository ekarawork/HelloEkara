
"use client";

import { useState } from "react";

import {
  Plus,
  Search,
  SlidersHorizontal,
  ChevronDown,
  CreditCard,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type { PaymentStatus } from "@/src/types/admin/payment.types";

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

interface PaymentSearchProps {
  search: string;
  status: PaymentStatus | "";

  onAddPayment?: () => void;
  onSearch?: (value: string) => void;
  onStatusChange?: (value: PaymentStatus | "") => void;
  onRefresh?: () => void;
}

/* =========================================================
   STATUS OPTIONS
========================================================= */

const statusOptions = [
  {
    value: "due",
    label: "Due",
  },
  {
    value: "paid",
    label: "Paid",
  },
  {
    value: "overdue",
    label: "Overdue",
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentSearch({
  search,
  status,
  onAddPayment,
  onSearch,
  onStatusChange,
}: PaymentSearchProps) {

  const [openStatusDropdown, setOpenStatusDropdown] = useState(false);

const selectedStatusLabel =
  statusOptions.find((option) => option.value === status)?.label ||
  "All Statuses";

const handleStatusSelect = (value: PaymentStatus | "") => {
  onStatusChange?.(value);
  setOpenStatusDropdown(false);
};

  return (
    <section
  className={`${poppins.className} w-full`}
  onKeyDown={(event) => {
    if (event.key === "Escape") {
      setOpenStatusDropdown(false);
    }
  }}
>
      <div className="relative w-full overflow-visible rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_10px_30px_rgba(46,49,146,0.05)] sm:p-5 lg:p-6">

        {/* =====================================================
            BACKGROUND DECORATION
        ===================================================== */}

        <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-indigo-50/70 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-32 w-32 rounded-full bg-blue-50/60 blur-3xl" />

        {/* TOP ACCENT */}

        <div className="pointer-events-none absolute left-0 top-0 h-[3px] w-full rounded-t-2xl bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          {/* TITLE */}

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
              <CreditCard
                size={21}
                strokeWidth={1.8}
              />
            </div>

            <div className="min-w-0">

              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Payments
              </h1>

              <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                Track invoices, paid/due status and reminders.
              </p>

            </div>

          </div>

          {/* ADD PAYMENT */}

          <button
            type="button"
            onClick={onAddPayment}
            className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4145ad] px-4 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:scale-95 sm:w-auto sm:text-sm"
          >
            <Plus
              size={17}
              strokeWidth={2.2}
            />

            <span>Add Payment</span>
          </button>

        </div>

        {/* =====================================================
            SEARCH + FILTERS
        ===================================================== */}

        <div className="relative mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">

          {/* SEARCH CLIENT */}

          <div className="relative min-w-0">

            <label className="mb-2 block text-xs font-semibold text-slate-600 sm:text-sm">
              Search Client
            </label>

            <div className="relative">

              <Search
                size={17}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => {
                  onSearch?.(event.target.value);
                }}
                placeholder="Search clients..."
                autoComplete="off"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 text-xs font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 sm:text-sm"
              />

            </div>

          </div>


{/* STATUS FILTER */}

<div
  className={`relative min-w-0 ${
    openStatusDropdown ? "z-50" : "z-20"
  }`}
>
  <label className="mb-2 block text-xs font-semibold text-slate-600 sm:text-sm">
    Payment Status
  </label>

  {/* DROPDOWN TRIGGER */}

  <button
    type="button"
    onClick={() =>
      setOpenStatusDropdown((previous) => !previous)
    }
    aria-haspopup="listbox"
    aria-expanded={openStatusDropdown}
    className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-xs font-medium text-slate-700 outline-none transition-all duration-200 sm:text-sm ${
      openStatusDropdown
        ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
        : "border-slate-200 hover:border-slate-300"
    }`}
  >
    <span className="flex min-w-0 items-center gap-2.5 truncate">
      <SlidersHorizontal
        size={17}
        strokeWidth={1.8}
        className="shrink-0 text-slate-400"
      />

      <span className="truncate">
        {selectedStatusLabel}
      </span>
    </span>

    <ChevronDown
      size={18}
      strokeWidth={2}
      className={`shrink-0 text-slate-500 transition-transform duration-200 ${
        openStatusDropdown
          ? "rotate-180 text-[#2E3192]"
          : ""
      }`}
    />
  </button>

  {/* DROPDOWN OPTIONS */}

  {openStatusDropdown && (
    <>
      <button
        type="button"
        aria-label="Close status dropdown"
        onClick={() => setOpenStatusDropdown(false)}
        className="fixed inset-0 z-30 cursor-default"
      />

      <div
        role="listbox"
        aria-label="Select payment status"
        className="absolute left-0 top-[calc(100%+9px)] z-40 max-h-[260px] w-full min-w-[190px] overflow-y-auto rounded-[22px] border border-slate-200 bg-white p-2.5 shadow-[0_18px_55px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
      >
        {/* ALL STATUSES */}

        <button
          type="button"
          role="option"
          aria-selected={status === ""}
          onClick={() => handleStatusSelect("")}
          className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold transition-colors duration-150 sm:text-sm ${
            status === ""
              ? "bg-indigo-50/80 text-[#2E3192]"
              : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
          }`}
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center">
            {status === "" && (
              <Check
                size={18}
                strokeWidth={2.8}
                className="text-[#2E3192]"
              />
            )}
          </span>

          <span className="flex-1">
            All Statuses
          </span>
        </button>

        {/* STATUS OPTIONS */}

        {statusOptions.map((option) => {
          const isSelected = status === option.value;

          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() =>
                handleStatusSelect(
                  option.value as PaymentStatus
                )
              }
              className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                isSelected
                  ? "bg-indigo-50/80 text-[#2E3192]"
                  : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
              }`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                {isSelected && (
                  <Check
                    size={18}
                    strokeWidth={2.8}
                    className="text-[#2E3192]"
                  />
                )}
              </span>

              <span className="flex-1">
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </>
  )}
</div>


        </div>

      </div>
    </section>
  );
}
