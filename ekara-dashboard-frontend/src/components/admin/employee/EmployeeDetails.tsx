
"use client";

import type { ReactNode } from "react";
import { Poppins } from "next/font/google";

import {
  Mail,
  User,
  Phone,
  BriefcaseBusiness,
  CalendarDays,
  ShieldCheck,
  LogIn,
  Hash,
  Building2,
  BadgeCheck,
  Clock,
  UserRound,
} from "lucide-react";

import { Employee } from "@/src/types/admin/employee.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeDetailsProps {
  employee: Employee;
}

/* =========================================================
   HELPERS
========================================================= */

const getStatusLabel = (status: string) => {
  return status === "ACTIVE" ? "Active" : "Inactive";
};

const getStatusClass = (status: string) => {
  return status === "ACTIVE"
    ? "border-indigo-100 bg-indigo-50 text-[#2E3192]"
    : "border-slate-200 bg-slate-100 text-slate-500";
};

const getEmploymentTypeLabel = (type: string) => {
  switch (type) {
    case "FULL_TIME":
      return "Full Time";

    case "PART_TIME":
      return "Part Time";

    case "INTERN":
      return "Intern";

    case "FREELANCER":
      return "Freelancer";

    default:
      return type || "Not available";
  }
};

const formatDate = (date?: string | null) => {
  if (!date) return "Not added";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date?: string | null) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function EmployeeDetails({
  employee,
}: EmployeeDetailsProps) {
  const employeeName =
    `${employee.first_name} ${employee.last_name}`.trim();

  const initials = (
    `${employee.first_name?.charAt(0) || ""}${
      employee.last_name?.charAt(0) || ""
    }`
  ).toUpperCase();

  const employeeStatus = getStatusLabel(employee.status);

  return (
    <div
      className={`${poppins.className} task-scroll box-border w-full min-w-0 max-w-full space-y-5 overflow-x-clip overflow-y-auto`}
    >
      {/* =====================================================
          PROFILE HEADER
      ===================================================== */}

      <div className="relative w-full min-w-0 overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/60 p-3 shadow-sm sm:p-5">

        {/* Decorative Background */}

        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-200/30 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-200/30 blur-3xl" />

        <div className="relative flex min-w-0 items-center gap-3 sm:gap-4">

          {/* Profile Image */}

          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-indigo-100 bg-white text-sm font-bold text-[#2E3192] shadow-sm sm:h-14 sm:w-14">
            {employee.profile_image ? (
              <img
                src={employee.profile_image}
                alt={employeeName}
                className="h-full w-full object-cover"
              />
            ) : (
              initials || <User size={22} />
            )}
          </div>

          {/* Profile Information */}

          <div className="min-w-0 flex-1">

            <div className="flex min-w-0 flex-wrap items-center gap-2">

              <h2 className="max-w-full break-words text-sm font-bold leading-6 text-slate-800 sm:text-base">
                {employeeName || "Employee"}
              </h2>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusClass(
                  employee.status
                )}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    employee.status === "ACTIVE"
                      ? "bg-[#2E3192]"
                      : "bg-slate-400"
                  }`}
                />

                {employeeStatus}
              </span>

            </div>

            <p className="mt-0.5 break-all text-xs font-medium text-slate-500">
              {employee.email || "No email available"}
            </p>

            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#2E3192]">
              Employee Profile
            </p>

          </div>

          {/* Header Icon */}

          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm sm:flex">
            <UserRound size={19} />
          </div>

        </div>

        {/* Designation */}

        <div className="relative mt-3 flex items-center gap-2 border-t border-indigo-100/70 pt-3">

          <BriefcaseBusiness
            size={13}
            className="shrink-0 text-[#2E3192]"
          />

          <p className="min-w-0 break-words text-xs font-semibold text-slate-600">
            {employee.designation || employee.role || "Employee"}
          </p>

        </div>

      </div>

      {/* =====================================================
          BASIC INFORMATION
      ===================================================== */}

      <DetailSection
        title="Basic Information"
        icon={<UserRound size={15} />}
      >
        <DetailItem
          icon={<User size={15} />}
          label="Employee Name"
          value={employeeName || "Not available"}
        />

        <DetailItem
          icon={<Mail size={15} />}
          label="Email Address"
          value={employee.email || "Not available"}
        />

        <DetailItem
          icon={<Phone size={15} />}
          label="Phone Number"
          value={employee.phone || "Not added"}
        />

        <DetailItem
          icon={<Hash size={15} />}
          label="Employee Code"
          value={employee.employee_code || "Not added"}
        />
      </DetailSection>

      {/* =====================================================
          EMPLOYMENT INFORMATION
      ===================================================== */}

      <DetailSection
        title="Employment Information"
        icon={<BriefcaseBusiness size={15} />}
      >
        <DetailItem
          icon={<Building2 size={15} />}
          label="Department"
          value={employee.department || "Not added"}
        />

        <DetailItem
          icon={<BadgeCheck size={15} />}
          label="Designation"
          value={employee.designation || "Not added"}
        />

        <DetailItem
          icon={<CalendarDays size={15} />}
          label="Joining Date"
          value={formatDate(employee.joining_date)}
        />

        <DetailItem
          icon={<BriefcaseBusiness size={15} />}
          label="Employment Type"
          value={getEmploymentTypeLabel(
            employee.employment_type
          )}
        />
      </DetailSection>

      {/* =====================================================
          ROLE & ACCESS
      ===================================================== */}

      <DetailSection
        title="Role & Access"
        icon={<ShieldCheck size={15} />}
      >
        <DetailItem
          icon={<ShieldCheck size={15} />}
          label="Employee Role"
          value={employee.role || "EMPLOYEE"}
        />

        <DetailItem
          icon={<LogIn size={15} />}
          label="Portal Role"
          value={employee.user?.role || "EMPLOYEE"}
        />

        <DetailItem
          icon={<Hash size={15} />}
          label="Login User ID"
          value={
            employee.user_id
              ? String(employee.user_id)
              : "Not available"
          }
        />
      </DetailSection>

      {/* =====================================================
          ACCOUNT STATUS
      ===================================================== */}

      <DetailSection
        title="Account Status"
        icon={<BadgeCheck size={15} />}
      >
        <DetailItem
          icon={<BadgeCheck size={15} />}
          label="Employee Status"
          value={employeeStatus}
          valueColor={
            employee.status === "ACTIVE"
              ? "text-[#2E3192]"
              : "text-slate-500"
          }
        />

        <DetailItem
          icon={<ShieldCheck size={15} />}
          label="Login Account Status"
          value={
            employee.user?.status === "ACTIVE"
              ? "Active"
              : employee.user?.status === "INACTIVE"
                ? "Inactive"
                : "Not available"
          }
          valueColor={
            employee.user?.status === "ACTIVE"
              ? "text-[#2E3192]"
              : "text-slate-500"
          }
        />

        <DetailItem
          icon={<Clock size={15} />}
          label="Last Login"
          value={formatDateTime(
            employee.user?.last_login
          )}
        />
      </DetailSection>

      {/* =====================================================
          RECORD INFORMATION
      ===================================================== */}

      <DetailSection
        title="Record Information"
        icon={<CalendarDays size={15} />}
      >
        <DetailItem
          icon={<CalendarDays size={15} />}
          label="Created At"
          value={formatDateTime(employee.createdAt)}
        />

        <DetailItem
          icon={<Clock size={15} />}
          label="Last Updated"
          value={formatDateTime(employee.updatedAt)}
        />

        <DetailItem
          icon={<User size={15} />}
          label="Created By"
          value={
            employee.created_by
              ? String(employee.created_by)
              : "System"
          }
        />

        <DetailItem
          icon={<UserRound size={15} />}
          label="Updated By"
          value={
            employee.updated_by
              ? String(employee.updated_by)
              : "System"
          }
        />
      </DetailSection>

    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

interface DetailSectionProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}

function DetailSection({
  title,
  icon,
  children,
}: DetailSectionProps) {
  return (
    <section className="w-full min-w-0">

      {/* Section Heading */}

      <div className="mb-2 flex items-center gap-2">

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600">
          {title}
        </h3>

      </div>

      {/* Section Content */}

      <div className="grid w-full min-w-0 grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm transition-colors duration-200 hover:border-indigo-100 sm:grid-cols-2 sm:p-3">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

interface DetailItemProps {
  icon: ReactNode;
  label: string;
  value: string;
  valueColor?: string;
}

function DetailItem({
  icon,
  label,
  value,
  valueColor = "text-slate-700",
}: DetailItemProps) {
  return (
    <div className="group box-border flex w-full min-w-0 max-w-full items-start gap-2 overflow-hidden rounded-xl border border-transparent bg-slate-50/70 px-2.5 py-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/40 sm:gap-3 sm:px-3">

      {/* Icon */}

      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm transition-colors duration-200 group-hover:border-indigo-100 group-hover:text-[#2E3192]">
        {icon}
      </div>

      {/* Label & Value */}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-medium leading-4 text-slate-400">
          {label}
        </p>

        <p
          className={`mt-0.5 break-words text-xs font-semibold leading-5 [overflow-wrap:anywhere] ${valueColor}`}
        >
          {value}
        </p>

      </div>

    </div>
  );
}
