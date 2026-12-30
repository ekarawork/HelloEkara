"use client";

import { useState } from "react";
import { Poppins } from "next/font/google";

import {
  EllipsisVertical,
  Mail,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Hash,
} from "lucide-react";

import { Employee } from "@/src/types/admin/employee.types";
import EmployeeActionMenu from "@/src/components/admin/employee/EmployeeActionMenu";

/* ========================= FONT ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* ========================= PROPS ========================= */

interface EmployeeTableProps {
  employees: Employee[];
  onView?: (employee: Employee) => void;
  onEdit?: (employee: Employee) => void;
  onDisable?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
}

/* ========================= COMPONENT ========================= */

export default function EmployeeTable({
  employees,
  onView,
  onEdit,
  onDisable,
  onDelete,
}: EmployeeTableProps) {
  const [openMenu, setOpenMenu] = useState<
    string | number | null
  >(null);

  /* ========================= EMPLOYEE NAME ========================= */

  const getEmployeeName = (employee: Employee): string => {
    const name = `${employee.first_name || ""} ${
      employee.last_name || ""
    }`.trim();

    return name || "Unnamed Employee";
  };

  /* ========================= INITIALS ========================= */

  const getInitials = (employee: Employee): string => {
    const firstName = employee.first_name?.trim() || "";
    const lastName = employee.last_name?.trim() || "";

    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }

    const name = firstName || lastName || "Employee";

    return name.slice(0, 2).toUpperCase();
  };

  /* ========================= STATUS ========================= */

  const getStatusLabel = (employee: Employee): string => {
    switch (employee.status) {
      case "ACTIVE":
        return "Enabled";

      case "INACTIVE":
        return "Disabled";

      default:
        return "Unknown";
    }
  };

  /* ========================= EMPLOYMENT TYPE ========================= */

  const getEmploymentTypeLabel = (employee: Employee): string => {
    switch (employee.employment_type) {
      case "FULL_TIME":
        return "Full Time";

      case "PART_TIME":
        return "Part Time";

      case "INTERN":
        return "Intern";

      case "FREELANCER":
        return "Freelancer";

      default:
        return employee.employment_type || "Not added";
    }
  };

  /* ========================= JOINED DATE ========================= */

  const getJoinedDate = (employee: Employee): string => {
    if (!employee.joining_date) {
      return "Not added";
    }

    const date = new Date(employee.joining_date);

    if (Number.isNaN(date.getTime())) {
      return employee.joining_date;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* ========================= ACTION MENU ========================= */

  const handleMenuToggle = (employeeId: string | number) => {
    setOpenMenu((current) =>
      current === employeeId ? null : employeeId
    );
  };

  /* ========================= ACTION HANDLER ========================= */

  const handleAction = (
    callback: ((employee: Employee) => void) | undefined,
    employee: Employee
  ) => {
    setOpenMenu(null);
    callback?.(employee);
  };

  /* ========================= RENDER ========================= */

  return (
    <section className={`${poppins.className} relative mt-3 w-full`}>
      {employees.length > 0 ? (
        <div className="relative grid grid-cols-1 gap-4 px-0 pb-4 pt-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {employees.map((employee) => {
            const employeeId = employee.uuid || employee.id;
            const employeeName = getEmployeeName(employee);
            const status = getStatusLabel(employee);
            const isActive = employee.status === "ACTIVE";
            const isInactive = employee.status === "INACTIVE";
            const isMenuOpen = openMenu === employeeId;

            return (
              <article
                key={employeeId}
                className={`relative flex min-w-0 flex-col rounded-[20px] border border-[#E7E5ED] bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.06)] transition-all duration-200 ${
                  isMenuOpen
                    ? "z-30"
                    : "z-0 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
                }`}
              >
                {/* ================= ACTION MENU ================= */}

                <div className="absolute right-3 top-3 z-20">
                  <button
                    type="button"
                    onClick={() => handleMenuToggle(employeeId)}
                    aria-label={`Actions for ${employeeName}`}
                    aria-expanded={isMenuOpen}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      isMenuOpen
                        ? "bg-[#F0F0FF] text-[#2E3192]"
                        : "text-[#777985] hover:bg-[#F0F0FF] hover:text-[#2E3192]"
                    }`}
                  >
                    <EllipsisVertical size={19} strokeWidth={2} />
                  </button>

                  {isMenuOpen && (
                    <EmployeeActionMenu
                      employee={employee}
                      onView={(item) => handleAction(onView, item)}
                      onEdit={(item) => handleAction(onEdit, item)}
                      onDisable={(item) => handleAction(onDisable, item)}
                      onDelete={(item) => handleAction(onDelete, item)}
                      onClose={() => setOpenMenu(null)}
                    />
                  )}
                </div>

                {/* ================= EMPLOYEE PROFILE ================= */}

                <div className="flex flex-col items-center pt-3 text-center">
                  {/* Profile Image */}

                  <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#F0F0FF] bg-[#E7E6FF] text-xl font-semibold text-[#2E3192]">
                    {employee.profile_image ? (
                      <img
                        src={employee.profile_image}
                        alt={employeeName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(employee)
                    )}
                  </div>

                  {/* Employee Name */}

                  <h3
                    title={employeeName}
                    className="mt-3 w-full break-words text-[15px] font-semibold leading-6 text-[#24242E]"
                  >
                    {employeeName}
                  </h3>

                  {/* Designation */}

                  <p
                    title={employee.designation || ""}
                    className="mt-0.5 w-full truncate text-[11px] font-medium text-[#777985]"
                  >
                    {employee.designation || "No designation"}
                  </p>

                  {/* Status */}

                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                      isActive
                        ? "bg-[#E7F5ED] text-[#16804A]"
                        : isInactive
                          ? "bg-[#FCE8EB] text-[#C43D50]"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive
                          ? "bg-[#16A05A]"
                          : isInactive
                            ? "bg-[#DC5265]"
                            : "bg-slate-400"
                      }`}
                    />

                    {status}
                  </span>
                </div>

                {/* ================= CONTACT DETAILS ================= */}

                <div className="mt-5 rounded-xl bg-[#F5F5F7] px-3 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Mail
                      size={15}
                      strokeWidth={1.8}
                      className="shrink-0 text-[#777985]"
                    />

                    <span
                      title={employee.email || ""}
                      className="min-w-0 truncate text-[11px] font-medium text-[#52525E]"
                    >
                      {employee.email || "No email"}
                    </span>
                  </div>
                </div>

                {/* ================= EMPLOYEE DETAILS ================= */}

                <div className="mt-2 flex flex-1 flex-col rounded-xl bg-[#F0F0FF] px-3 py-3">
                  {/* Employee Code */}

                  <div className="flex items-center gap-2.5">
                    <Hash
                      size={15}
                      strokeWidth={1.8}
                      className="shrink-0 text-[#6260A5]"
                    />

                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-[#777599]">
                        Employee Code
                      </span>

                      <span className="truncate text-[11px] font-semibold text-[#2E3192]">
                        {employee.employee_code || "Not added"}
                      </span>
                    </div>
                  </div>

                  <div className="my-3 h-px bg-[#DCDCF0]" />

                  {/* Department */}

                  <div className="flex items-center gap-2.5">
                    <Building2
                      size={15}
                      strokeWidth={1.8}
                      className="shrink-0 text-[#6260A5]"
                    />

                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-[#777599]">
                        Department
                      </span>

                      <span
                        title={employee.department || ""}
                        className="max-w-[55%] truncate text-right text-[11px] font-medium text-[#52525E]"
                      >
                        {employee.department || "Not added"}
                      </span>
                    </div>
                  </div>

                  <div className="my-3 h-px bg-[#DCDCF0]" />

                  {/* Employment Type */}

                  <div className="flex items-center gap-2.5">
                    <BriefcaseBusiness
                      size={15}
                      strokeWidth={1.8}
                      className="shrink-0 text-[#6260A5]"
                    />

                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-[#777599]">
                        Employment
                      </span>

                      <span className="text-right text-[11px] font-medium text-[#52525E]">
                        {getEmploymentTypeLabel(employee)}
                      </span>
                    </div>
                  </div>

                  <div className="my-3 h-px bg-[#DCDCF0]" />

                  {/* Joining Date */}

                  <div className="flex items-center gap-2.5">
                    <CalendarDays
                      size={15}
                      strokeWidth={1.8}
                      className="shrink-0 text-[#6260A5]"
                    />

                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <span className="text-[10px] font-medium text-[#777599]">
                        Joined Date
                      </span>

                      <span className="text-right text-[11px] font-medium text-[#52525E]">
                        {getJoinedDate(employee)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* ================= EMPTY STATE ================= */

        <div className="relative rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F0FF]">
            <BriefcaseBusiness
              size={24}
              className="text-[#2E3192]"
            />
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-700">
            No employees found
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Try changing your search or filter.
          </p>
        </div>
      )}
    </section>
  );
}