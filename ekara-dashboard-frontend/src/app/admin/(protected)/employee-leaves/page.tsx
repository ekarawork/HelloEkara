
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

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
   COMPONENT
========================================================= */

export default function AdminEmployeeLeavePage() {

  /* =========================================================
     STATE
  ========================================================= */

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

  /* =========================================================
     HOOK
  ========================================================= */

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

  /* =========================================================
     LOAD EMPLOYEE LEAVES
  ========================================================= */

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

  /* =========================================================
     LOAD STATISTICS
  ========================================================= */

  const loadStats = useCallback(async () => {
    await getEmployeeLeaveStats();
  }, [getEmployeeLeaveStats]);

  /* =========================================================
     INITIAL LOAD / FILTER CHANGE
  ========================================================= */

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  /* =========================================================
     REFRESH
  ========================================================= */

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      loadLeaves(),
      loadStats(),
    ]);
  }, [
    loadLeaves,
    loadStats,
  ]);

  /* =========================================================
     SEARCH
  ========================================================= */

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  /* =========================================================
     STATUS FILTER
  ========================================================= */

  const handleStatusChange = useCallback(
    (value: EmployeeLeaveStatus | "ALL") => {
      setStatus(value);
    },
    []
  );

  /* =========================================================
     TYPE FILTER
  ========================================================= */

  const handleTypeChange = useCallback(
    (value: EmployeeLeaveType | "ALL") => {
      setType(value);
    },
    []
  );

  /* =========================================================
     CLEAR FILTERS
  ========================================================= */

  const handleClearFilters = useCallback(() => {
    setSearch("");
    setStatus("ALL");
    setType("ALL");
  }, []);

  /* =========================================================
     SEARCH FILTERED LEAVES
  ========================================================= */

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

  /* =========================================================
     VIEW LEAVE DETAILS
  ========================================================= */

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

  /* =========================================================
     CLOSE DETAILS
  ========================================================= */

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

  /* =========================================================
     OPEN ACTION DIALOG
  ========================================================= */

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

  /* =========================================================
     APPROVE
  ========================================================= */

  const handleApprove = useCallback(
    (uuid: string) => {
      handleOpenActionDialog(uuid, "APPROVE");
    },
    [handleOpenActionDialog]
  );

  /* =========================================================
     REJECT
  ========================================================= */

  const handleReject = useCallback(
    (uuid: string) => {
      handleOpenActionDialog(uuid, "REJECT");
    },
    [handleOpenActionDialog]
  );

  /* =========================================================
     CLOSE ACTION DIALOG
  ========================================================= */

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

  /* =========================================================
     CONFIRM APPROVE / REJECT
  ========================================================= */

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

  /* =========================================================
     EMPLOYEE NAME
  ========================================================= */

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

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <ProtectedRoute allowedRoles={["SUPER_ADMIN", "ADMIN"]}>

      <div className="min-h-screen bg-slate-50">

        <AdminNavbar />

        <main className="w-full">

          <div className="mx-auto w-full max-w-[1700px] space-y-5 px-4 py-6 sm:px-5 lg:px-6 xl:px-8">

            {/* ========================= PAGE HEADER ========================= */}

            <div className="flex flex-col gap-1">
              <h1 className="text-lg font-bold text-slate-900">
                Employee Leave Management
              </h1>

              <p className="text-xs text-slate-500">
                Manage, review and process employee leave requests.
              </p>
            </div>

            {/* ========================= STATISTICS ========================= */}
            <EmployeeLeaveStats
              stats={stats}
              isLoading={isStatsLoading}
            />

            {/* ========================= TOOLBAR ========================= */}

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

            {/* ========================= ERROR ========================= */}

            {error && (
              <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3">
                <p className="text-xs font-medium text-red-600">
                  {error}
                </p>
              </div>
            )}

            {/* ========================= TABLE ========================= */}

            <EmployeeLeaveTable
              leaves={filteredLeaves}
              isLoading={isLoading}
              processingLeaveUuid={processingLeaveUuid}
              onView={handleViewLeave}
              onApprove={handleApprove}
              onReject={handleReject}
            />

            {/* ========================= EMPTY SEARCH RESULT ========================= */}

            {!isLoading &&
              leaves.length > 0 &&
              filteredLeaves.length === 0 && (
                <div className="rounded-lg border border-slate-200 bg-white py-10 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    No matching leave requests found
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Try changing your search keyword.
                  </p>

                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="mt-3 text-xs font-semibold text-[#2E3192] hover:underline"
                  >
                    Clear Filters
                  </button>
                </div>
              )}

          </div>

        </main>

        {/* ========================= LEAVE DETAILS ========================= */}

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

        {/* ========================= APPROVE / REJECT DIALOG ========================= */}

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
