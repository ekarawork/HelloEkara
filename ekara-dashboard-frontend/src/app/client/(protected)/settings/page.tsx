"use client";

import { Poppins } from "next/font/google";

import ClientNavbar from "@/src/components/client/ClientNavbar";
import ClientPortalGuard from "@/src/components/admin/auth/ClientPortalGuard";

import SettingsLayout from "@/src/components/client/settings/SettingsLayout";

import ClientProfile from "@/src/components/client/settings/profile/ClientProfile";
import SecuritySettings from "@/src/components/client/settings/security/SecuritySettings";

import type {
  ClientSettingsSection,
} from "@/src/types/client/settings.types";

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
  activeSection: ClientSettingsSection;
}) {
  switch (activeSection) {
    case "profile":
      return <ClientProfile />;

    case "security":
      return <SecuritySettings />;

    default:
      return <ClientProfile />;
  }
}

/* =========================================================
   SETTINGS PAGE
========================================================= */

export default function SettingsPage() {
  return (
    <ClientPortalGuard>
      <div className={`${poppins.className} min-h-screen bg-[#F8F9FC]`}>

        {/* NAVBAR */}

        <ClientNavbar />

{/* MAIN PAGE - DYNAMIC SIDEBAR SPACING */}

<div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          <main className="min-h-screen w-full bg-[#F8F9FC] px-4 py-5 sm:px-5 sm:py-6 lg:px-6 lg:py-7">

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
    </ClientPortalGuard>
  );
}