
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import EmployeeLeaveStats from "@/src/components/admin/employee-leaves/EmployeeLeaveStats";
import EmployeeLeaveToolbar from "@/src/components/admin/employee-leaves/EmployeeLeaveToolbar";
import EmployeeLeaveTable from "@/src/components/admin/employee-leaves/EmployeeLeaveTable";
import EmployeeLeaveDetails from "@/src/components/admin/employee-leaves/EmployeeLeaveDetails";

import EmployeeLeaveActionDialog, {
  type EmployeeLeaveActionType,
} from "@/src/components/admin/employee-leaves/EmployeeLeaveActionDialog";

import useAdminEmployeeLeave from "@/src/hooks/admin/useAdminEmployeeLeave";

import type {
  EmployeeLeave,
  EmployeeLeaveStatus,
  EmployeeLeaveType,
  AdminEmployeeLeaveDashboardQuery,
} from "@/src/types/admin/employeeLeave.types";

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
   COMPONENT
========================================================= */

export default function AdminEmployeeLeavePage() {

  /* =======================================================
     STATE
  ======================================================= */

  const [leaves, setLeaves] = useState<EmployeeLeave[]>([]);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState<
    EmployeeLeaveStatus | "ALL"
  >("ALL");

  const [type, setType] = useState<
    EmployeeLeaveType | "ALL"
  >("ALL");

  // Details
  const [viewLeave, setViewLeave] = useState<EmployeeLeave | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Action Dialog
  const [selectedLeave, setSelectedLeave] = useState<EmployeeLeave | null>(null);

  const [selectedAction, setSelectedAction] =
    useState<EmployeeLeaveActionType | null>(null);

  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);

  /* =======================================================
     HOOK
  ======================================================= */

  const {
    getAllEmployeeLeaves,
    getEmployeeLeaveStats,
    stats,
    getAdminEmployeeLeave,
    approveEmployeeLeave,
    rejectEmployeeLeave,

    isLoading,
    isStatsLoading,
    isDetailsLoading,
    isApproving,
    isRejecting,
    processingLeaveUuid,

    error,
    clearError,
  } = useAdminEmployeeLeave();

  /* =======================================================
     LOAD EMPLOYEE LEAVES
  ======================================================= */

  const loadLeaves = useCallback(async () => {
    const query: AdminEmployeeLeaveDashboardQuery = {
      ...(status !== "ALL" && {
        status,
      }),

      ...(type !== "ALL" && {
        leave_type: type,
      }),
    };

    const data = await getAllEmployeeLeaves(query);

    if (data) {
      setLeaves(data.rows || []);
    }
  }, [
    getAllEmployeeLeaves,
    status,
    type,
  ]);

  /* =======================================================
     LOAD STATISTICS
  ======================================================= */

  const loadStats = useCallback(async () => {
    await getEmployeeLeaveStats();
  }, [getEmployeeLeaveStats]);

  /* =======================================================
     INITIAL LOAD / FILTER CHANGE
  ======================================================= */

  useEffect(() => {
    void loadLeaves();
  }, [loadLeaves]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      loadLeaves(),
      loadStats(),
    ]);
  }, [
    loadLeaves,
    loadStats,
  ]);

  /* =======================================================
     SEARCH
  ======================================================= */

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  /* =======================================================
     STATUS FILTER
  ======================================================= */

  const handleStatusChange = useCallback(
    (value: EmployeeLeaveStatus | "ALL") => {
      setStatus(value);
    },
    []
  );

  /* =======================================================
     TYPE FILTER
  ======================================================= */

  const handleTypeChange = useCallback(
    (value: EmployeeLeaveType | "ALL") => {
      setType(value);
    },
    []
  );

  /* =======================================================
     CLEAR FILTERS
  ======================================================= */

  const handleClearFilters = useCallback(() => {
    setSearch("");
    setStatus("ALL");
    setType("ALL");
  }, []);

  /* =======================================================
     SEARCH FILTERED LEAVES
  ======================================================= */

  const filteredLeaves = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return leaves;
    }

    return leaves.filter((leave) => {
      const employeeName = [
        leave.employee?.first_name,
        leave.employee?.last_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const employeeCode =
        leave.employee?.employee_code?.toLowerCase() || "";

      const employeeEmail =
        leave.employee?.email?.toLowerCase() || "";

      const leaveUuid =
        leave.uuid?.toLowerCase() || "";

      const leaveReason =
        leave.reason?.toLowerCase() || "";

      const leaveType =
        leave.leave_type?.toLowerCase() || "";

      return (
        employeeName.includes(searchValue) ||
        employeeCode.includes(searchValue) ||
        employeeEmail.includes(searchValue) ||
        leaveUuid.includes(searchValue) ||
        leaveReason.includes(searchValue) ||
        leaveType.includes(searchValue)
      );
    });
  }, [
    leaves,
    search,
  ]);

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
        setViewLeave(existingLeave);
      }

      setIsDetailsOpen(true);

      const latestLeave = await getAdminEmployeeLeave(uuid);

      if (latestLeave) {
        setViewLeave(latestLeave);
      }
    },
    [
      clearError,
      leaves,
      getAdminEmployeeLeave,
    ]
  );

  /* =======================================================
     CLOSE DETAILS
  ======================================================= */

  const handleCloseDetails = useCallback(() => {
    if (isApproving || isRejecting) {
      return;
    }

    setIsDetailsOpen(false);
    setViewLeave(null);
  }, [
    isApproving,
    isRejecting,
  ]);

  /* =======================================================
     OPEN ACTION DIALOG
  ======================================================= */

  const handleOpenActionDialog = useCallback(
    (
      uuid: string,
      action: EmployeeLeaveActionType
    ) => {
      const leave = leaves.find(
        (item) => item.uuid === uuid
      );

      if (!leave) {
        return;
      }

      clearError();

      setSelectedLeave(leave);
      setSelectedAction(action);
      setIsActionDialogOpen(true);
    },
    [
      leaves,
      clearError,
    ]
  );

  /* =======================================================
     APPROVE
  ======================================================= */

  const handleApprove = useCallback(
    (uuid: string) => {
      handleOpenActionDialog(uuid, "APPROVE");
    },
    [handleOpenActionDialog]
  );

  /* =======================================================
     REJECT
  ======================================================= */

  const handleReject = useCallback(
    (uuid: string) => {
      handleOpenActionDialog(uuid, "REJECT");
    },
    [handleOpenActionDialog]
  );

  /* =======================================================
     CLOSE ACTION DIALOG
  ======================================================= */

  const handleCloseActionDialog = useCallback(() => {
    if (isApproving || isRejecting) {
      return;
    }

    setIsActionDialogOpen(false);
    setSelectedLeave(null);
    setSelectedAction(null);
  }, [
    isApproving,
    isRejecting,
  ]);

  /* =======================================================
     CONFIRM APPROVE / REJECT
  ======================================================= */

  const handleConfirmAction = useCallback(
    async (adminRemarks: string) => {
      if (!selectedLeave?.uuid || !selectedAction) {
        return;
      }

      const uuid = selectedLeave.uuid;

      let result: EmployeeLeave | null = null;

      if (selectedAction === "APPROVE") {
        result = await approveEmployeeLeave(uuid, {
          admin_remarks: adminRemarks.trim() || null,
        });
      } else if (selectedAction === "REJECT") {
        result = await rejectEmployeeLeave(uuid, {
          admin_remarks: adminRemarks.trim(),
        });
      }

      if (!result) {
        return;
      }

      // Close action dialog
      setIsActionDialogOpen(false);
      setSelectedLeave(null);
      setSelectedAction(null);

      // Close details if same leave is open
      if (viewLeave?.uuid === uuid) {
        setIsDetailsOpen(false);
        setViewLeave(null);
      }

      // Refresh list and statistics
      await handleRefresh();
    },
    [
      selectedLeave,
      selectedAction,
      approveEmployeeLeave,
      rejectEmployeeLeave,
      viewLeave,
      handleRefresh,
    ]
  );

  /* =======================================================
     EMPLOYEE NAME
  ======================================================= */

  const selectedEmployeeName = useMemo(() => {
    if (!selectedLeave?.employee) {
      return "Employee";
    }

    return [
      selectedLeave.employee.first_name,
      selectedLeave.employee.last_name,
    ]
      .filter(Boolean)
      .join(" ") || "Employee";
  }, [
    selectedLeave,
  ]);

  /* =======================================================
     REFRESH LOADING
  ======================================================= */

  const isRefreshing = isLoading || isStatsLoading;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["SUPER_ADMIN", "ADMIN"]}>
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
                  <CalendarDays size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Employee Leave Management
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Manage, review and process employee leave requests.
                  </p>
                </div>
              </div>

              {/* REFRESH BUTTON */}

              <button
                type="button"
                onClick={() => {
                  void handleRefresh();
                }}
                disabled={isRefreshing}
                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2}
                  className={isRefreshing ? "animate-spin" : ""}
                />

                <span>
                  {isRefreshing ? "Refreshing..." : "Refresh"}
                </span>
              </button>
            </div>
          </motion.header>

          {/* =================================================
              ERROR MESSAGE
          ================================================= */}

          {error && (
            <motion.section
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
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
                      Failed to load employee leaves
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
                  disabled={isRefreshing}
                  className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={14}
                    strokeWidth={1.8}
                    className={isRefreshing ? "animate-spin" : ""}
                  />

                  Try Again
                </button>
              </div>
            </motion.section>
          )}

          {/* =================================================
              EMPLOYEE LEAVE CONTENT
          ================================================= */}

          <main className="w-full px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-3 lg:space-y-4"
            >

              {/* =================================================
                  STATISTICS
              ================================================= */}

              <motion.div
                variants={itemVariants}
                className="w-full min-w-0"
              >
                <EmployeeLeaveStats
                  stats={stats}
                  isLoading={isStatsLoading}
                />
              </motion.div>

              {/* =================================================
                  TOOLBAR
              ================================================= */}

              <motion.div
                variants={itemVariants}
                className="w-full min-w-0"
              >
                <EmployeeLeaveToolbar
                  search={search}
                  status={status}
                  type={type}
                  isLoading={isLoading}
                  onSearchChange={handleSearchChange}
                  onStatusChange={handleStatusChange}
                  onTypeChange={handleTypeChange}
                  onRefresh={handleRefresh}
                />
              </motion.div>

              {/* =================================================
                  EMPLOYEE LEAVE TABLE
              ================================================= */}

              <motion.div
                variants={itemVariants}
                className="w-full min-w-0"
              >
                <EmployeeLeaveTable
                  leaves={filteredLeaves}
                  isLoading={isLoading}
                  processingLeaveUuid={processingLeaveUuid}
                  onView={handleViewLeave}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
              </motion.div>

              {/* =================================================
                  EMPTY SEARCH RESULT
              ================================================= */}

              {!isLoading &&
                leaves.length > 0 &&
                filteredLeaves.length === 0 && (
                  <motion.div
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center shadow-sm"
                  >
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                      <CalendarDays size={20} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No matching leave requests found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your search keyword.
                    </p>

                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="mt-3 text-xs font-semibold text-[#2E3192] transition hover:text-indigo-700 hover:underline"
                    >
                      Clear Filters
                    </button>
                  </motion.div>
                )}

            </motion.div>
          </main>
        </div>

        {/* =================================================
            LEAVE DETAILS
        ================================================= */}

        {isDetailsOpen && viewLeave && (
          <EmployeeLeaveDetails
            leave={viewLeave}
            isLoading={isDetailsLoading}
            isProcessing={isApproving || isRejecting}
            onApprove={handleApprove}
            onReject={handleReject}
            onBack={handleCloseDetails}
          />
        )}

        {/* =================================================
            APPROVE / REJECT DIALOG
        ================================================= */}

        <EmployeeLeaveActionDialog
          isOpen={isActionDialogOpen}
          action={selectedAction}
          employeeName={selectedEmployeeName}
          isSubmitting={isApproving || isRejecting}
          onClose={handleCloseActionDialog}
          onConfirm={handleConfirmAction}
        />

      </div>
    </ProtectedRoute>
  );
}
