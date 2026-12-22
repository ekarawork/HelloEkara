
"use client";

import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import DataEntryNavbar from "@/src/components/data-entry/DataEntryNavbar";

import SettingsLayout from "@/src/components/data-entry/settings/SettingsLayout";

import DataEntryProfile from "@/src/components/data-entry/settings/profile/DataEntryProfile";
import SecuritySettings from "@/src/components/data-entry/settings/security/SecuritySettings";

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
   SETTINGS CONTENT
========================================================= */

function SettingsContent({
  activeSection,
}: {
  activeSection: DataEntrySettingsSection;
}) {
  switch (activeSection) {
    case "profile":
      return <DataEntryProfile />;

    case "security":
      return <SecuritySettings />;

    default:
      return <DataEntryProfile />;
  }
}

/* =========================================================
   SETTINGS PAGE
========================================================= */

export default function SettingsPage() {
  return (
    <ProtectedRoute allowedRoles={["DATA_ENTRY"]}>
      <div className={`${poppins.className} min-h-screen bg-[#F8F9FC]`}>

        {/* =================================================
            NAVBAR
        ================================================= */}

        <DataEntryNavbar />

        {/* =================================================
            PAGE CONTENT
        ================================================= */}

        <main
          className="
            min-h-screen w-full
            px-4 py-5
            sm:px-6 sm:py-7
            lg:ml-[72px]
            lg:w-[calc(100%-72px)]
            lg:px-8 lg:py-8
          "
        >
          <div className="mx-auto w-full max-w-[1600px]">

            <SettingsLayout>
              {(activeSection) => (
                <SettingsContent
                  activeSection={activeSection}
                />
              )}
            </SettingsLayout>

          </div>
        </main>

      </div>
    </ProtectedRoute>
  );
}
