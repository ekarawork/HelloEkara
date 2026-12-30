
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  ClipboardList,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import EmployeeTaskStats from "@/src/components/admin/employeeTask/EmployeeTaskStats";
import EmployeeTaskFilters from "@/src/components/admin/employeeTask/EmployeeTaskFilters";
import EmployeeTaskDetails from "@/src/components/admin/employeeTask/EmployeeTaskDetails";
import EmployeeTaskTable from "@/src/components/admin/employeeTask/EmployeeTaskTable";
import EmployeePagination from "@/src/components/admin/employeeTask/EmployeePagination";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import useEmployeeTasks from "@/src/hooks/admin/useEmployeeTasks";
import useEmployee from "@/src/hooks/admin/useEmployee";

import type {
  EmployeeTask,
  EmployeeTaskListQuery,
  ReviewEmployeeTaskOverdueReasonPayload,
} from "@/src/types/admin/employeeTask.types";

import type {
  Employee,
} from "@/src/types/admin/employee.types";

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
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -10,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

/* =========================================================
   PAGE
========================================================= */

export default function AdminEmployeeTasksPage() {

  /* =======================================================
     TASK LIST
  ======================================================= */

  const [tasks, setTasks] = useState<EmployeeTask[]>([]);

  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize] = useState(10);

  const [totalPages, setTotalPages] = useState(1);

  const [totalCount, setTotalCount] = useState(0);

  /* =======================================================
     TASK STATS
  ======================================================= */

  const [taskStats, setTaskStats] = useState({
    totalTasks: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
  });

  const [hasLoadedTasks, setHasLoadedTasks] = useState(false);

  /* =======================================================
     FILTERS
  ======================================================= */

  const [filters, setFilters] = useState<EmployeeTaskListQuery>({
    search: "",
    employee_id: undefined,
    status: undefined,
    priority: undefined,
    category: undefined,
    start_date: undefined,
    end_date: undefined,
    due_start_date: undefined,
    due_end_date: undefined,
  });

  /* =======================================================
     EMPLOYEES
  ======================================================= */

  const [employees, setEmployees] = useState<Employee[]>([]);

  /* =======================================================
     TASK DETAILS
  ======================================================= */

  const [selectedTask, setSelectedTask] =
    useState<EmployeeTask | null>(null);

  const [isReviewingOverdueReason, setIsReviewingOverdueReason] =
    useState(false);

  const [isTaskDetailsOpen, setIsTaskDetailsOpen] =
    useState(false);

  /* =======================================================
     HOOKS
  ======================================================= */

  const {
    getEmployeeTasks,
    getEmployeeTask,
    reviewEmployeeTaskOverdueReason,
    isLoading,
    error,
    clearError,
  } = useEmployeeTasks();

  const {
    getEmployees,
  } = useEmployee();

  /* =======================================================
     LOAD TASKS
  ======================================================= */

  const loadTasks = useCallback(async () => {

    const data = await getEmployeeTasks({
      ...filters,
      page: currentPage,
      limit: pageSize,
      search: filters.search?.trim() || undefined,
    });

    if (data) {

      const newTotalPages = data.totalPages || 1;

      setTasks(data.rows || []);
      setTotalPages(newTotalPages);
      setTotalCount(data.count || 0);

      setTaskStats({
        totalTasks: data.stats?.totalTasks ?? data.count ?? 0,
        pending: data.stats?.pending ?? 0,
        inProgress: data.stats?.inProgress ?? 0,
        completed: data.stats?.completed ?? 0,
        overdue: data.stats?.overdue ?? 0,
      });

      if (currentPage > newTotalPages) {
        setCurrentPage(newTotalPages);
      }
    }

    setHasLoadedTasks(true);

  }, [
    getEmployeeTasks,
    filters,
    currentPage,
    pageSize,
  ]);

  /* =======================================================
     INITIAL TASK LOAD
  ======================================================= */

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  /* =======================================================
     LOAD EMPLOYEES
  ======================================================= */

  const loadEmployees = useCallback(async () => {

    const data = await getEmployees({
      page: 1,
      limit: 1000,
    });

    if (data) {
      setEmployees(data.rows || []);
    }

  }, [getEmployees]);

  /* =======================================================
     INITIAL EMPLOYEE LOAD
  ======================================================= */

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  /* =======================================================
     FILTER CHANGE
  ======================================================= */

  const handleFilterChange = useCallback(
    (updatedFilters: EmployeeTaskListQuery) => {

      setFilters(updatedFilters);
      setCurrentPage(1);

    },
    []
  );

  /* =======================================================
     RESET FILTERS
  ======================================================= */

  const handleResetFilters = useCallback(() => {

    setFilters({
      search: "",
      employee_id: undefined,
      status: undefined,
      priority: undefined,
      category: undefined,
      start_date: undefined,
      end_date: undefined,
      due_start_date: undefined,
      due_end_date: undefined,
    });

    setCurrentPage(1);

  }, []);

  /* =======================================================
     VIEW TASK
  ======================================================= */

  const handleViewTask = useCallback(
    (task: EmployeeTask) => {

      clearError();

      setSelectedTask(task);
      setIsTaskDetailsOpen(true);

    },
    [clearError]
  );

  /* =======================================================
     REVIEW OVERDUE REASON
  ======================================================= */

  const handleReviewOverdueReason = useCallback(
    async (payload: ReviewEmployeeTaskOverdueReasonPayload) => {

      if (!selectedTask || isReviewingOverdueReason) {
        return;
      }

      setIsReviewingOverdueReason(true);

      try {

        const updatedTask =
          await reviewEmployeeTaskOverdueReason(
            selectedTask.uuid,
            payload
          );

        if (!updatedTask) {
          return;
        }

        const refreshedTask = await getEmployeeTask(
          selectedTask.uuid
        );

        setSelectedTask(refreshedTask || updatedTask);

        await loadTasks();

      } finally {

        setIsReviewingOverdueReason(false);

      }

    },
    [
      selectedTask,
      isReviewingOverdueReason,
      reviewEmployeeTaskOverdueReason,
      getEmployeeTask,
      loadTasks,
    ]
  );

  /* =======================================================
     CLOSE TASK DETAILS
  ======================================================= */

  const handleCloseTaskDetails = useCallback(() => {

    setIsTaskDetailsOpen(false);
    setSelectedTask(null);

  }, []);

  /* =======================================================
     REFRESH TASKS
  ======================================================= */

  const handleRefresh = useCallback(async () => {

    clearError();

    await loadTasks();

  }, [
    clearError,
    loadTasks,
  ]);

  /* =======================================================
     INITIAL LOADING
  ======================================================= */

  const showInitialLoading = !hasLoadedTasks && isLoading;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute
      allowedRoles={[
        "SUPER_ADMIN",
        "ADMIN",
      ]}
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
              HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-3 py-4 sm:px-4 lg:px-5 lg:py-5"
          >

            {/* DECORATIVE BACKGROUND */}

            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-50/70 blur-2xl" />

            <div className="pointer-events-none absolute -bottom-16 right-1/3 h-32 w-32 rounded-full bg-blue-50/60 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">

                  <ClipboardList
                    size={21}
                    strokeWidth={1.8}
                  />

                </div>

                <div className="min-w-0">

                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Employee Tasks
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Manage employee assignments, monitor progress and review overdue tasks.
                  </p>

                </div>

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

          </motion.header>

          {/* =================================================
              ERROR MESSAGE
          ================================================= */}

          {error && (

            <motion.section
              initial={{
                opacity: 0,
                y: -10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              className="w-full px-3 pt-3 sm:px-4 lg:px-5"
            >

              <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

                <div className="flex min-w-0 items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">

                    <RefreshCw size={17} />

                  </div>

                  <div className="min-w-0">

                    <p className="text-xs font-bold text-red-700 sm:text-sm">
                      Failed to load employee tasks
                    </p>

                    <p className="mt-1 break-words text-xs leading-5 text-red-600 sm:text-sm">
                      {error}
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={() => {
                    void handleRefresh();
                  }}
                  disabled={isLoading}
                  className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >

                  <RefreshCw
                    size={14}
                    strokeWidth={1.8}
                    className={isLoading ? "animate-spin" : ""}
                  />

                  Try Again

                </button>

              </div>

            </motion.section>

          )}

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full min-w-0 space-y-3 lg:space-y-4"
            >

              {/* =================================================
                  EMPLOYEE TASK STATS
              ================================================= */}

              <motion.section
                variants={itemVariants}
                className="w-full min-w-0"
              >

                <EmployeeTaskStats
                  stats={taskStats}
                  isLoading={showInitialLoading}
                />

              </motion.section>

              {/* =================================================
                  EMPLOYEE TASK FILTERS
              ================================================= */}

              <motion.section
                variants={itemVariants}
                className="w-full min-w-0"
              >

                <EmployeeTaskFilters
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onReset={handleResetFilters}
                  employees={employees.map((employee) => ({
                    id: employee.id,
                    first_name: employee.first_name,
                    last_name: employee.last_name,
                    employee_code: employee.employee_code,
                  }))}
                />

              </motion.section>

              {/* =================================================
                  INITIAL LOADING
              ================================================= */}

              {showInitialLoading && (

                <motion.div
                  variants={itemVariants}
                  className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-4 py-12 shadow-[0_4px_20px_rgba(15,23,42,0.025)]"
                >

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">

                    <RefreshCw
                      size={21}
                      className="animate-spin"
                    />

                  </div>

                  <p className="mt-4 text-sm font-semibold text-slate-700">
                    Loading employee tasks...
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Please wait while we fetch the latest task information.
                  </p>

                </motion.div>

              )}

              {/* =================================================
                  EMPLOYEE TASK TABLE
              ================================================= */}

              {hasLoadedTasks && (

                <motion.section
                  variants={itemVariants}
                  className="w-full min-w-0"
                >

                  <EmployeeTaskTable
                    tasks={tasks}
                    isLoading={isLoading}
                    onView={handleViewTask}
                  />

                </motion.section>

              )}

              {/* =================================================
                  EMPLOYEE TASK PAGINATION
              ================================================= */}

              {hasLoadedTasks && totalPages > 1 && (

                <motion.section
                  variants={itemVariants}
                  className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
                >

                  <EmployeePagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />

                </motion.section>

              )}

            </motion.div>

          </main>

        </div>

        {/* =================================================
            TASK DETAILS MODAL
        ================================================= */}

        <EmployeeTaskDetails
          task={selectedTask}
          isOpen={isTaskDetailsOpen}
          onClose={handleCloseTaskDetails}
          onReview={handleReviewOverdueReason}
          isReviewing={isReviewingOverdueReason}
        />

      </div>

    </ProtectedRoute>
  );
}
