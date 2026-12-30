
"use client";

import {
  Eye,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Target,
  UserRound,
  TrendingUp,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  EmployeeMonthlyPerformance,
} from "@/src/types/admin/employeePerformance.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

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
   LOADING SKELETON
========================================================= */

const TableSkeleton = () => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]">

      <div className="relative border-b border-slate-100 p-4 sm:p-5">
        <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        <div className="flex items-center gap-3">
          <div className="h-11 w-11 animate-pulse rounded-xl bg-indigo-50" />

          <div className="space-y-2">
            <div className="h-5 w-44 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto p-4 sm:p-5">
        <div className="min-w-[850px] space-y-4">
          <div className="grid grid-cols-8 gap-4 rounded-xl bg-slate-50 p-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-3 animate-pulse rounded bg-slate-200"
              />
            ))}
          </div>

          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-8 items-center gap-4 border-b border-slate-100 py-4"
            >
              {Array.from({ length: 8 }).map((_, itemIndex) => (
                <div
                  key={itemIndex}
                  className="h-8 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ))}
        </div>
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

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
        <Users size={25} strokeWidth={1.8} />
      </div>

      <h3 className="mt-4 text-base font-bold text-slate-900">
        No Employee Performance Found
      </h3>

      <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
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
    <div className="min-w-[115px]">

      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-bold tabular-nums text-slate-800">
          {formatPercentage(value)}
        </span>

        <TrendingUp
          size={13}
          className="text-[#2E3192]"
        />
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#2E3192] to-indigo-400 transition-all duration-500"
          style={{
            width: `${safeValue}%`,
          }}
        />
      </div>

    </div>
  );
};

/* =========================================================
   METRIC CELL
========================================================= */

const MetricCell = ({
  value,
  icon: Icon,
  iconClass,
}: {
  value: number;
  icon: React.ElementType;
  iconClass: string;
}) => {
  return (
    <div className="inline-flex items-center gap-2">
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconClass}`}>
        <Icon size={15} strokeWidth={1.9} />
      </div>

      <span className="text-sm font-semibold tabular-nums text-slate-700">
        {formatNumber(value)}
      </span>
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
      <div className={`${poppins.className} overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]`}>
        <div className="relative border-b border-slate-100 p-4 sm:p-5">

          <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
              <Users size={21} />
            </div>

            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-900">
                Employee Performance
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Individual employee task performance
              </p>
            </div>
          </div>
        </div>

        <EmptyState />
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <section className={`${poppins.className} w-full min-w-0`}>

      <div className="group relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_10px_30px_rgba(46,49,146,0.06)]">

        {/* TOP ACCENT */}

        <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-50/60 blur-3xl" />

        {/* HEADER */}

        <div className="relative flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
              <Users size={21} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Employee Performance
              </h2>

              <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                Individual employee task performance
              </p>
            </div>

          </div>

          {/* EMPLOYEE COUNT */}

          <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2">

            <Users
              size={16}
              className="text-[#2E3192]"
            />

            <span className="text-xs font-semibold text-[#2E3192]">
              {formatNumber(employees.length)} Employees
            </span>

          </div>

        </div>

        {/* TABLE */}

        <div className="relative overflow-x-auto">

          <table className="w-full min-w-[950px] border-collapse text-left">

            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">

                <th className="whitespace-nowrap px-5 py-4 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:text-[11px]">
                  Employee
                </th>

                <th className="whitespace-nowrap px-4 py-4 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:text-[11px]">
                  Assigned
                </th>

                <th className="whitespace-nowrap px-4 py-4 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:text-[11px]">
                  Completed
                </th>

                <th className="whitespace-nowrap px-4 py-4 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:text-[11px]">
                  Pending
                </th>

                <th className="whitespace-nowrap px-4 py-4 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:text-[11px]">
                  Overdue
                </th>

                <th className="whitespace-nowrap px-4 py-4 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:text-[11px]">
                  Completion Rate
                </th>

                <th className="whitespace-nowrap px-4 py-4 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:text-[11px]">
                  On-Time Rate
                </th>

                <th className="whitespace-nowrap px-5 py-4 text-right text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 sm:text-[11px]">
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
                    className="group/row transition-colors duration-200 hover:bg-indigo-50/30"
                  >

                    {/* EMPLOYEE */}

                    <td className="whitespace-nowrap px-5 py-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-xs font-bold text-[#2E3192] shadow-sm transition-transform duration-200 group-hover/row:scale-105">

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
                          <p className="max-w-[220px] truncate text-xs font-bold text-slate-800 sm:text-sm">
                            {employeeName}
                          </p>

                          <p className="mt-1 max-w-[220px] truncate text-[10px] text-slate-500 sm:text-xs">
                            {employeeEmail}
                          </p>
                        </div>

                      </div>

                    </td>

                    {/* ASSIGNED */}

                    <td className="whitespace-nowrap px-4 py-4">
                      <MetricCell
                        value={employee.summary.assigned}
                        icon={Target}
                        iconClass="bg-indigo-50 text-[#2E3192]"
                      />
                    </td>

                    {/* COMPLETED */}

                    <td className="whitespace-nowrap px-4 py-4">
                      <MetricCell
                        value={employee.summary.completed}
                        icon={CheckCircle2}
                        iconClass="bg-emerald-50 text-emerald-600"
                      />
                    </td>

                    {/* PENDING */}

                    <td className="whitespace-nowrap px-4 py-4">
                      <MetricCell
                        value={employee.summary.pending}
                        icon={Clock}
                        iconClass="bg-amber-50 text-amber-600"
                      />
                    </td>

                    {/* OVERDUE */}

                    <td className="whitespace-nowrap px-4 py-4">
                      <MetricCell
                        value={employee.summary.overdue}
                        icon={AlertTriangle}
                        iconClass="bg-rose-50 text-rose-600"
                      />
                    </td>

                    {/* COMPLETION RATE */}

                    <td className="whitespace-nowrap px-4 py-4">
                      <CompletionProgress
                        value={employee.rates.completionRate}
                      />
                    </td>

                    {/* ON-TIME RATE */}

                    <td className="whitespace-nowrap px-4 py-4">
                      <span className="inline-flex items-center rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold tabular-nums text-emerald-700">
                        {formatPercentage(employee.rates.onTimeRate)}
                      </span>
                    </td>

                    {/* ACTION */}

                    <td className="whitespace-nowrap px-5 py-4 text-right">

                      <button
                        type="button"
                        onClick={() =>
                          onViewDetails(employee.employeeId)
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4145ad] px-3 py-2.5 text-[11px] font-semibold text-white shadow-[0_3px_10px_rgba(46,49,146,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_15px_rgba(46,49,146,0.24)] active:scale-95 sm:text-xs"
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

        {/* FOOTER */}

        <div className="relative flex flex-col gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">

          <p className="text-[11px] font-medium text-slate-500">
            Showing{" "}
            <span className="font-bold text-slate-800">
              {formatNumber(employees.length)}
            </span>{" "}
            employees
          </p>

          <p className="text-[10px] text-slate-400 sm:text-xs">
            Select View Details to see individual performance
          </p>

        </div>

      </div>

    </section>
  );
};

export default EmployeePerformanceTable;
