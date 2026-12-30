
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  RefreshCw,
  Plus,
  CalendarDays,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import EmployeeLeaveStats from "@/src/components/employee/employeeLeave/EmployeeLeaveStats";
import EmployeeLeaveFilters from "@/src/components/employee/employeeLeave/EmployeeLeaveFilters";
import EmployeeLeaveTable from "@/src/components/employee/employeeLeave/EmployeeLeaveTable";
import EmployeeLeaveForm from "@/src/components/employee/employeeLeave/EmployeeLeaveForm";
import EmployeeLeaveDetails from "@/src/components/employee/employeeLeave/EmployeeLeaveDetails";
import EmployeeLeaveCancelDialog from "@/src/components/employee/employeeLeave/EmployeeLeaveCancelDialog";
import EmployeeLeaveEmptyState from "@/src/components/employee/employeeLeave/EmployeeLeaveEmptyState";
import EmployeeLeavePagination from "@/src/components/employee/employeeLeave/EmployeeLeavePagination";
import useEmployeeLeave from "@/src/hooks/employee/useEmployeeLeave";

import type {
  EmployeeLeave,
  EmployeeLeaveDashboardQuery,
  EmployeeLeavePagination as EmployeeLeavePaginationData,
  CreateEmployeeLeavePayload,
} from "@/src/types/employee/employeeLeave.types";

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
      delayChildren: 0.06,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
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
    y: -12,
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

