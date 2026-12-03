
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  UserRound,
  X,
} from "lucide-react";

/* =========================================================
   ADMIN COMPONENTS
========================================================= */

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import EmployeePerformanceFilters from "@/src/components/admin/employeePerformance/EmployeePerformanceFilters";
import EmployeePerformanceOverview from "@/src/components/admin/employeePerformance/EmployeePerformanceOverview";
import EmployeePerformanceTable from "@/src/components/admin/employeePerformance/EmployeePerformanceTable";
import EmployeePerformanceComparison from "@/src/components/admin/employeePerformance/EmployeePerformanceComparison";

/* =========================================================
   HOOK
========================================================= */

import useEmployeePerformance from "@/src/hooks/admin/useEmployeePerformance";

/* =========================================================
   TYPES
========================================================= */

import type {
  AllEmployeesMonthlyPerformanceData,
  EmployeeMonthlyPerformanceData,
  EmployeePerformanceComparisonData,
} from "@/src/types/admin/employeePerformance.types";

/* =========================================================
   SHARED CARD STYLE
========================================================= */

const cardClassName =
  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]";

const shineClassName =
  "pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50";

/* =========================================================
   EMPLOYEE SUMMARY CARD
========================================================= */

interface EmployeeSummaryCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
}

const EmployeeSummaryCard = ({
  title,
  value,
  description,
  icon: Icon,
}: EmployeeSummaryCardProps) => {
  return (
    <div className={cardClassName}>
      <div className={shineClassName} />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </h3>

          <p className="mt-1.5 text-xs font-medium text-emerald-600">
            {description}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A] transition-transform duration-300 group-hover:scale-105">
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   EMPLOYEE SUMMARY SKELETON
========================================================= */

const EmployeeSummarySkeleton = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="h-4 w-28 rounded bg-slate-100" />
              <div className="h-8 w-20 rounded bg-slate-100" />
              <div className="h-3 w-32 rounded bg-slate-100" />
            </div>

            <div className="h-11 w-11 rounded-xl bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
};

/* =========================================================
   PAGE
========================================================= */

