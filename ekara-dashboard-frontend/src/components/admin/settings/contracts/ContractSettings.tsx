"use client";

import {
  CheckCircle2,
  FileText,
  Info,
  Upload,
  ShieldCheck,
  FilePlus2,
  Clock3,
} from "lucide-react";

import { Poppins } from "next/font/google";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   COMPONENT
========================================================= */

export default function ContractSettings() {
  return (
    <div className={`${poppins.className} space-y-5 sm:space-y-6`}>

      {/* ===================================================
          CONTRACT OVERVIEW
      =================================================== */}

      <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">

        {/* TOP ACCENT */}

        <div className="h-1 w-full bg-gradient-to-r from-[#2E3192] via-indigo-500 to-violet-400" />

        {/* HEADER */}

        <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">

          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192] ring-1 ring-indigo-100">
              <FileText
                size={21}
                strokeWidth={1.9}
              />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight text-gray-900 sm:text-lg">
                Contract Settings
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-[13px]">
                Manage default contract settings and documents
                used for your clients.
              </p>
            </div>
          </div>

          {/* STATUS */}

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2">
            <CheckCircle2
              size={14}
              className="text-emerald-600"
            />
            <span className="text-[10px] font-semibold text-emerald-700">
              Ready
            </span>
          </span>
        </div>

        {/* =================================================
            CONTRACT STATUS
        ================================================= */}

        <div className="px-5 py-5 sm:px-7 sm:py-6">

          <div className="rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 via-white to-violet-50/60 p-4 sm:p-5">

            <div className="flex items-start gap-3.5">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm ring-1 ring-indigo-100">
                <ShieldCheck size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-[13px] font-bold text-gray-800">
                  Contract Management
                </h3>

                <p className="mt-1.5 text-[11px] leading-5 text-gray-500 sm:text-xs">
                  Configure and manage contract documents for
                  your clients from one central place.
                </p>
              </div>
            </div>

            {/* FEATURE SUMMARY */}

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-indigo-100/80 pt-4 sm:grid-cols-2">

              <div className="flex items-center gap-2">
                <FilePlus2
                  size={15}
                  className="shrink-0 text-[#2E3192]"
                />
                <span className="text-[10px] font-medium text-gray-600 sm:text-[11px]">
                  Default contract templates
                </span>
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck
                  size={15}
                  className="shrink-0 text-[#2E3192]"
                />
                <span className="text-[10px] font-medium text-gray-600 sm:text-[11px]">
                  Client contract management
                </span>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          DEFAULT CONTRACT
      =================================================== */}

      <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">

        {/* SECTION HEADER */}

        <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
              <FileText size={18} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Default Contract
              </h3>

              <p className="mt-1 text-[11px] leading-5 text-gray-500 sm:text-xs">
                Set the default contract document used when
                creating new client contracts.
              </p>
            </div>
          </div>
        </div>

        {/* EMPTY CONTRACT STATE */}

        <div className="px-5 py-6 sm:px-7 sm:py-7">

          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 px-5 py-8 text-center sm:px-8 sm:py-10">

            {/* ICON */}

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#2E3192] ring-1 ring-indigo-100">
              <FileText
                size={26}
                strokeWidth={1.7}
              />
            </div>

            {/* CONTENT */}

            <h4 className="mt-4 text-sm font-bold text-gray-900">
              No Default Contract Uploaded
            </h4>

            <p className="mx-auto mt-2 max-w-md text-[11px] leading-5 text-gray-500 sm:text-xs">
              Upload a contract template to use as the default
              document for new client contracts.
            </p>

            {/* UPLOAD BUTTON */}

            <button
              type="button"
              disabled
              className="mt-5 inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 py-2.5 text-xs font-semibold text-white opacity-60 shadow-sm"
            >
              <Upload
                size={15}
                strokeWidth={1.9}
              />
              Upload Contract
            </button>

            <div className="mt-4 flex items-center justify-center gap-1.5">
              <Clock3
                size={12}
                className="text-gray-400"
              />

              <p className="text-[10px] text-gray-400">
                Contract upload will be available once contract
                management is configured.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          CONTRACT INFORMATION
      =================================================== */}

      <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">

        {/* SECTION HEADER */}

        <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
              <Info size={18} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Contract Information
              </h3>

              <p className="mt-1 text-[11px] leading-5 text-gray-500 sm:text-xs">
                Learn more about upcoming contract management
                capabilities.
              </p>
            </div>
          </div>
        </div>

        {/* INFORMATION PANEL */}

        <div className="px-5 py-5 sm:px-7 sm:py-6">

          <div className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-white p-4 sm:p-5">

            <div className="flex items-start gap-3.5">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100">
                <Info size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-[13px] font-bold text-[#2E3192]">
                  Contract Management Is Coming Next
                </h4>

                <p className="mt-1.5 text-[11px] leading-5 text-[#555A9B] sm:text-xs">
                  Contract templates, client-specific contracts,
                  signing status, and document management will
                  be connected here once the contract backend
                  is finalized.
                </p>
              </div>
            </div>

            {/* UPCOMING FEATURES */}

            <div className="mt-4 border-t border-indigo-100/80 pt-4">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Planned Features
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">

                {[
                  "Contract templates",
                  "Client-specific contracts",
                  "Signing status tracking",
                  "Document management",
                ].map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2"
                  >
                    <CheckCircle2
                      size={14}
                      className="shrink-0 text-indigo-500"
                    />

                    <span className="text-[10px] font-medium text-gray-600 sm:text-[11px]">
                      {feature}
                    </span>
                  </div>
                ))}

              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}