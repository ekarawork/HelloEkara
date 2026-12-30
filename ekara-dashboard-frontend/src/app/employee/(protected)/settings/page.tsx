
"use client";

import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import SettingsLayout from "@/src/components/employee/settings/SettingsLayout";

import EmployeeProfile from "@/src/components/employee/settings/profile/EmployeeProfile";
import SecuritySettings from "@/src/components/employee/settings/security/SecuritySettings";

import type {
  EmployeeSettingsSection,
} from "@/src/types/employee/settings.types";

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
  activeSection: EmployeeSettingsSection;
}) {
  switch (activeSection) {
    case "profile":
      return <EmployeeProfile />;

    case "security":
      return <SecuritySettings />;

    default:
      return <EmployeeProfile />;
  }
}

/* =========================================================
   SETTINGS PAGE
========================================================= */

export default function SettingsPage() {
  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div className={`${poppins.className} min-h-screen bg-[#F8F9FC]`}>
        {/* =================================================
            NAVBAR
        ================================================= */}

        <EmployeeNavbar />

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
