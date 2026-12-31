"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RotateCcw,
  Trash2,
} from "lucide-react";

import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import DataEntryNavbar from "@/src/components/data-entry/DataEntryNavbar";

import DataEntryDailySearch from "@/src/components/data-entry/daily-entry/DataEntryDailySearch";
import DataEntryDailyTable from "@/src/components/data-entry/daily-entry/DataEntryDailyTable";
import DataEntryDailyPagination from "@/src/components/data-entry/daily-entry/DataEntryDailyPagination";
import DataEntryDailyDetails from "@/src/components/data-entry/daily-entry/DataEntryDailyDetails";
import DataEntryDeleteConfirmModal from "@/src/components/data-entry/daily-entry/DataEntryDeleteConfirmModal";
import DataEntryDailyForm, {
  DataEntryDailyFormData,
  DataEntryClientOption,
  DataEntryClientServiceOption,
} from "@/src/components/data-entry/daily-entry/DataEntryDailyForm";

import DataEntryDailyFormModal from "@/src/components/data-entry/daily-entry/DataEntryDailyFormModal";

import useDataEntryPerformance from "@/src/hooks/dataEntry/useDataEntryPerformance";
import useClient from "@/src/hooks/admin/useClient";

import {
  ClientPerformance,
  ClientPerformanceServiceName,
  CreateClientPerformancePayload,
  UpdateClientPerformancePayload,
} from "@/src/types/admin/clientPerformance.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PAGE
========================================================= */

export default function DataEntryDailyPage() {
  /* =========================================================
     STATE
  ========================================================= */

  const [performances, setPerformances] = useState<
    ClientPerformance[]
  >([]);

  const [search, setSearch] = useState("");

  const [serviceName, setServiceName] =
    useState<ClientPerformanceServiceName | "">("");

  /* Pagination */

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const [totalPages, setTotalPages] = useState(1);

  /* Client / Service Options */

  const [clients, setClients] = useState<
    DataEntryClientOption[]
  >([]);

  const [services, setServices] = useState<
    DataEntryClientServiceOption[]
  >([]);

  const [serviceFilterOptions, setServiceFilterOptions] =
    useState<ClientPerformanceServiceName[]>([]);

  /* Loading */

  const [hasLoadedPerformances, setHasLoadedPerformances] =
    useState(false);

  const [isRefreshing, setIsRefreshing] = useState(false);

  /* Selected Performance */

  const [selectedPerformance, setSelectedPerformance] =
    useState<ClientPerformance | null>(null);

/* DELETE CONFIRMATION */

const [pendingDeletePerformance, setPendingDeletePerformance] =
  useState<ClientPerformance | null>(null);

const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] =
  useState(false);

