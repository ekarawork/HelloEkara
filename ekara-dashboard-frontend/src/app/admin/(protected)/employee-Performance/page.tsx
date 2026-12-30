
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  UserRound,
  X,
  RefreshCw,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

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
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   ANIMATION VARIANTS
========================================================= */

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -12,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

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

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192] transition-transform duration-300 group-hover:scale-105">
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

  const [month, setMonth] = useState<number>(
    initialDate.getMonth() + 1
  );

  const [year, setYear] = useState<number>(
    initialDate.getFullYear()
  );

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
    void loadEmployeePerformance(appliedMonth, appliedYear);
  }, [
    loadEmployeePerformance,
    appliedMonth,
    appliedYear,
  ]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    await loadEmployeePerformance(
      appliedMonth,
      appliedYear
    );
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
      <div className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}>

        {/* =================================================
            NAVBAR
        ================================================= */}

        <AdminNavbar />

        {/* =================================================
            MAIN CONTENT WRAPPER
        ================================================= */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-3 py-4 sm:px-4 lg:px-5 lg:py-5"
          >
            {/* Decorative Background */}

            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-50/70 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <Activity
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Employee Performance
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Monitor and analyze employee task performance.
                  </p>
                </div>
              </div>

              {/* RIGHT ACTIONS */}

              <div className="flex flex-wrap items-center gap-2">

                {/* SELECTED MONTH */}

                <div className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 shadow-sm sm:text-sm">
                  <CalendarDays
                    size={16}
                    className="text-[#2E3192]"
                  />

                  <span>{formattedMonth}</span>
                </div>

                {/* REFRESH BUTTON */}

                <button
                  type="button"
                  onClick={() => {
                    void handleRefresh();
                  }}
                  disabled={isLoading}
                  className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >
                  <RefreshCw
                    size={15}
                    strokeWidth={2}
                    className={isLoading ? "animate-spin" : ""}
                  />

                  <span>
                    {isLoading ? "Refreshing..." : "Refresh"}
                  </span>
                </button>
              </div>
            </div>
          </motion.header>

          {/* =================================================
              PAGE CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full min-w-0 space-y-2 lg:space-y-3"
            >

              {/* ===============================================
                  FILTERS
              =============================================== */}

              <motion.div
                variants={itemVariants}
                className="min-w-0"
              >
                <EmployeePerformanceFilters
                  month={month}
                  year={year}
                  onMonthChange={setMonth}
                  onYearChange={setYear}
                  onApply={handleApplyFilters}
                  onReset={handleResetFilters}
                  isLoading={isLoading}
                />
              </motion.div>

              {/* ===============================================
                  TEAM PERFORMANCE OVERVIEW
              =============================================== */}

              <motion.div
                variants={itemVariants}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
                <EmployeePerformanceOverview
                  data={performanceData}
                  isLoading={isLoading}
                />
              </motion.div>

              {/* ===============================================
                  EMPLOYEE PERFORMANCE TABLE
              =============================================== */}

              <motion.div
                variants={itemVariants}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
                <EmployeePerformanceTable
                  employees={performanceData?.employees ?? []}
                  isLoading={isLoading}
                  onViewDetails={handleViewEmployeeDetails}
                />
              </motion.div>

              {/* ===============================================
                  SELECTED EMPLOYEE DETAILS
              =============================================== */}

              {selectedEmployeeId !== null && (
                <motion.section
                  id="employee-performance-details"
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  className="min-w-0 scroll-mt-24 space-y-3 lg:space-y-4"
                >

                  {/* =========================================
                      SECTION HEADER
                  ========================================= */}

                  <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-5">

                    <div className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-indigo-50/70 blur-2xl" />

                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
                          <UserRound
                            size={21}
                            strokeWidth={1.8}
                          />
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            {selectedEmployeeName}
                          </h2>

                          <p className="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">
                            {selectedEmployeeEmail}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={clearSelectedEmployee}
                        className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-95 sm:text-sm"
                      >
                        <X size={16} />
                        Close Details
                      </button>
                    </div>
                  </div>

                  {/* =========================================
                      EMPLOYEE MONTHLY SUMMARY
                  ========================================= */}

                  <div className="space-y-3">

                    <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h3 className="text-base font-bold tracking-tight text-slate-900">
                          Monthly Performance Summary
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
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
                    </div>

                    {selectedSummary && selectedRates ? (
                      <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
                      >
                        {selectedSummaryCards.map((card) => (
                          <motion.div
                            key={card.title}
                            variants={itemVariants}
                            className="min-w-0"
                          >
                            <EmployeeSummaryCard
                              {...card}
                            />
                          </motion.div>
                        ))}
                      </motion.div>
                    ) : (
                      <EmployeeSummarySkeleton />
                    )}
                  </div>

                  {/* =========================================
                      EMPLOYEE COMPARISON
                  ========================================= */}

                  <motion.div
                    variants={itemVariants}
                    className="min-w-0"
                  >
                    <EmployeePerformanceComparison
                      data={selectedEmployeeComparison}
                      isLoading={
                        isLoading &&
                        selectedEmployeeComparison === null
                      }
                      employeeName={selectedEmployeeName}
                      employeeEmail={selectedEmployeeEmail}
                    />
                  </motion.div>

                </motion.section>
              )}

            </motion.div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
