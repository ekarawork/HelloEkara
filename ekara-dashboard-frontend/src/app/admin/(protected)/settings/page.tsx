"use client";

import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import SettingsLayout from "@/src/components/admin/settings/SettingsLayout";

import AdminProfile from "@/src/components/admin/settings/profile/AdminProfile";
import PaymentReminderSettings from "@/src/components/admin/settings/payment-reminders/PaymentReminderSettings";
import SecuritySettings from "@/src/components/admin/settings/security/SecuritySettings";
import ContractSettings from "@/src/components/admin/settings/contracts/ContractSettings";

import type {
  AdminSettingsSection,
} from "@/src/types/admin/settings.types";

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
  activeSection: AdminSettingsSection;
}) {
  switch (activeSection) {
    case "profile":
      return <AdminProfile />;

    case "payment-reminders":
      return <PaymentReminderSettings />;

    case "security":
      return <SecuritySettings />;

    case "contracts":
      return <ContractSettings />;

    default:
      return <AdminProfile />;
  }
}

/* =========================================================
   SETTINGS PAGE
========================================================= */

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <div
        className={`${poppins.className} min-h-screen bg-[#F8F9FC]`}
      >
        {/* =================================================
            NAVBAR
        ================================================= */}

        <AdminNavbar />

        {/* =================================================
            MAIN PAGE - SIDEBAR SPACING
        ================================================= */}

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