
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
} from "lucide-react";

import EmployeeTaskStats from "@/src/components/admin/employeeTask/EmployeeTaskStats";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import EmployeeTaskFilters from "@/src/components/admin/employeeTask/EmployeeTaskFilters";
import EmployeeTaskDetails from "@/src/components/admin/employeeTask/EmployeeTaskDetails";
import EmployeeTaskTable from "@/src/components/admin/employeeTask/EmployeeTaskTable";
import EmployeePagination from "@/src/components/admin/employeeTask/EmployeePagination";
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

/* ========================= Page ========================= */

export default function AdminEmployeeTasksPage() {
  /* ========================= Task List ========================= */

  const [tasks, setTasks] = useState<EmployeeTask[]>([]);

  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize] = useState(10);

  const [totalPages, setTotalPages] = useState(1);

  const [totalCount, setTotalCount] = useState(0);
/* ========================= Task Stats ========================= */

const [taskStats, setTaskStats] = useState({
  totalTasks: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0,
});
  const [hasLoadedTasks, setHasLoadedTasks] = useState(false);

  /* ========================= Filters ========================= */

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

  /* ========================= Employees ========================= */

  const [employees, setEmployees] = useState<Employee[]>([]);

  /* ========================= Task Details ========================= */

  const [selectedTask, setSelectedTask] = useState<EmployeeTask | null>(null);
const [isReviewingOverdueReason, setIsReviewingOverdueReason] =
  useState(false);
  const [isTaskDetailsOpen, setIsTaskDetailsOpen] = useState(false);

  /* ========================= Hooks ========================= */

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

  /* ========================= Load Tasks ========================= */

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

  // Keep current page within valid pagination range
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

  /* ========================= Initial Task Load ========================= */

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  /* ========================= Load Employees ========================= */

  const loadEmployees = useCallback(async () => {
    const data = await getEmployees({
      page: 1,
      limit: 1000,
    });

    if (data) {
      setEmployees(data.rows || []);
    }
  }, [getEmployees]);

  /* ========================= Initial Employee Load ========================= */

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  /* ========================= Filter Change ========================= */

  const handleFilterChange = useCallback(
    (updatedFilters: EmployeeTaskListQuery) => {
      setFilters(updatedFilters);
      setCurrentPage(1);
    },
    []
  );

  /* ========================= Reset Filters ========================= */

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

  /* ========================= View Task ========================= */

  const handleViewTask = useCallback(
    (task: EmployeeTask) => {
      clearError();

      setSelectedTask(task);
      setIsTaskDetailsOpen(true);
    },
    [clearError]
  );

  /* ========================= Review Overdue Reason ========================= */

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

      // Fetch latest task details after admin review
      const refreshedTask = await getEmployeeTask(
        selectedTask.uuid
      );

      setSelectedTask(refreshedTask || updatedTask);

      // Refresh task list and stats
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

  /* ========================= Close Task Details ========================= */

  const handleCloseTaskDetails = useCallback(() => {
    setIsTaskDetailsOpen(false);
    setSelectedTask(null);
  }, []);

  /* ========================= Refresh Tasks ========================= */

  const handleRefresh = useCallback(async () => {
    clearError();
    await loadTasks();
  }, [clearError, loadTasks]);

  /* ========================= Render ========================= */

  return (
    <ProtectedRoute
      allowedRoles={[
        "SUPER_ADMIN",
        "ADMIN",
      ]}
    >
      <div className="min-h-screen bg-slate-50">

        {/* ========================= Navbar ========================= */}

        <AdminNavbar />

        {/* ========================= Main ========================= */}

        <main className="w-full">
          <div className="mx-auto w-full max-w-[1700px] space-y-6 px-4 py-6 sm:px-5 lg:px-6 xl:px-8">

{/* ========================= Employee Task Stats ========================= */}

<EmployeeTaskStats
  stats={taskStats}
  isLoading={!hasLoadedTasks && isLoading}
/>

            {/* ========================= Filters ========================= */}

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

            {/* ========================= Task Loading ========================= */}

            {!hasLoadedTasks && isLoading && (
              <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
                <RefreshCw
                  size={24}
                  className="mx-auto animate-spin text-indigo-500"
                />

                <p className="mt-3 text-sm font-medium text-slate-600">
                  Loading employee tasks...
                </p>
              </div>
            )}

            {/* ========================= Employee Task Table ========================= */}

            {hasLoadedTasks && (
            <EmployeeTaskTable
                tasks={tasks}
                isLoading={isLoading}
                onView={handleViewTask}
            />
            )}

{/* ========================= Employee Task Pagination ========================= */}

{hasLoadedTasks && totalPages > 1 && (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
    <EmployeePagination
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />
  </div>
)}

            {/* ========================= Error ========================= */}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm text-red-600">
                  {error}
                </p>
              </div>
            )}

          </div>
        </main>

        {/* ========================= Task Details Modal ========================= */}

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
