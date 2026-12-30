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

        {/* NAVBAR */}

        <DataEntryNavbar />

        {/* MAIN PAGE - SAME SIDEBAR SPACING */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          <main
            className="
              min-h-screen w-full
              px-4 py-5
              sm:px-5 sm:py-6
              lg:px-6 lg:py-7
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

      </div>
    </ProtectedRoute>
  );
}