export default function EmployeeLeavePage() {

  /* =======================================================
     STATE
  ======================================================= */

  const [leaves, setLeaves] = useState<EmployeeLeave[]>([]);

  const [filters, setFilters] =
    useState<EmployeeLeaveDashboardQuery>({});

  const [isFormOpen, setIsFormOpen] = useState(false);

  const [selectedLeave, setSelectedLeave] =
    useState<EmployeeLeave | null>(null);

  const [isDetailsOpen, setIsDetailsOpen] =
    useState(false);

  const [isCancelDialogOpen, setIsCancelDialogOpen] =
    useState(false);

  const [leaveToCancel, setLeaveToCancel] =
    useState<EmployeeLeave | null>(null);

const PAGE_SIZE = 10;

const [currentPage, setCurrentPage] = useState<number>(1);

const [pagination, setPagination] =
  useState<EmployeeLeavePaginationData>({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 0,
  });

  /* =======================================================
     HOOK
  ======================================================= */

  const {
    createEmployeeLeave,
    getEmployeeLeaves,
    getEmployeeLeave,
    cancelEmployeeLeave,

    isLoading,
    isDetailsLoading,
    isCreating,
    isCancelling,

    processingLeaveUuid,

    error,
    clearError,
  } = useEmployeeLeave();

  /* =======================================================
     LOAD EMPLOYEE LEAVES
  ======================================================= */

/* =======================================================
   LOAD EMPLOYEE LEAVES
======================================================= */

const loadLeaves = useCallback(
  async (page: number = currentPage) => {
    const data = await getEmployeeLeaves({
      ...filters,
      page,
      limit: PAGE_SIZE,
    });

    if (data) {
      const totalPages = data.pagination.totalPages;

      // Current page par record nahi bacha ho toh previous valid page par jaayein.
      if (totalPages > 0 && page > totalPages) {
        setCurrentPage(totalPages);
        return;
      }

      setLeaves(data.rows || []);
      setPagination(data.pagination);
    } else {
      setLeaves([]);
      setPagination({
        total: 0,
        page,
        limit: PAGE_SIZE,
        totalPages: 0,
      });
    }
  },
  [getEmployeeLeaves, filters, currentPage]
);

  /* =======================================================
     INITIAL / FILTER FETCH
  ======================================================= */

  useEffect(() => {
    void loadLeaves();
  }, [loadLeaves]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(() => {
    clearError();
    void loadLeaves();
  }, [clearError, loadLeaves]);

  /* =======================================================
     FILTERS
  ======================================================= */

const handleFilterChange = useCallback(
  (nextFilters: EmployeeLeaveDashboardQuery) => {
    clearError();
    setCurrentPage(1);
    setFilters(nextFilters);
  },
  [clearError]
);

const handleClearFilters = useCallback(() => {
  clearError();
  setCurrentPage(1);
  setFilters({});
}, [clearError]);

const handlePageChange = useCallback(
  (page: number) => {
    if (
      page < 1 ||
      page > pagination.totalPages ||
      page === currentPage ||
      isLoading
    ) {
      return;
    }

    setCurrentPage(page);
  },
  [
    pagination.totalPages,
    currentPage,
    isLoading,
  ]
);

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some(
      (value) => value !== undefined && value !== ""
    );
  }, [filters]);

  /* =======================================================
     APPLY LEAVE
  ======================================================= */

  const handleOpenForm = useCallback(() => {
    clearError();
    setIsFormOpen(true);
    setIsDetailsOpen(false);
    setSelectedLeave(null);
  }, [clearError]);

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
  }, []);

  const handleCreateLeave = useCallback(
    async (payload: CreateEmployeeLeavePayload) => {
      const createdLeave =
        await createEmployeeLeave(payload);

      if (!createdLeave) {
        throw new Error(
          "Unable to submit leave request. Please try again."
        );
      }

      setIsFormOpen(false);
      setIsDetailsOpen(false);
      setSelectedLeave(null);

      setCurrentPage(1);
await loadLeaves(1);
    },
    [createEmployeeLeave, loadLeaves]
  );

  /* =======================================================
     VIEW LEAVE DETAILS
  ======================================================= */

  const handleViewLeave = useCallback(
    async (uuid: string) => {
      clearError();

      const existingLeave = leaves.find(
        (leave) => leave.uuid === uuid
      );

      if (existingLeave) {
        setSelectedLeave(existingLeave);
      }

      setIsFormOpen(false);
      setIsDetailsOpen(true);

      const details = await getEmployeeLeave(uuid);

      if (details) {
        setSelectedLeave(details);
      }
    },
    [leaves, getEmployeeLeave, clearError]
  );

  const handleBackToList = useCallback(() => {
    setIsDetailsOpen(false);
    setSelectedLeave(null);
    clearError();
  }, [clearError]);

  /* =======================================================
     CANCEL DIALOG
  ======================================================= */

  const handleOpenCancelDialog = useCallback(
    (uuid: string) => {
      const leave =
        leaves.find((item) => item.uuid === uuid) ??
        (selectedLeave?.uuid === uuid ? selectedLeave : null);

      if (!leave) {
        return;
      }

      clearError();
      setLeaveToCancel(leave);
      setIsCancelDialogOpen(true);
    },
    [leaves, selectedLeave, clearError]
  );

  const handleCloseCancelDialog = useCallback(() => {
    if (isCancelling) {
      return;
    }

    setIsCancelDialogOpen(false);
    setLeaveToCancel(null);
  }, [isCancelling]);

  /* =======================================================
     CONFIRM CANCEL
  ======================================================= */

  const handleConfirmCancel = useCallback(async () => {
    if (!leaveToCancel) {
      return;
    }

    const cancelledLeave = await cancelEmployeeLeave(
      leaveToCancel.uuid
    );

    if (!cancelledLeave) {
      return;
    }

    setIsCancelDialogOpen(false);
    setLeaveToCancel(null);

    if (selectedLeave?.uuid === cancelledLeave.uuid) {
      setSelectedLeave(cancelledLeave);
    }

    await loadLeaves();
  }, [
    leaveToCancel,
    cancelEmployeeLeave,
    selectedLeave,
    loadLeaves,
  ]);

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  const isEmpty = !isLoading && leaves.length === 0;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}>

        {/* =================================================
            NAVBAR
        ================================================= */}

        <EmployeeNavbar />

        {/* =================================================
            MAIN PAGE
        ================================================= */}

        <div className="
          w-full min-w-0
          transition-[padding] duration-300 ease-in-out
          lg:pl-[72px]
          lg:peer-hover:pl-[260px]
        ">

          {/* =================================================
              HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="
              relative w-full overflow-hidden
              border-b border-slate-200/70
              bg-white
              px-4 py-5
              sm:px-5
              lg:px-6 lg:py-6
            "
          >
            <div className="
              relative flex flex-col gap-4
              sm:flex-row sm:items-center sm:justify-between
            ">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="
                  flex h-11 w-11 shrink-0
                  items-center justify-center
                  rounded-xl
                  border border-indigo-100
                  bg-gradient-to-br from-indigo-50 to-blue-50
                  text-[#2E3192]
                  shadow-sm
                ">
                  <CalendarDays
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">

                  <h1 className="
                    text-xl font-bold
                    tracking-tight text-slate-900
                    sm:text-2xl
                  ">
                    My Leaves
                  </h1>

                  <p className="
                    mt-1 text-xs leading-5
                    text-slate-500 sm:text-sm
                  ">
                    Apply for leave and manage your leave requests.
                  </p>

                </div>

              </div>

              {/* ACTION BUTTONS */}

              {!isFormOpen && !isDetailsOpen && (
                <div className="
                  flex flex-wrap items-center gap-2
                  sm:shrink-0
                ">

                  {/* REFRESH */}

                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isLoading}
                    className="
                      inline-flex h-10
                      items-center justify-center gap-2
                      rounded-xl
                      border border-indigo-100
                      bg-white px-4
                      text-xs font-semibold text-[#2E3192]
                      shadow-sm
                      transition-all duration-200
                      hover:border-indigo-200
                      hover:bg-indigo-50
                      hover:shadow-md
                      active:scale-95
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                      sm:text-sm
                    "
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

                  {/* APPLY LEAVE */}

                  <button
                    type="button"
                    onClick={handleOpenForm}
                    className="
                      inline-flex h-10
                      items-center justify-center gap-2
                      rounded-xl
                      bg-gradient-to-r
                      from-[#2E3192] to-[#4549B5]
                      px-4
                      text-xs font-semibold text-white
                      shadow-[0_4px_12px_rgba(46,49,146,0.18)]
                      transition-all duration-200
                      hover:-translate-y-0.5
                      hover:shadow-md
                      active:scale-95
                      sm:text-sm
                    "
                  >
                    <Plus
                      size={16}
                      strokeWidth={2.3}
                    />

                    Apply Leave
                  </button>

                </div>
              )}

            </div>
          </motion.header>

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="
            w-full min-w-0
            px-4 pb-8 pt-5
            sm:px-5 sm:pt-6
            lg:px-6 lg:pt-7
          ">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-5 lg:space-y-6"
            >

              {/* ===========================================
                  ERROR MESSAGE
              =========================================== */}

              {error && !isLoading && (
                <motion.div
                  variants={itemVariants}
                  className="
                    flex w-full items-start justify-between gap-4
                    rounded-xl
                    border border-red-100
                    bg-red-50
                    px-4 py-3
                  "
                >

                  <div className="min-w-0">

                    <p className="text-xs font-semibold text-red-700">
                      Failed to load leave requests
                    </p>

                    <p className="
                      mt-0.5 break-words
                      text-[11px] leading-5 text-red-600
                    ">
                      {error}
                    </p>

                  </div>

                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="
                      shrink-0 rounded-lg
                      border border-red-200
                      bg-white px-3 py-1.5
                      text-[10px] font-semibold
                      text-red-600
                      transition-colors
                      hover:bg-red-50
                    "
                  >
                    Try Again
                  </button>

                </motion.div>
              )}

              {/* ===========================================
                  LEAVE STATISTICS
              =========================================== */}

              <motion.div variants={itemVariants}>
                <EmployeeLeaveStats
                  leaves={leaves}
                  isLoading={isLoading}
                />
              </motion.div>


{/* ===========================================
    FILTER BAR
=========================================== */}

<motion.div
  variants={itemVariants}
  className="relative z-30 w-full min-w-0"
  whileHover={{ y: -1 }}
  transition={{
    duration: 0.25,
    ease: "easeOut",
  }}
>
  <EmployeeLeaveFilters
    filters={filters}
    onFilterChange={handleFilterChange}
    onClearFilters={handleClearFilters}
  />
</motion.div>

{/* ===========================================
    LEAVE TABLE
=========================================== */}

<motion.div
  variants={itemVariants}
  className="relative z-0 w-full min-w-0"
  whileHover={{ y: -1 }}
  transition={{
    duration: 0.25,
    ease: "easeOut",
  }}
>

  {/* LOADING SKELETON */}

  {isLoading && leaves.length === 0 ? (
    <div className="
      w-full overflow-hidden
      rounded-2xl
      border border-slate-200/80
      bg-white p-5 sm:p-6
      shadow-[0_3px_14px_rgba(15,23,42,0.035)]
    ">
      <div className="animate-pulse space-y-4">

        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-36 rounded-lg bg-slate-100" />
          <div className="h-8 w-24 rounded-lg bg-slate-100" />
        </div>

        <div className="h-10 w-full rounded-xl bg-slate-100" />

        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="h-14 w-full rounded-xl bg-slate-100"
            />
          ))}
        </div>

      </div>
    </div>

  ) : isEmpty ? (

    /* EMPTY STATE */

    <div className="
      w-full min-w-0
      rounded-2xl
      border border-slate-200/80
      bg-white p-3
      shadow-[0_3px_14px_rgba(15,23,42,0.035)]
      sm:p-4
    ">
      <EmployeeLeaveEmptyState
        isFiltered={hasActiveFilters}
        onApplyLeave={handleOpenForm}
        onClearFilters={handleClearFilters}
      />
    </div>

  ) : (

    /* LEAVE TABLE */

    <EmployeeLeaveTable
      leaves={leaves}
      isLoading={isLoading}
      cancellingUuid={processingLeaveUuid}
      onView={handleViewLeave}
      onCancel={handleOpenCancelDialog}
    />

  )}

