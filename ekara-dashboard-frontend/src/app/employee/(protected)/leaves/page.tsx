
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
} from "lucide-react";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import EmployeeLeaveStats from "@/src/components/employee/employeeLeave/EmployeeLeaveStats";
import EmployeeLeaveFilters from "@/src/components/employee/employeeLeave/EmployeeLeaveFilters";
import EmployeeLeaveTable from "@/src/components/employee/employeeLeave/EmployeeLeaveTable";
import EmployeeLeaveForm from "@/src/components/employee/employeeLeave/EmployeeLeaveForm";
import EmployeeLeaveDetails from "@/src/components/employee/employeeLeave/EmployeeLeaveDetails";
import EmployeeLeaveCancelDialog from "@/src/components/employee/employeeLeave/EmployeeLeaveCancelDialog";
import EmployeeLeaveEmptyState from "@/src/components/employee/employeeLeave/EmployeeLeaveEmptyState";

import useEmployeeLeave from "@/src/hooks/employee/useEmployeeLeave";

import type {
  EmployeeLeave,
  EmployeeLeaveDashboardQuery,
  CreateEmployeeLeavePayload,
} from "@/src/types/employee/employeeLeave.types";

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

  const loadLeaves = useCallback(async () => {
    const data = await getEmployeeLeaves(filters);

    if (data) {
      setLeaves(data.rows || []);
    } else {
      setLeaves([]);
    }
  }, [getEmployeeLeaves, filters]);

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
      setFilters(nextFilters);
    },
    [clearError]
  );

  const handleClearFilters = useCallback(() => {
    clearError();
    setFilters({});
  }, [clearError]);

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

      await loadLeaves();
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
     FILTERED EMPTY STATE
  ======================================================= */

  const isEmpty = !isLoading && leaves.length === 0;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div className="min-h-screen bg-slate-50">
        <EmployeeNavbar />

        <main className="w-full bg-slate-50">

          {/* ========================= HEADER ========================= */}

          <header className="w-full px-4 pt-5 sm:px-5 lg:px-6 lg:pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                  My Leaves
                </h1>

                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  Apply for leave and manage your leave requests.
                </p>
              </div>

              {!isFormOpen && !isDetailsOpen && (
                <div className="flex items-center gap-2">

                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isLoading}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        isLoading ? "animate-spin" : ""
                      }`}
                    />

                    Refresh
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenForm}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#252879] focus:outline-none focus:ring-2 focus:ring-[#2E3192]/20"
                  >
                    <Plus className="h-4 w-4" />

                    Apply Leave
                  </button>

                </div>
              )}

            </div>
          </header>

          {/* ========================= CONTENT ========================= */}

          <section className="w-full px-4 pb-6 pt-5 sm:px-5 lg:px-6 lg:pt-6">
            <div className="space-y-5">

              {/* ========================= ERROR ========================= */}

              {error && !isLoading && (
                <div className="flex w-full items-start justify-between gap-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3">

                  <div>
                    <p className="text-xs font-semibold text-red-700">
                      Failed to load leave requests
                    </p>

                    <p className="mt-0.5 text-[11px] leading-5 text-red-600">
                      {error}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-[10px] font-medium text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
                  >
                    Try Again
                  </button>

                </div>
              )}

              {/* ========================= LEAVE DASHBOARD ========================= */}

              <div className="space-y-5">

                {/* ========================= STATS ========================= */}

                <EmployeeLeaveStats
                  leaves={leaves}
                  isLoading={isLoading}
                />

                {/* ========================= FILTERS + TABLE ========================= */}

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">

                  {/* ========================= LEFT SIDE ========================= */}

                  <div className="order-1 min-w-0">

                    {isLoading && leaves.length === 0 ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-6">
                        <div className="animate-pulse space-y-4">

                          <div className="h-5 w-40 rounded bg-slate-100" />

                          <div className="h-10 w-full rounded-lg bg-slate-100" />

                          <div className="space-y-3">
                            {Array.from(
                              { length: 5 },
                              (_, index) => (
                                <div
                                  key={index}
                                  className="h-12 w-full rounded-lg bg-slate-100"
                                />
                              )
                            )}
                          </div>

                        </div>
                      </div>
                    ) : isEmpty ? (
                      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

                        <EmployeeLeaveEmptyState
                          isFiltered={hasActiveFilters}
                          onApplyLeave={handleOpenForm}
                          onClearFilters={handleClearFilters}
                        />

                      </div>
                    ) : (
                      <EmployeeLeaveTable
                        leaves={leaves}
                        isLoading={isLoading}
                        cancellingUuid={processingLeaveUuid}
                        onView={handleViewLeave}
                        onCancel={handleOpenCancelDialog}
                      />
                    )}

                  </div>

                  {/* ========================= RIGHT SIDE - FILTERS ========================= */}

                  <aside className="order-2 w-full">
                    <EmployeeLeaveFilters
                      filters={filters}
                      onFilterChange={handleFilterChange}
                      onClearFilters={handleClearFilters}
                    />
                  </aside>

                </div>
              </div>

            </div>
          </section>
        </main>

        {/* ========================= APPLY LEAVE MODAL ========================= */}

        {isFormOpen && (
          <EmployeeLeaveForm
            onSubmit={handleCreateLeave}
            isSubmitting={isCreating}
            onCancel={handleCloseForm}
          />
        )}

        {/* ========================= LEAVE DETAILS MODAL ========================= */}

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
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 px-3 py-4 backdrop-blur-[2px]">
              <div className="w-full max-w-[700px] rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
                <div className="animate-pulse space-y-4">
                  <div className="h-5 w-40 rounded bg-slate-100" />
                  <div className="h-4 w-full rounded bg-slate-100" />
                  <div className="h-4 w-2/3 rounded bg-slate-100" />
                  <div className="h-24 w-full rounded-xl bg-slate-100" />
                </div>
              </div>
            </div>
          ) : (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 px-3 py-4 backdrop-blur-[2px]">
              <div className="w-full max-w-[420px] rounded-xl border border-slate-200 bg-white p-6 text-center shadow-xl">

                <p className="text-sm font-semibold text-slate-700">
                  Unable to load leave details.
                </p>

                <button
                  type="button"
                  onClick={handleBackToList}
                  className="mt-3 text-xs font-semibold text-[#2E3192] hover:underline"
                >
                  Back to leave list
                </button>

              </div>
            </div>
          )
        )}

        {/* ========================= CANCEL CONFIRMATION DIALOG ========================= */}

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