const [isDeletingPerformance, setIsDeletingPerformance] =
  useState(false);

  /* Details Modal */

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  /* Form Modal */

  const [isFormOpen, setIsFormOpen] = useState(false);

  const [formMode, setFormMode] =
    useState<"add" | "edit">("add");

  /* Trash */

  const [trashPerformances, setTrashPerformances] = useState<
    ClientPerformance[]
  >([]);

  const [isTrashOpen, setIsTrashOpen] = useState(false);

  const [isTrashLoading, setIsTrashLoading] = useState(false);

  /* Trash Pagination */

  const [trashCurrentPage, setTrashCurrentPage] = useState(1);

  const [trashPageSize] = useState(10);

  const [trashTotalPages, setTrashTotalPages] = useState(1);

  /* =========================================================
     HOOKS
  ========================================================= */

  const {
    createPerformance,
    updatePerformance,
    getPerformances,
    getPerformance,
    deletePerformance,
    getTrashPerformances,
    restorePerformance,
    forceDeletePerformance,
    isLoading,
    clearError,
  } = useDataEntryPerformance();

  const { getClients } = useClient();

  /* =========================================================
     LOAD CLIENTS AND SERVICES
  ========================================================= */

  useEffect(() => {
    let isMounted = true;

    const loadClients = async () => {
      const data = await getClients({
        page: 1,
        limit: 100,
      });

      if (!data || !isMounted) {
        return;
      }

      const clientOptions: DataEntryClientOption[] =
        data.rows.map((client) => ({
          id: client.id,
          uuid: client.uuid,
          name: client.name,
        }));

      const serviceMap = new Map<
        ClientPerformanceServiceName,
        DataEntryClientServiceOption
      >();

      data.rows.forEach((client) => {
        (client.clientServices ?? []).forEach((service) => {
          if (!serviceMap.has(service.service_name)) {
            serviceMap.set(service.service_name, {
              id: service.id,
              uuid: service.uuid,
              client_id: service.client_id,
              service_name: service.service_name,
              monthly_budget: Number(
                service.monthly_budget
              ),
            });
          }
        });
      });

      if (!isMounted) {
        return;
      }

      setClients(clientOptions);
      setServices(Array.from(serviceMap.values()));

      setServiceFilterOptions(
        Array.from(serviceMap.keys())
      );
    };

    loadClients();

    return () => {
      isMounted = false;
    };
  }, [getClients]);

  /* =========================================================
     LOAD PERFORMANCES
  ========================================================= */

  const loadPerformances = useCallback(async () => {
    const data = await getPerformances({
      page: currentPage,
      limit: pageSize,
      search: search.trim() || undefined,
      serviceName: serviceName || undefined,
    });

    if (data) {
      setPerformances(data.rows);
      setTotalPages(data.totalPages);
    }

    setHasLoadedPerformances(true);
  }, [
    currentPage,
    pageSize,
    search,
    serviceName,
    getPerformances,
  ]);

  /* =========================================================
     INITIAL / FILTER LOAD
  ========================================================= */

  useEffect(() => {
    loadPerformances();
  }, [loadPerformances]);

  /* =========================================================
     SEARCH
  ========================================================= */

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setCurrentPage(1);
  }, []);

  /* =========================================================
     SERVICE FILTER
  ========================================================= */

  const handleServiceChange = useCallback(
    (value: ClientPerformanceServiceName | "") => {
      setServiceName(value);
      setCurrentPage(1);
    },
    []
  );

  /* =======================================================
   RESET FILTERS
======================================================= */

const handleRefreshFilters = useCallback(() => {
  setSearch("");
  setServiceName("");
  setCurrentPage(1);
}, []);

  /* =========================================================
     REFRESH
  ========================================================= */

  const handleRefresh = useCallback(async () => {
    clearError();
    setIsRefreshing(true);

    try {
      await loadPerformances();
    } finally {
      setIsRefreshing(false);
    }
  }, [clearError, loadPerformances]);

  /* =========================================================
     ADD PERFORMANCE
  ========================================================= */

  const handleAddPerformance = useCallback(() => {
    clearError();
    setSelectedPerformance(null);
    setFormMode("add");
    setIsFormOpen(true);
  }, [clearError]);

  /* =========================================================
     VIEW PERFORMANCE
  ========================================================= */

  const handleViewPerformance = useCallback(
    async (performance: ClientPerformance) => {
      clearError();

      if (!performance.uuid) {
        return;
      }

      const latestPerformance = await getPerformance(
        performance.uuid
      );

      if (!latestPerformance) {
        return;
      }

      setSelectedPerformance(latestPerformance);
      setIsDetailsOpen(true);
    },
    [clearError, getPerformance]
  );

  /* =========================================================
     EDIT PERFORMANCE
  ========================================================= */

  const handleEditPerformance = useCallback(
    async (performance: ClientPerformance) => {
      clearError();

      if (!performance.uuid) {
        return;
      }

      const latestPerformance = await getPerformance(
        performance.uuid
      );

      if (!latestPerformance) {
        return;
      }

      setSelectedPerformance(latestPerformance);
      setFormMode("edit");
      setIsFormOpen(true);
    },
    [clearError, getPerformance]
  );

  /* =========================================================
     CLOSE FORM
  ========================================================= */

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setSelectedPerformance(null);
    clearError();
  }, [clearError]);

  /* =========================================================
     CREATE PERFORMANCE
  ========================================================= */

  const handleCreatePerformance = useCallback(
    async (data: CreateClientPerformancePayload) => {
      const created = await createPerformance(data);

      if (!created) {
        return;
      }

      setIsFormOpen(false);
      setSelectedPerformance(null);
      setCurrentPage(1);

      if (currentPage === 1) {
        await loadPerformances();
      }
    },
    [
      createPerformance,
      currentPage,
      loadPerformances,
    ]
  );

  /* =========================================================
     UPDATE PERFORMANCE
  ========================================================= */

  const handleUpdatePerformance = useCallback(
    async (data: UpdateClientPerformancePayload) => {
      if (!selectedPerformance?.uuid) {
        return;
      }

      const updated = await updatePerformance(
        selectedPerformance.uuid,
        data
      );

      if (!updated) {
        return;
      }

      setIsFormOpen(false);
      setSelectedPerformance(null);

      await loadPerformances();
    },
    [
      selectedPerformance,
      updatePerformance,
      loadPerformances,
    ]
  );

  /* =========================================================
     CLOSE DETAILS
  ========================================================= */

  const handleCloseDetails = useCallback(() => {
    setIsDetailsOpen(false);
    setSelectedPerformance(null);
  }, []);

  /* =========================================================
     DELETE PERFORMANCE
  ========================================================= */

