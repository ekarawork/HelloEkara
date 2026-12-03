
"use client";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import DataEntryNavbar from "@/src/components/data-entry/DataEntryNavbar";

import SettingsLayout from "@/src/components/data-entry/settings/SettingsLayout";

import DataEntryProfile from "@/src/components/data-entry/settings/profile/DataEntryProfile";
import SecuritySettings from "@/src/components/data-entry/settings/security/SecuritySettings";

import type {
  DataEntrySettingsSection,
} from "@/src/types/dataEntry/settings.types";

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
      <div className="min-h-screen bg-gray-50">

        {/* =================================================
            NAVBAR
        ================================================= */}

        <DataEntryNavbar />

        {/* =================================================
            PAGE CONTENT
        ================================================= */}

        <main className="px-4 py-6 sm:px-6 lg:px-8">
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