</motion.div>

{/* ===========================================
    PAGINATION
=========================================== */}

{pagination.total > 0 && !isEmpty && (
  <motion.div
    variants={itemVariants}
    className="
      mt-4 flex flex-col gap-3
      rounded-2xl
      border border-slate-200/80
      bg-white
      px-4 py-4
      shadow-[0_3px_14px_rgba(15,23,42,0.035)]
      sm:flex-row sm:items-center
      sm:justify-between
    "
  >
    <p className="text-xs font-medium text-slate-500">
      Showing{" "}
      <span className="font-semibold text-slate-800">
        {(pagination.page - 1) * pagination.limit + 1}
      </span>
      {" "}to{" "}
      <span className="font-semibold text-slate-800">
        {Math.min(
          pagination.page * pagination.limit,
          pagination.total
        )}
      </span>
      {" "}of{" "}
      <span className="font-semibold text-slate-800">
        {pagination.total}
      </span>
      {" "}leave requests
    </p>

    <EmployeeLeavePagination
      currentPage={currentPage}
      totalPages={pagination.totalPages}
      onPageChange={handlePageChange}
      disabled={isLoading}
    />
  </motion.div>
)}

            </motion.div>

          </main>

        </div>

        {/* =================================================
            APPLY LEAVE MODAL
        ================================================= */}

        {isFormOpen && (
          <EmployeeLeaveForm
            onSubmit={handleCreateLeave}
            isSubmitting={isCreating}
            onCancel={handleCloseForm}
          />
        )}

        {/* =================================================
            LEAVE DETAILS MODAL
        ================================================= */}

        {isDetailsOpen && (
          selectedLeave ? (
            <EmployeeLeaveDetails
              leave={selectedLeave}
              isLoading={isDetailsLoading}
              isCancelling={
                isCancelling &&
                processingLeaveUuid === selectedLeave.uuid
              }
              onCancel={handleOpenCancelDialog}
              onBack={handleBackToList}
            />
          ) : isDetailsLoading ? (

            /* DETAILS LOADING */

            <div className="
              fixed inset-0 z-[100]
              flex items-center justify-center
              bg-slate-900/45
              px-3 py-4
              backdrop-blur-[2px]
            ">
              <div className="
                w-full max-w-[700px]
                rounded-2xl
                border border-slate-200
                bg-white p-5 sm:p-6
                shadow-2xl
              ">
                <div className="animate-pulse space-y-4">

                  <div className="h-5 w-40 rounded-lg bg-slate-100" />

                  <div className="h-4 w-full rounded-lg bg-slate-100" />

                  <div className="h-4 w-2/3 rounded-lg bg-slate-100" />

                  <div className="h-24 w-full rounded-xl bg-slate-100" />

                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-16 rounded-xl bg-slate-100" />
                    <div className="h-16 rounded-xl bg-slate-100" />
                  </div>

                </div>
              </div>
            </div>

          ) : (

            /* DETAILS ERROR */

            <div className="
              fixed inset-0 z-[100]
              flex items-center justify-center
              bg-slate-900/45
              px-4 py-5
              backdrop-blur-[2px]
            ">
              <div className="
                w-full max-w-[420px]
                rounded-2xl
                border border-slate-200
                bg-white p-6
                text-center
                shadow-2xl
              ">

                <div className="
                  mx-auto flex h-12 w-12
                  items-center justify-center
                  rounded-xl
                  bg-red-50 text-red-500
                ">
                  <CalendarDays size={22} />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-800">
                  Unable to load leave details.
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Please go back and try opening the leave request again.
                </p>

                <button
                  type="button"
                  onClick={handleBackToList}
                  className="
                    mt-4 inline-flex h-9
                    items-center justify-center
                    rounded-xl
                    bg-[#2E3192]
                    px-4
                    text-xs font-semibold text-white
                    transition hover:bg-[#252878]
                  "
                >
                  Back to leave list
                </button>

              </div>
            </div>

          )
        )}

        {/* =================================================
            CANCEL CONFIRMATION DIALOG
        ================================================= */}

        <EmployeeLeaveCancelDialog
          isOpen={isCancelDialogOpen}
          isLoading={isCancelling}
          leaveUuid={leaveToCancel?.uuid}
          leaveType={leaveToCancel?.leave_type}
          startDate={leaveToCancel?.start_date}
          endDate={leaveToCancel?.end_date}
          onConfirm={handleConfirmCancel}
          onClose={handleCloseCancelDialog}
        />

      </div>
    </ProtectedRoute>
  );
}
