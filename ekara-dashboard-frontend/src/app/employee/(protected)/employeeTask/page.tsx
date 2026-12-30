
"use client";

import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import EmployeeTasks from "@/src/components/employee/employeeTask/EmployeeTasks";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   EMPLOYEE TASK PAGE
========================================================= */

export default function EmployeeTaskPage() {
  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div
        className={`${poppins.className} min-h-screen w-full bg-[#F8FAFF]`}
      >
        {/* NAVBAR */}

        <EmployeeNavbar />

        {/* MAIN PAGE */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">
          <main className="w-full min-w-0 px-0 pb-6 pt-0">
            <div className="w-full min-w-0">
              <EmployeeTasks />
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
