"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Trash2,
  RotateCcw,
  ClipboardList,
  AlertCircle,
  Send,
} from "lucide-react";

import useEmployeeTask, {
  useEmployeeTasks,
} from "@/src/hooks/employee/useEmployeeTasks";

import EmployeeTasksHeader from "./EmployeeTasksHeader";
import EmployeeTaskStats from "./EmployeeTaskStats";
import EmployeeTaskFilters, {
  DEFAULT_EMPLOYEE_TASK_FILTERS,
  type EmployeeTaskFiltersValue,
} from "./EmployeeTaskFilters";
import EmployeeTaskList from "./EmployeeTaskList";
import EmployeeTaskForm from "./EmployeeTaskForm";
import EmployeeTaskDetails from "./EmployeeTaskDetails";
import EmployeeTaskDeleteModal from "./EmployeeTaskDeleteModal";
import EmployeeTaskEmpty from "./EmployeeTaskEmpty";

import type {
  EmployeeTask,
  EmployeeTaskStatus,
  CreateEmployeeTaskPayload,
  UpdateEmployeeTaskPayload,
  EmployeeTaskListQuery,
} from "@/src/types/employee/employeeTask.types";

/* ========================= Constants ========================= */

const PAGE_LIMIT = 10;
const TRASH_PAGE_LIMIT = 10;

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const containerVariants: Variants = {
  hidden: { opacity: 0 },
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
      duration: 0.4,
      ease: "easeOut",
    },
  },
};
/* ========================= Component ========================= */

export default function EmployeeTasks() {
  /* ========================= List Hook ========================= */

const {
  tasks,
  pagination,
  taskCounts,
  isLoading: isListLoading,
  fetchTasks,
  fetchTaskCounts,
  refreshTasks,
  submitEmployeeTaskOverdueReason,
} = useEmployeeTasks();

  /* ========================= Action Hook ========================= */

const {
  createEmployeeTask,
  updateEmployeeTask,
  updateEmployeeTaskStatus,
  completeEmployeeTask,
  deleteEmployeeTask,
  isLoading: isActionLoading,
  restoreEmployeeTask,
  forceDeleteEmployeeTask,
  getEmployeeTrashTasks,
} = useEmployeeTask();

  /* ========================= States ========================= */

  const [filters, setFilters] = useState<EmployeeTaskFiltersValue>(
    DEFAULT_EMPLOYEE_TASK_FILTERS
  );

  const [currentPage, setCurrentPage] = useState(1);

  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedTask, setSelectedTask] =
    useState<EmployeeTask | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);

  /* ========================= Deleted Tasks ========================= */

  const [trashTasks, setTrashTasks] = useState<EmployeeTask[]>([]);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isTrashLoading, setIsTrashLoading] = useState(false);

  const [trashCurrentPage, setTrashCurrentPage] = useState(1);
  const [trashTotalPages, setTrashTotalPages] = useState(1);
  const [trashTotalCount, setTrashTotalCount] = useState(0);

  const [showOverdueReasonModal, setShowOverdueReasonModal] =
  useState(false);

const [overdueReasonTask, setOverdueReasonTask] =
  useState<EmployeeTask | null>(null);

const [overdueReason, setOverdueReason] = useState("");

