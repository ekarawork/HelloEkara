
"use client";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import EmployeeTasks from "@/src/components/employee/employeeTask/EmployeeTasks";

/* =========================================================
   EMPLOYEE TASK PAGE
========================================================= */

export default function EmployeeTaskPage() {
  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div className="min-h-screen bg-gray-50">
        {/* =================================================
            NAVBAR
        ================================================= */}

        <EmployeeNavbar />

        {/* =================================================
            PAGE CONTENT
        ================================================= */}

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1600px]">
            <EmployeeTasks />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