export default function EmployeePerformancePage() {
  /* =======================================================
     HOOK
  ======================================================= */

  const {
    getAllEmployeesMonthlyPerformance,
    getEmployeeMonthlyPerformance,
    getEmployeePerformanceComparison,
    isLoading,
  } = useEmployeePerformance();

  /* =======================================================
     CURRENT DATE
  ======================================================= */

  const [initialDate] = useState(() => new Date());

  /* =======================================================
     FILTER STATES
  ======================================================= */

  // Draft filters - values currently selected in filter component.
  const [month, setMonth] = useState<number>(
    initialDate.getMonth() + 1
  );

  const [year, setYear] = useState<number>(
    initialDate.getFullYear()
  );

  // Applied filters - values used for API requests.
  const [appliedMonth, setAppliedMonth] = useState<number>(
    initialDate.getMonth() + 1
  );

  const [appliedYear, setAppliedYear] = useState<number>(
    initialDate.getFullYear()
  );

  /* =======================================================
     DATA STATES
  ======================================================= */

  const [performanceData, setPerformanceData] =
    useState<AllEmployeesMonthlyPerformanceData | null>(
      null
    );

  const [selectedEmployeeData, setSelectedEmployeeData] =
    useState<EmployeeMonthlyPerformanceData | null>(
      null
    );

  const [
    selectedEmployeeComparison,
    setSelectedEmployeeComparison,
  ] = useState<EmployeePerformanceComparisonData | null>(
    null
  );

  const [selectedEmployeeId, setSelectedEmployeeId] =
    useState<number | null>(null);

  /* =======================================================
     LOAD TEAM PERFORMANCE
  ======================================================= */

  const loadEmployeePerformance = useCallback(
    async (
      selectedMonth: number,
      selectedYear: number
    ) => {
      const data =
        await getAllEmployeesMonthlyPerformance({
          month: selectedMonth,
          year: selectedYear,
        });

      if (data) {
        setPerformanceData(data);
      }
    },
    [getAllEmployeesMonthlyPerformance]
  );

  /* =======================================================
     INITIAL LOAD / APPLIED FILTER CHANGE
  ======================================================= */

  useEffect(() => {
    loadEmployeePerformance(appliedMonth, appliedYear);
  }, [
    loadEmployeePerformance,
    appliedMonth,
    appliedYear,
  ]);

  /* =======================================================
     CLEAR SELECTED EMPLOYEE
  ======================================================= */

  const clearSelectedEmployee = useCallback(() => {
    setSelectedEmployeeId(null);
    setSelectedEmployeeData(null);
    setSelectedEmployeeComparison(null);
  }, []);

  /* =======================================================
     APPLY FILTERS
  ======================================================= */

  const handleApplyFilters = useCallback(() => {
    clearSelectedEmployee();

    setAppliedMonth(month);
    setAppliedYear(year);
  }, [
    clearSelectedEmployee,
    month,
    year,
  ]);

  /* =======================================================
     RESET FILTERS
  ======================================================= */

  const handleResetFilters = useCallback(() => {
    const resetMonth = initialDate.getMonth() + 1;
    const resetYear = initialDate.getFullYear();

    setMonth(resetMonth);
    setYear(resetYear);

    clearSelectedEmployee();

    setAppliedMonth(resetMonth);
    setAppliedYear(resetYear);
  }, [
    initialDate,
    clearSelectedEmployee,
  ]);

  /* =======================================================
     VIEW EMPLOYEE DETAILS
  ======================================================= */

  const handleViewEmployeeDetails = useCallback(
    async (employeeId: number) => {
      setSelectedEmployeeId(employeeId);

      setSelectedEmployeeData(null);
      setSelectedEmployeeComparison(null);

      /* ================================================
         MONTHLY PERFORMANCE
      ================================================ */

      const monthlyData =
        await getEmployeeMonthlyPerformance(
          employeeId,
          {
            month: appliedMonth,
            year: appliedYear,
          }
        );

      if (monthlyData) {
        setSelectedEmployeeData(monthlyData);
      }

      /* ================================================
         MONTHLY COMPARISON
      ================================================ */

      const comparisonData =
        await getEmployeePerformanceComparison(
          employeeId,
          {
            month: appliedMonth,
            year: appliedYear,
          }
        );

      if (comparisonData) {
        setSelectedEmployeeComparison(comparisonData);
      }
    },
    [
      getEmployeeMonthlyPerformance,
      getEmployeePerformanceComparison,
      appliedMonth,
      appliedYear,
    ]
  );

  /* =======================================================
   SELECTED EMPLOYEE INFORMATION
======================================================= */

const selectedEmployee = performanceData?.employees.find(
  (employee) => employee.employeeId === selectedEmployeeId
);

const selectedEmployeeName =
  selectedEmployee?.employeeName?.trim() ||
  `Employee #${selectedEmployeeId}`;

const selectedEmployeeEmail =
  selectedEmployee?.employeeEmail?.trim() ||
  "Email not available";

  /* =======================================================
     SELECTED EMPLOYEE MONTHLY SUMMARY
  ======================================================= */

  const selectedSummary =
    selectedEmployeeData?.summary;

  const selectedRates =
    selectedEmployeeData?.rates;

  /* =======================================================
     SELECTED EMPLOYEE SUMMARY CARDS
  ======================================================= */

  const selectedSummaryCards: EmployeeSummaryCardProps[] =
    selectedSummary && selectedRates
      ? [
          {
            title: "Assigned Tasks",
            value: selectedSummary.assigned,
            description: "Total assigned tasks",
            icon: Target,
          },
          {
            title: "Completed Tasks",
            value: selectedSummary.completed,
            description: "Successfully completed",
            icon: CheckCircle2,
          },
          {
            title: "Pending Tasks",
            value: selectedSummary.pending,
            description: "Tasks awaiting completion",
            icon: Clock,
          },
          {
            title: "Completion Rate",
            value: `${selectedRates.completionRate.toFixed(1)}%`,
            description: "Overall completion rate",
            icon: TrendingUp,
          },
        ]
      : [];

  /* =======================================================
     FORMATTED MONTH
  ======================================================= */

  const formattedMonth = new Date(
    appliedYear,
    appliedMonth - 1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute
      allowedRoles={["SUPER_ADMIN", "ADMIN"]}
    >
      <div className="min-h-screen bg-slate-50">

        {/* =================================================
            NAVBAR
        ================================================= */}

        <AdminNavbar />

        {/* =================================================
            MAIN CONTENT
        ================================================= */}

        <main className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-5 lg:px-6">

          {/* ===============================================
              PAGE HEADER
          =============================================== */}

          <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
                <Activity
                  size={22}
                  strokeWidth={1.8}
                />
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Employee Performance
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Monitor and analyze employee task performance
                </p>
              </div>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
              <CalendarDays
                size={17}
                className="text-[#1E3A8A]"
              />

              <span>{formattedMonth}</span>
            </div>
          </section>

          {/* ===============================================
              FILTERS
          =============================================== */}

          <EmployeePerformanceFilters
            month={month}
            year={year}
            onMonthChange={setMonth}
            onYearChange={setYear}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
            isLoading={isLoading}
          />

          {/* ===============================================
              TEAM PERFORMANCE OVERVIEW
          =============================================== */}

          <EmployeePerformanceOverview
            data={performanceData}
            isLoading={isLoading}
          />

          {/* ===============================================
              EMPLOYEE PERFORMANCE TABLE
          =============================================== */}

          <EmployeePerformanceTable
            employees={performanceData?.employees ?? []}
            isLoading={isLoading}
            onViewDetails={handleViewEmployeeDetails}
          />

          {/* ===============================================
              SELECTED EMPLOYEE DETAILS
          =============================================== */}

          {selectedEmployeeId !== null && (
            <section
              id="employee-performance-details"
              className="scroll-mt-24 space-y-6"
            >


{/* =========================================
    SECTION HEADER
========================================= */}

<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
  <div className="flex items-center gap-3">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
      <UserRound
        size={21}
        strokeWidth={1.8}
      />
    </div>

    <div className="min-w-0">
      <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
        {selectedEmployeeName}
      </h2>

      <p className="mt-0.5 text-sm text-slate-500">
        {selectedEmployeeEmail}
      </p>
    </div>
  </div>

  <button
    type="button"
    onClick={clearSelectedEmployee}
    className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
  >
    <X size={16} />
    Close Details
  </button>
</div>


              {/* =========================================
                  EMPLOYEE MONTHLY SUMMARY
              ========================================= */}

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold tracking-tight text-slate-900">
                    Monthly Performance Summary
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedEmployeeData
                      ? new Date(
                          selectedEmployeeData.year,
                          selectedEmployeeData.month - 1
                        ).toLocaleDateString("en-IN", {
                          month: "long",
                          year: "numeric",
                        })
                      : formattedMonth}
                  </p>
                </div>

                {selectedSummary && selectedRates ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {selectedSummaryCards.map((card) => (
                      <EmployeeSummaryCard
                        key={card.title}
                        {...card}
                      />
                    ))}
                  </div>
                ) : (
                  <EmployeeSummarySkeleton />
                )}
              </div>

              {/* =========================================
                  EMPLOYEE COMPARISON
              ========================================= */}

              <EmployeePerformanceComparison
  data={selectedEmployeeComparison}
  isLoading={
    isLoading &&
    selectedEmployeeComparison === null
  }
  employeeName={selectedEmployeeName}
  employeeEmail={selectedEmployeeEmail}
/>
            </section>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