const [isSubmittingOverdueReason, setIsSubmittingOverdueReason] =
  useState(false);

  /* ========================= Query ========================= */

  const query = useMemo<EmployeeTaskListQuery>(
    () => ({
      page: currentPage,
      limit: PAGE_LIMIT,
      ...(filters.search.trim()
        ? { search: filters.search.trim() }
        : {}),
      ...(filters.priority !== "ALL"
        ? { priority: filters.priority }
        : {}),
    }),
    [currentPage, filters]
  );

  /* ========================= Fetch Tasks & Counts ========================= */

  const loadTasks = useCallback(async () => {
    await Promise.all([
      fetchTasks(query),
      fetchTaskCounts(),
    ]);
  }, [fetchTasks, fetchTaskCounts, query]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  /* ========================= Load Deleted Tasks ========================= */

  const loadTrashTasks = useCallback(
    async (page: number) => {
      setIsTrashLoading(true);

      try {
        const data = await getEmployeeTrashTasks({
          page,
          limit: TRASH_PAGE_LIMIT,
        });

        if (data) {
          setTrashTasks(data.rows || []);
          setTrashTotalPages(data.totalPages || 1);
          setTrashTotalCount(data.count || 0);
        }
      } finally {
        setIsTrashLoading(false);
      }
    },
    [getEmployeeTrashTasks]
  );

  useEffect(() => {
    if (!isTrashOpen) return;

    void loadTrashTasks(trashCurrentPage);
  }, [isTrashOpen, trashCurrentPage, loadTrashTasks]);

  /* ========================= Restore Task ========================= */

  const handleRestoreTask = async (task: EmployeeTask) => {
    const restored = await restoreEmployeeTask(task.uuid);

    if (!restored) return;

    await Promise.all([
      loadTrashTasks(trashCurrentPage),
      fetchTasks(query),
      fetchTaskCounts(),
    ]);
  };

  /* ========================= Permanently Delete Task ========================= */

  const handleForceDeleteTask = async (task: EmployeeTask) => {
    const deleted = await forceDeleteEmployeeTask(task.uuid);

    if (!deleted) return;

    if (trashTasks.length === 1 && trashCurrentPage > 1) {
      setTrashCurrentPage((previous) => previous - 1);
      return;
    }

    await loadTrashTasks(trashCurrentPage);
  };

  /* ========================= Filter Handlers ========================= */

const handleFiltersChange = (value: EmployeeTaskFiltersValue) => {
  setFilters(value);
  setCurrentPage(1);
};

  const handleClearFilters = () => {
    setFilters(DEFAULT_EMPLOYEE_TASK_FILTERS);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.priority !== "ALL";

  /* ========================= Modal Handlers ========================= */

  const handleCreateTask = () => {
    setSelectedTask(null);
    setShowFormModal(true);
  };

  const handleViewTask = (task: EmployeeTask) => {
    setSelectedTask(task);
    setShowDetailsModal(true);
  };

  const handleEditTask = (task: EmployeeTask) => {
    setSelectedTask(task);
    setShowDetailsModal(false);
    setShowFormModal(true);
  };

  /* ========================= Open Deleted Tasks ========================= */

  const handleViewTrash = () => {
    setTrashCurrentPage(1);
    setIsTrashOpen(true);
  };

  const handleCloseForm = () => {
    if (isActionLoading) return;

    setShowFormModal(false);
    setSelectedTask(null);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedTask(null);
  };

  /* ========================= Create / Update ========================= */

  const handleFormSubmit = async (
    payload: CreateEmployeeTaskPayload | UpdateEmployeeTaskPayload
  ) => {
    try {
      let response: EmployeeTask | null;

      if (selectedTask) {
        response = await updateEmployeeTask(
          selectedTask.uuid,
          payload as UpdateEmployeeTaskPayload
        );
      } else {
        response = await createEmployeeTask(
          payload as CreateEmployeeTaskPayload
        );
      }

      if (!response) return;

      setShowFormModal(false);
      setSelectedTask(null);

      await Promise.all([
        fetchTasks(query),
        fetchTaskCounts(),
      ]);
    } catch (error) {
      console.error("Employee task save failed:", error);
    }
  };

  /* ========================= Start Task ========================= */

const handleStartTask = async (task: EmployeeTask) => {
  if (task.status !== "PENDING") return;

  try {
    const response = await updateEmployeeTaskStatus(
      task.uuid,
      {
        status: "IN_PROGRESS",
      }
    );

    if (!response) return;

    await Promise.all([
      fetchTasks(query),
      fetchTaskCounts(),
    ]);
  } catch (error) {
    console.error("Employee task start failed:", error);
  }
};

  /* ========================= Complete Task ========================= */

  const handleCompleteTask = async (task: EmployeeTask) => {
    try {
      const response = await completeEmployeeTask(task.uuid, {});

      if (!response) return;

      await Promise.all([
        fetchTasks(query),
        fetchTaskCounts(),
      ]);
    } catch (error) {
      console.error("Employee task completion failed:", error);
    }
  };

  /* ========================= Overdue Reason ========================= */

const handleOpenOverdueReason = (task: EmployeeTask) => {
  setOverdueReasonTask(task);
  setOverdueReason("");
  setShowOverdueReasonModal(true);
};

const handleCloseOverdueReason = () => {
  if (isSubmittingOverdueReason) return;

  setShowOverdueReasonModal(false);
  setOverdueReasonTask(null);
  setOverdueReason("");
};

const handleSubmitOverdueReason = async () => {
  if (!overdueReasonTask) return;

  const reason = overdueReason.trim();

  if (reason.length < 5) return;

  if (reason.length > 5000) return;

  try {
    setIsSubmittingOverdueReason(true);

    const response = await submitEmployeeTaskOverdueReason(
      overdueReasonTask.uuid,
      { reason }
    );

    if (!response) return;

    setShowOverdueReasonModal(false);
    setOverdueReasonTask(null);
    setOverdueReason("");

    await Promise.all([
      fetchTasks(query),
      fetchTaskCounts(),
    ]);
  } catch (error) {
    console.error("Overdue reason submission failed:", error);
  } finally {
    setIsSubmittingOverdueReason(false);
  }
};

  /* ========================= Delete Task ========================= */

  const handleDeleteTask = (task: EmployeeTask) => {
    setSelectedTask(task);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async (task: EmployeeTask) => {
    try {
      const response = await deleteEmployeeTask(task.uuid);

      if (!response) return;

      setShowDeleteModal(false);
      setSelectedTask(null);

      await Promise.all([
        fetchTasks(query),
        fetchTaskCounts(),
      ]);
    } catch (error) {
      console.error("Employee task deletion failed:", error);
    }
  };

  /* ========================= Refresh ========================= */
const handleRefresh = async () => {
  try {
    setIsRefreshing(true);

    await Promise.all([
      fetchTasks(query),
      fetchTaskCounts(),
    ]);
  } catch (error) {
    console.error("Employee tasks refresh failed:", error);
  } finally {
    setIsRefreshing(false);
  }
};

  /* ========================= Pagination ========================= */

  const totalPages = pagination?.totalPages ?? 1;
  const totalTasks = pagination?.count ?? tasks.length;

  const handlePreviousPage = () => {
    setCurrentPage((previous) => Math.max(1, previous - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((previous) =>
      Math.min(totalPages, previous + 1)
    );
  };

  /* ========================= Render ========================= */

return (
  <div
    className={`${poppins.className} min-h-screen w-full bg-[#F8FAFF] px-4 py-5 sm:px-5 sm:py-6 lg:px-6 lg:py-7`}
  >
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full space-y-5 lg:space-y-6"
    >

      {/* ========================= HEADER ========================= */}

     <motion.div variants={itemVariants}>
  <EmployeeTasksHeader
    onRefresh={handleRefresh}
    onCreateTask={handleCreateTask}
    onViewTrash={handleViewTrash}
    isRefreshing={isRefreshing}
    isLoading={isListLoading}
  />
</motion.div>

      {/* ========================= STATISTICS ========================= */}

    <motion.div variants={itemVariants}>
  <EmployeeTaskStats
    tasks={tasks}
    totalTasks={totalTasks}
    isLoading={isListLoading}
  />
</motion.div>


      {/* ========================= FILTERS ========================= */}

     <motion.div variants={itemVariants}>
  <EmployeeTaskFilters
    value={filters}
    onChange={handleFiltersChange}
    loading={isListLoading}
  />
</motion.div>

              {/* ========================= KANBAN TASK BOARD ========================= */}

     <motion.div variants={itemVariants} className="w-full min-w-0">
  {tasks.length === 0 && !isListLoading ? (
    <EmployeeTaskEmpty
      onCreateTask={handleCreateTask}
      hasFilters={hasActiveFilters}
      onClearFilters={handleClearFilters}
    />
  ) : (
    <EmployeeTaskList
      tasks={tasks}
      isLoading={isListLoading}
      counts={taskCounts}
      onComplete={handleCompleteTask}
      onView={handleViewTask}
      onEdit={handleEditTask}
      onDelete={handleDeleteTask}
      onStart={handleStartTask}
      onSubmitOverdueReason={handleOpenOverdueReason}
    />
  )}
</motion.div>

      {/* ========================= PAGINATION ========================= */}

      {!isListLoading && tasks.length > 0 && totalPages > 1 && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing page{" "}
            <span className="font-bold text-slate-800">
              {currentPage}
            </span>{" "}
            of{" "}
            <span className="font-bold text-slate-800">
              {totalPages}
            </span>
            {" · "}
            {totalTasks} tasks
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePreviousPage}
              disabled={currentPage <= 1 || isListLoading}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/[0.04] hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={
                currentPage >= totalPages || isListLoading
              }
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/[0.04] hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

{/* ========================= OVERDUE REASON MODAL ========================= */}

{showOverdueReasonModal && overdueReasonTask && (
  <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-[2px] sm:p-5">
    <div className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">

      {/* Header */}

      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <AlertCircle size={19} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Submit Overdue Reason
            </h2>

            <p className="mt-0.5 text-[11px] text-slate-500">
              Explain why this task was not completed on time.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCloseOverdueReason}
          disabled={isSubmittingOverdueReason}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
        >
          <X size={17} />
        </button>
      </div>

      {/* Content */}

      <div className="space-y-4 p-4 sm:p-5">

        <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Overdue Task
          </p>

          <p className="mt-1 text-sm font-bold text-slate-800">
            {overdueReasonTask.title}
          </p>

          <p className="mt-1 text-[11px] text-slate-500">
            Task Date:{" "}
            {overdueReasonTask.task_date
              ? new Date(overdueReasonTask.task_date).toLocaleDateString(
                  "en-IN",
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }
                )
              : "Not available"}
          </p>
        </div>

        <div>
          <label
            htmlFor="overdue-reason"
            className="mb-2 block text-xs font-semibold text-slate-700"
          >
            Reason <span className="text-red-500">*</span>
          </label>

          <textarea
            id="overdue-reason"
            rows={5}
            maxLength={5000}
            value={overdueReason}
            onChange={(event) => setOverdueReason(event.target.value)}
            placeholder="Please explain the reason for completing this task late..."
            disabled={isSubmittingOverdueReason}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:bg-slate-50"
          />

          <div className="mt-1.5 flex items-center justify-between">
            <p className="text-[10px] text-slate-400">
              Minimum 5 characters required.
            </p>

            <p className="text-[10px] text-slate-400">
              {overdueReason.length}/5000
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-3">
          <p className="text-[11px] leading-relaxed text-blue-700">
            Your reason will be sent to the admin for review. The admin
            will decide whether the reason is valid or invalid.
          </p>
        </div>
      </div>

      {/* Footer */}

      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
        <button
          type="button"
          onClick={handleCloseOverdueReason}
          disabled={isSubmittingOverdueReason}
          className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSubmitOverdueReason}
          disabled={
            isSubmittingOverdueReason ||
            overdueReason.trim().length < 5 ||
            overdueReason.trim().length > 5000
          }
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-xs font-semibold text-white transition hover:bg-[#252879] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmittingOverdueReason ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Submitting...
            </>
          ) : (
            <>
              <Send size={13} />
              Submit Reason
            </>
          )}
        </button>
      </div>

    </div>
  </div>
)}

      {/* ========================= CREATE / EDIT MODAL ========================= */}

      {showFormModal && (
        <EmployeeTaskForm
          task={selectedTask}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseForm}
          isLoading={isActionLoading}
        />
      )}

      {/* ========================= TASK DETAILS MODAL ========================= */}

      {showDetailsModal && selectedTask && (
        <EmployeeTaskDetails
          task={selectedTask}
          onClose={handleCloseDetails}
          onEdit={handleEditTask}
          isLoading={isActionLoading}
        />
      )}

      {/* ========================= DELETE CONFIRMATION MODAL ========================= */}

      <EmployeeTaskDeleteModal
        task={selectedTask}
        isOpen={showDeleteModal}
        isLoading={isActionLoading}
        onClose={() => {
          if (isActionLoading) return;

          setShowDeleteModal(false);
          setSelectedTask(null);
        }}
        onConfirm={handleConfirmDelete}
      />


{/* ========================= DELETED TASKS MODAL ========================= */}

{isTrashOpen && (
  <div
    className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-[3px] sm:p-5"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) {
        setIsTrashOpen(false);
      }
    }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deleted-tasks-title"
      className="flex max-h-[85vh] w-full max-w-[790px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_65px_rgba(15,23,42,0.20)]"
      onMouseDown={(event) => event.stopPropagation()}
    >
      {/* TOP ACCENT */}

      <div className="h-[3px] shrink-0 w-full bg-gradient-to-r from-[#2E3192] via-indigo-400 to-sky-300" />

      {/* HEADER */}

      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
        <div className="min-w-0">
          <h2
            id="deleted-tasks-title"
            className="text-base font-bold tracking-tight text-slate-900"
          >
            Deleted Tasks
          </h2>

          <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">
            Tasks that have been moved to trash.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsTrashOpen(false)}
          aria-label="Close deleted tasks"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={17} strokeWidth={1.8} />
        </button>
      </div>

      {/* CONTENT */}

      <div className="employee-task-workspace-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-7 sm:py-4">
        {isTrashLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-3"
              >
                <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200" />

                <div className="flex-1">
                  <div className="h-3 w-36 rounded bg-slate-200" />
                  <div className="mt-2 h-2.5 w-24 rounded bg-slate-100" />
                </div>

                <div className="flex gap-2">
                  <div className="h-9 w-9 rounded-lg bg-slate-200" />
                  <div className="h-9 w-9 rounded-lg bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : trashTasks.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Trash2 size={24} strokeWidth={1.7} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-700">
              Your Trash Is Empty
            </h3>

            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
              Deleted tasks will appear here. You can restore them
              whenever you need.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {trashTasks.map((task) => {
              const initials = (task.title || "Task")
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word.charAt(0))
                .join("")
                .toUpperCase();

              const taskDate = task.task_date
                ? new Date(task.task_date).toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }
                  )
                : "No task date";

              return (
                <div
                  key={task.uuid}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-3 transition hover:border-slate-200 hover:bg-slate-50 sm:px-4"
                >
                  {/* TASK INFORMATION */}

                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600">
                      {initials}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                        {task.title}
                      </p>

                      <p className="mt-0.5 truncate text-[10px] text-slate-400 sm:text-xs">
                        {taskDate}
                      </p>
                    </div>
                  </div>

                  {/* ACTION BUTTONS */}

                  <div className="flex shrink-0 items-center gap-1.5">
                    {/* RESTORE */}

                    <button
                      type="button"
                      onClick={() => handleRestoreTask(task)}
                      title="Restore task"
                      aria-label={`Restore ${task.title}`}
                      disabled={isTrashLoading || isActionLoading}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#B9BAFF] hover:bg-[#F8F8FF] hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RotateCcw size={15} strokeWidth={1.8} />
                    </button>

                    {/* PERMANENT DELETE */}

                    <button
                      type="button"
                      onClick={() => handleForceDeleteTask(task)}
                      title="Delete permanently"
                      aria-label={`Delete ${task.title} permanently`}
                      disabled={isTrashLoading || isActionLoading}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 bg-white text-red-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={15} strokeWidth={1.8} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* PAGINATION */}

      {!isTrashLoading && trashTasks.length > 0 && (
        <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-4 sm:px-7">
          <div className="flex items-center justify-center gap-2">
            {/* PREVIOUS */}

            <button
              type="button"
              onClick={() =>
                setTrashCurrentPage((previous) =>
                  Math.max(1, previous - 1)
                )
              }
              disabled={trashCurrentPage <= 1}
              aria-label="Previous page"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/[0.04] hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>

            {/* PAGE NUMBERS */}

            {Array.from(
              { length: trashTotalPages },
              (_, index) => index + 1
            ).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setTrashCurrentPage(page)}
                disabled={page === trashCurrentPage}
                className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-xs font-semibold transition ${
                  page === trashCurrentPage
                    ? "bg-[#2E3192] text-white shadow-sm shadow-indigo-200"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                {page}
              </button>
            ))}

            {/* NEXT */}

            <button
              type="button"
              onClick={() =>
                setTrashCurrentPage((previous) =>
                  Math.min(trashTotalPages, previous + 1)
                )
              }
              disabled={trashCurrentPage >= trashTotalPages}
              aria-label="Next page"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/[0.04] hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  </div>
)}


    </motion.div>
  </div>
);
}