/* =========================================================
   DELETE PERFORMANCE - OPEN CONFIRMATION
========================================================= */

const handleDeletePerformance = useCallback(
  (performance: ClientPerformance) => {
    setPendingDeletePerformance(performance);
    setIsDeleteConfirmOpen(true);
  },
  []
);

/* =========================================================
   CANCEL DELETE
========================================================= */

const handleCancelDelete = useCallback(() => {
  if (isDeletingPerformance) return;

  setIsDeleteConfirmOpen(false);
  setPendingDeletePerformance(null);
}, [isDeletingPerformance]);

/* =========================================================
   CONFIRM DELETE
========================================================= */

const handleConfirmDelete = useCallback(async () => {
  if (!pendingDeletePerformance?.uuid) {
    return;
  }

  setIsDeletingPerformance(true);

  try {
    const deleted = await deletePerformance(
      pendingDeletePerformance.uuid
    );

    if (!deleted) {
      return;
    }

    setIsDeleteConfirmOpen(false);
    setPendingDeletePerformance(null);

    if (
      performances.length === 1 &&
      currentPage > 1
    ) {
      setCurrentPage((previous) => previous - 1);
      return;
    }

    await loadPerformances();
  } finally {
    setIsDeletingPerformance(false);
  }
}, [
  pendingDeletePerformance,
  deletePerformance,
  performances.length,
  currentPage,
  loadPerformances,
]);

  /* =========================================================
     LOAD TRASH
  ========================================================= */

  const loadTrashPerformances = useCallback(
    async (page = trashCurrentPage) => {
      setIsTrashLoading(true);

      try {
        const data = await getTrashPerformances({
          page,
          limit: trashPageSize,
        });

        if (data) {
          setTrashPerformances(data.rows);
          setTrashTotalPages(data.totalPages);
        }
      } finally {
        setIsTrashLoading(false);
      }
    },
    [
      getTrashPerformances,
      trashCurrentPage,
      trashPageSize,
    ]
  );

  /* =========================================================
     OPEN TRASH
  ========================================================= */

  const handleViewTrash = useCallback(() => {
    setTrashCurrentPage(1);
    setIsTrashOpen(true);
  }, []);

  /* =========================================================
     LOAD TRASH WHEN OPEN / PAGE CHANGE
  ========================================================= */

  useEffect(() => {
    if (!isTrashOpen) {
      return;
    }

    loadTrashPerformances();
  }, [
    isTrashOpen,
    trashCurrentPage,
    loadTrashPerformances,
  ]);

  /* =========================================================
     RESTORE PERFORMANCE
  ========================================================= */

  const handleRestorePerformance = useCallback(
    async (performance: ClientPerformance) => {
      if (!performance.uuid) {
        return;
      }

      const restored = await restorePerformance(
        performance.uuid
      );

      if (!restored) {
        return;
      }

      await loadPerformances();

      if (
        trashPerformances.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((previous) => previous - 1);
        return;
      }

      await loadTrashPerformances();
    },
    [
      restorePerformance,
      loadPerformances,
      trashPerformances.length,
      trashCurrentPage,
      loadTrashPerformances,
    ]
  );

  /* =========================================================
     FORCE DELETE
  ========================================================= */

  const handleForceDeletePerformance = useCallback(
    async (performance: ClientPerformance) => {
      if (!performance.uuid) {
        return;
      }

      const deleted = await forceDeletePerformance(
        performance.uuid
      );

      if (!deleted) {
        return;
      }

      if (
        trashPerformances.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((previous) => previous - 1);
        return;
      }

      await loadTrashPerformances();
    },
    [
      forceDeletePerformance,
      trashPerformances.length,
      trashCurrentPage,
      loadTrashPerformances,
    ]
  );

  /* =========================================================
     EDIT FORM INITIAL DATA
  ========================================================= */

  const editInitialData: DataEntryDailyFormData | undefined =
    selectedPerformance
      ? {
          client_id: String(
            selectedPerformance.client_id
          ),

          client_service_id: String(
            selectedPerformance.client_service_id
          ),

          performance_date:
            selectedPerformance.performance_date,

          daily_spend: String(
            selectedPerformance.daily_spend ?? 0
          ),

          impressions: String(
            selectedPerformance.impressions ?? 0
          ),

          clicks: String(
            selectedPerformance.clicks ?? 0
          ),

          leads: String(
            selectedPerformance.leads ?? 0
          ),
        }
      : undefined;

  /* =========================================================
     LOADING SKELETON
  ========================================================= */

  const renderLoadingSkeleton = () => (
    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-indigo-50/40 px-5 py-4">
        <div className="grid grid-cols-6 gap-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-3 animate-pulse rounded-full bg-slate-200"
            />
          ))}
        </div>
      </div>

      <div className="space-y-5 p-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-5"
          >
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-slate-100" />

            <div className="grid flex-1 grid-cols-2 gap-5 sm:grid-cols-5">
              {Array.from({ length: 5 }).map((_, itemIndex) => (
                <div
                  key={itemIndex}
                  className="h-3 animate-pulse rounded-full bg-slate-100"
                />
              ))}
            </div>

            <div className="h-9 w-9 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <ProtectedRoute allowedRoles={["DATA_ENTRY"]}>
      <div
  className={`${poppins.className} relative min-h-screen w-full min-w-0 max-w-full overflow-x-clip bg-[#F8FAFF]`}
