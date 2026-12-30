"use client";

import {
  ShieldCheck,
  LockKeyhole,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";

import { Poppins } from "next/font/google";
import ChangePasswordForm from "./ChangePasswordForm";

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

export default function SecuritySettings() {
  return (
    <div className={`${poppins.className} space-y-5 sm:space-y-6`}>

      {/* ===================================================
          SECURITY OVERVIEW
      =================================================== */}

      <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">

        {/* TOP ACCENT */}

        <div className="h-1 w-full bg-gradient-to-r from-[#2E3192] via-indigo-500 to-violet-400" />

        {/* HEADER */}

        <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">

          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192] ring-1 ring-indigo-100">
              <ShieldCheck
                size={21}
                strokeWidth={1.9}
              />
            </div>

            <div>
              <h2 className="text-base font-bold tracking-tight text-gray-900 sm:text-lg">
                Security Settings
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-[13px]">
                Manage your password and protect your account
                information.
              </p>
            </div>
          </div>

          {/* SECURITY STATUS */}

          <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2
                size={12}
                className="text-emerald-600"
              />
            </span>

            <span className="text-[10px] font-semibold text-emerald-700">
              Account Security
            </span>
          </div>
        </div>

        {/* =================================================
            SECURITY INFORMATION
        ================================================= */}

        <div className="px-5 py-5 sm:px-7 sm:py-6">

          <div className="rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 via-white to-violet-50/60 p-4 sm:p-5">

            <div className="flex items-start gap-3.5">

              {/* ICON */}

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm ring-1 ring-indigo-100">
                <LockKeyhole size={19} />
              </div>

              {/* CONTENT */}

              <div className="min-w-0 flex-1">
                <h3 className="text-[13px] font-bold text-gray-800">
                  Keep Your Account Secure
                </h3>

                <p className="mt-1.5 text-[11px] leading-5 text-gray-500 sm:text-xs">
                  Use a strong and unique password that you do
                  not use on other websites or services. Updating
                  your password regularly helps protect your
                  account from unauthorized access.
                </p>
              </div>
            </div>

            {/* SECURITY TIPS */}

            <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-indigo-100/80 pt-4 sm:grid-cols-2">

              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={14}
                  className="shrink-0 text-emerald-600"
                />
                <span className="text-[10px] font-medium text-gray-600 sm:text-[11px]">
                  Use a unique password
                </span>
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={14}
                  className="shrink-0 text-emerald-600"
                />
                <span className="text-[10px] font-medium text-gray-600 sm:text-[11px]">
                  Avoid sharing your password
                </span>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          CHANGE PASSWORD
      =================================================== */}

      <ChangePasswordForm />

    </div>
  );
}