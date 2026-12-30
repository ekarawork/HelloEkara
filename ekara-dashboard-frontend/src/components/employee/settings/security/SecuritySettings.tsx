
"use client";

import {
  ShieldCheck,
  LockKeyhole,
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
    <div className={`${poppins.className} w-full min-w-0 space-y-5 sm:space-y-6`}>

      {/* ===================================================
          SECURITY HEADER
      =================================================== */}

      <section className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">

        <div className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">

          {/* ICON */}

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#2E3192] shadow-sm">
            <ShieldCheck size={20} strokeWidth={1.8} />
          </div>

          {/* CONTENT */}

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 sm:text-lg">
              Security Settings
            </h2>

            <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-sm">
              Manage your employee account password and
              keep your account information secure.
            </p>
          </div>
        </div>

        {/* =================================================
            SECURITY INFORMATION
        ================================================= */}

        <div className="p-4 sm:px-6 sm:py-5">

          <div className="flex items-start gap-3 rounded-xl border border-indigo-100/80 bg-indigo-50/50 p-4">

            {/* INFO ICON */}

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
              <LockKeyhole size={17} strokeWidth={1.8} />
            </div>

            {/* INFORMATION */}

            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                Keep your account secure
              </p>

              <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                Use a strong, unique password that you do not
                use on other websites or services. Updating
                your password regularly helps protect your
                employee account.
              </p>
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