>
<DataEntryNavbar />

<div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">
  <main className="w-full min-w-0 max-w-full">
          <div className="mx-auto w-full max-w-[1700px] px-3 py-5 sm:px-5 sm:py-6 lg:px-7 lg:py-7 xl:px-9">

            {/* =================================================
                HEADER / SEARCH / FILTERS
            ================================================= */}

            <DataEntryDailySearch
              search={search}
              service={serviceName}
              services={serviceFilterOptions}
              onSearch={handleSearch}
              onServiceChange={handleServiceChange}
              onTrashPerformances={handleViewTrash}
              onAddPerformance={handleAddPerformance}
              onRefresh={handleRefreshFilters}
            />

            {/* =================================================
                PERFORMANCE TABLE
            ================================================= */}

            {!hasLoadedPerformances ? (
              renderLoadingSkeleton()
            ) : (
              <>
                <DataEntryDailyTable
                  performances={performances}
                  onView={handleViewPerformance}
                  onEdit={handleEditPerformance}
                  onDelete={handleDeletePerformance}
                />

                {/* PAGINATION */}

                {totalPages > 1 && (
                  <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white px-3 py-2 shadow-[0_3px_14px_rgba(15,23,42,0.025)] sm:px-4">
                    <DataEntryDailyPagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                    />
                  </div>
                )}
              </>
            )}
          </div>
         </main>
