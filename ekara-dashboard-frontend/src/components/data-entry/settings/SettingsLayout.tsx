
"use client";

import { useState, type ReactNode } from "react";
import { Poppins } from "next/font/google";
import SettingsSidebar from "./SettingsSidebar";

import type {
  DataEntrySettingsSection,
} from "@/src/types/dataEntry/settings.types";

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

interface SettingsLayoutProps {
  children: (
    activeSection: DataEntrySettingsSection
  ) => ReactNode;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function SettingsLayout({
  children,
}: SettingsLayoutProps) {
  const [activeSection, setActiveSection] =
    useState<DataEntrySettingsSection>("profile");

  return (
    <div className={`${poppins.className} w-full min-w-0`}>

      {/* ===================================================
          PAGE HEADER
      =================================================== */}

      <div className="mb-5 sm:mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          Settings
        </h1>

        <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
          Manage your profile and account security settings.
        </p>
      </div>

      {/* ===================================================
          SETTINGS TABBAR
      =================================================== */}

      <div className="mb-5 sm:mb-6">
        <SettingsSidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />
      </div>

      {/* ===================================================
          SETTINGS CONTENT
      =================================================== */}

      <main className="w-full min-w-0">
        {children(activeSection)}
      </main>
    </div>
  );
}
