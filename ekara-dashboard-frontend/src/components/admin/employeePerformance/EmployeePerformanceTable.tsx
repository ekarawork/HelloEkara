
"use client";

import {
  Eye,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Target,
  UserRound,
} from "lucide-react";

import type {
  EmployeeMonthlyPerformance,
} from "@/src/types/admin/employeePerformance.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeePerformanceTableProps {
  employees: EmployeeMonthlyPerformance[];
  isLoading?: boolean;
  onViewDetails: (employeeId: number) => void;
}

/* =========================================================
   HELPERS
========================================================= */

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("en-IN").format(
    Number.isFinite(value) ? value : 0
  );
};

const formatPercentage = (value: number): string => {
  if (!Number.isFinite(value)) return "0.0%";

  return `${value.toFixed(1)}%`;
};

const getInitials = (name: string | null): string => {
  if (!name?.trim()) return "EM";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

/* =========================================================
   SHARED CARD STYLES
========================================================= */

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]";

const shineClassName =
  "pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50";

/* =========================================================
   LOADING SKELETON
========================================================= */

const TableSkeleton = () => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
      <div className="border-b border-slate-200 p-5">
        <div className="h-5 w-48 animate-pulse rounded bg-slate-100" />
        <div className="mt-2 h-3 w-64 animate-pulse rounded bg-slate-100" />
      </div>

      <div className="space-y-5 p-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-6 gap-4"
          >
            {Array.from({ length: 6 }).map((_, itemIndex) => (
              <div
                key={itemIndex}
                className="h-8 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

/* =========================================================
   EMPTY STATE
========================================================= */

const EmptyState = () => {
  return (
    <div className="px-5 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
        <Users size={23} strokeWidth={1.8} />
      </div>

      <h3 className="mt-4 text-base font-semibold text-slate-900">
        No Employee Performance Found
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        No employees have recorded tasks for the selected month.
      </p>
    </div>
  );
};

/* =========================================================
   COMPLETION PROGRESS
========================================================= */

const CompletionProgress = ({
  value,
}: {
  value: number;
}) => {
  const safeValue = Math.min(
    100,
    Math.max(0, Number.isFinite(value) ? value : 0)
  );

  return (
    <div className="min-w-[120px]">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">
          {formatPercentage(value)}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-[#1E3A8A] transition-all duration-300"
          style={{
            width: `${safeValue}%`,
          }}
        />
      </div>
    </div>
  );
};

/* =========================================================
   COMPONENT
========================================================= */

const EmployeePerformanceTable = ({
  employees,
  isLoading = false,
  onViewDetails,
}: EmployeePerformanceTableProps) => {

  /* ================= LOADING ================= */

  if (isLoading) {
    return <TableSkeleton />;
  }

  /* ================= EMPTY ================= */

  if (!employees || employees.length === 0) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Employee Performance
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Individual employee task performance
          </p>
        </div>

        <EmptyState />
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

      {/* ================= HEADER ================= */}

      <div className="relative flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl" />

        <div className="relative">
          <h2 className="text-base font-semibold text-slate-900">
            Employee Performance
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Individual employee task performance
          </p>
        </div>

        <div className="relative inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
          <Users
            size={16}
            className="text-[#1E3A8A]"
          />

          <span>
            {formatNumber(employees.length)} Employees
          </span>
        </div>
      </div>

      {/* ================= TABLE ================= */}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse text-left">

          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Employee
              </th>

              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Assigned
              </th>

              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Completed
              </th>

              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pending
              </th>

              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Overdue
              </th>

              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Completion Rate
              </th>

              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                On-Time Rate
              </th>

              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Action
              </th>

            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {employees.map((employee) => {

              const employeeName =
                employee.employeeName?.trim() ||
                `Employee #${employee.employeeId}`;

              const employeeEmail =
                employee.employeeEmail?.trim() ||
                "Email not available";

              return (
                <tr
                  key={employee.employeeId}
                  className="transition-colors duration-200 hover:bg-slate-50/80"
                >

                  {/* EMPLOYEE */}

                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-100 bg-blue-50 text-sm font-bold text-[#1E3A8A]">

                        {employee.profileImage ? (
                          <img
                            src={employee.profileImage}
                            alt={employeeName}
                            className="h-full w-full object-cover"
                          />
                        ) : employee.employeeName ? (
                          getInitials(employee.employeeName)
                        ) : (
                          <UserRound
                            size={19}
                            strokeWidth={1.8}
                          />
                        )}

                      </div>

                      <div className="min-w-0">
                        <p className="max-w-[220px] truncate text-sm font-semibold text-slate-800">
                          {employeeName}
                        </p>

                        <p className="mt-0.5 max-w-[220px] truncate text-xs text-slate-500">
                          {employeeEmail}
                        </p>
                      </div>

                    </div>
                  </td>

                  {/* ASSIGNED */}

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <Target
                        size={16}
                        className="text-[#1E3A8A]"
                      />

                      <span className="text-sm font-medium text-slate-700">
                        {formatNumber(employee.summary.assigned)}
                      </span>
                    </div>
                  </td>

                  {/* COMPLETED */}

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        size={16}
                        className="text-emerald-600"
                      />

                      <span className="text-sm font-medium text-slate-700">
                        {formatNumber(employee.summary.completed)}
                      </span>
                    </div>
                  </td>

                  {/* PENDING */}

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <Clock
                        size={16}
                        className="text-amber-500"
                      />

                      <span className="text-sm font-medium text-slate-700">
                        {formatNumber(employee.summary.pending)}
                      </span>
                    </div>
                  </td>

                  {/* OVERDUE */}

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        size={16}
                        className="text-red-500"
                      />

                      <span className="text-sm font-medium text-slate-700">
                        {formatNumber(employee.summary.overdue)}
                      </span>
                    </div>
                  </td>

                  {/* COMPLETION RATE */}

                  <td className="px-4 py-4">
                    <CompletionProgress
                      value={employee.rates.completionRate}
                    />
                  </td>

                  {/* ON-TIME RATE */}

                  <td className="px-4 py-4">
                    <span className="text-sm font-semibold text-slate-800">
                      {formatPercentage(employee.rates.onTimeRate)}
                    </span>
                  </td>

                  {/* ACTION */}

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onViewDetails(employee.employeeId)
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1E3A8A] transition-all duration-200 hover:border-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white"
                      aria-label={`View performance details for ${employeeName}`}
                    >
                      <Eye size={15} />
                      View Details
                    </button>
                  </td>

                </tr>
              );
            })}

          </tbody>
        </table>
      </div>

      {/* ================= FOOTER ================= */}

      <div className="flex flex-col gap-1 border-t border-slate-200 bg-slate-50/70 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">

        <p className="text-xs font-medium text-slate-500">
          Showing {formatNumber(employees.length)} employees
        </p>

        <p className="text-xs text-slate-500">
          Select View Details to see individual performance
        </p>

      </div>

    </div>
  );
};

export default EmployeePerformanceTable;