</div>

        {/* =====================================================
            ADD / EDIT FORM MODAL
        ===================================================== */}

        <DataEntryDailyFormModal
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          title={
            formMode === "edit"
              ? "Edit Daily Performance"
              : "Add Daily Performance"
          }
          description={
            formMode === "edit"
              ? "Update daily client performance data."
              : "Add a new daily client performance record."
          }
        >
          {isFormOpen &&
            (formMode === "edit" ? (
              <DataEntryDailyForm
                mode="edit"
                clients={clients}
                services={services}
                initialData={editInitialData}
                onClose={handleCloseForm}
                onSubmit={handleUpdatePerformance}
                isLoading={isLoading}
                error={null}
              />
            ) : (
              <DataEntryDailyForm
                mode="add"
                clients={clients}
                services={services}
                initialData={undefined}
                onClose={handleCloseForm}
                onSubmit={handleCreatePerformance}
                isLoading={isLoading}
                error={null}
              />
            ))}
        </DataEntryDailyFormModal>

        {/* =====================================================
            PERFORMANCE DETAILS MODAL
        ===================================================== */}

        <DataEntryDailyFormModal
          isOpen={isDetailsOpen}
          onClose={handleCloseDetails}
          title="Performance Details"
          description={
            selectedPerformance?.client?.name
              ? `Performance details for ${selectedPerformance.client.name}`
              : "Complete daily performance details."
          }
        >
          {selectedPerformance && (
            <DataEntryDailyDetails
              performance={selectedPerformance}
            />
          )}
        </DataEntryDailyFormModal>

        {/* =====================================================
            TRASH MODAL
        ===================================================== */}

        <DataEntryDailyFormModal
          isOpen={isTrashOpen}
          onClose={() => setIsTrashOpen(false)}
          title="Deleted Performances"
          description="Performance records that have been moved to trash."
        >
          {isTrashLoading ? (
            <div className="py-10 text-center">
              <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#2E3192]" />

              <p className="mt-3 text-sm text-slate-500">
                Loading deleted performances...
              </p>
            </div>
          ) : trashPerformances.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                Trash is empty
              </p>

              <p className="mt-1 text-xs text-slate-400">
                No deleted performance records found.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {trashPerformances.map((performance) => {
                  const date = performance.performance_date
                    ? new Date(
                        performance.performance_date
                      ).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "No date";

                  return (
                    <div
                      key={performance.uuid}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-semibold text-slate-600">
                          {(performance.client?.name || "Client")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {performance.client?.name || "Unknown Client"}
                          </p>

                          <p className="truncate text-xs text-slate-400">
                            {date}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {/* RESTORE */}

                        <button
                          type="button"
                          onClick={() =>
                            handleRestorePerformance(performance)
                          }
                          title="Restore performance"
                          aria-label="Restore performance"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#B9BAFF] hover:bg-[#F8F8FF] hover:text-[#2E3192]"
                        >
                          <RotateCcw
                            size={15}
                            strokeWidth={1.8}
                          />
                        </button>

                        {/* PERMANENT DELETE */}

                        <button
                          type="button"
                          onClick={() =>
                            handleForceDeletePerformance(performance)
                          }
                          title="Permanently delete"
                          aria-label="Permanently delete performance"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-100 bg-white text-red-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2
                            size={15}
                            strokeWidth={1.8}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* TRASH PAGINATION */}

              <div className="mt-4">
                <DataEntryDailyPagination
                  currentPage={trashCurrentPage}
                  totalPages={trashTotalPages}
                  onPageChange={setTrashCurrentPage}
                />
              </div>
            </>
          )}
        </DataEntryDailyFormModal>

        {/* =====================================================
    DELETE CONFIRMATION MODAL
===================================================== */}

<DataEntryDeleteConfirmModal
  isOpen={isDeleteConfirmOpen}
  isLoading={isDeletingPerformance}
  title="Delete Performance?"
  description={
    pendingDeletePerformance?.client?.name
      ? `Are you sure you want to delete the performance record of ${pendingDeletePerformance.client.name}? This record will be moved to trash.`
      : "Are you sure you want to delete this performance record? This record will be moved to trash."
  }
  onConfirm={handleConfirmDelete}
  onCancel={handleCancelDelete}
/>


      </div>
    </ProtectedRoute>
  );
}