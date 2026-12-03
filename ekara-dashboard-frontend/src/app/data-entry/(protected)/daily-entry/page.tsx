
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RotateCcw,
  Trash2,
  Plus,
  Trash,
} from "lucide-react";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import DataEntryNavbar from "@/src/components/data-entry/DataEntryNavbar";

import DataEntryDailySearch from "@/src/components/data-entry/daily-entry/DataEntryDailySearch";
import DataEntryDailyTable from "@/src/components/data-entry/daily-entry/DataEntryDailyTable";
import DataEntryDailyPagination from "@/src/components/data-entry/daily-entry/DataEntryDailyPagination";
import DataEntryDailyDetails from "@/src/components/data-entry/daily-entry/DataEntryDailyDetails";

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
  const [totalCount, setTotalCount] = useState(0);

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
      setTotalCount(data.count);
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

      /*
       * Reload table after creating a record.
       * The current page is reset to page 1.
       */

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

  const handleDeletePerformance = useCallback(
    async (performance: ClientPerformance) => {
      if (!performance.uuid) {
        return;
      }

      const deleted = await deletePerformance(
        performance.uuid
      );

      if (!deleted) {
        return;
      }

      /*
       * If the deleted item was the last item
       * on the current page, move one page backward.
       */

      if (
        performances.length === 1 &&
        currentPage > 1
      ) {
        setCurrentPage((previous) => previous - 1);
        return;
      }

      await loadPerformances();
    },
    [
      deletePerformance,
      performances.length,
      currentPage,
      loadPerformances,
    ]
  );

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

      /*
       * If the last item was removed from the
       * current trash page, move one page backward.
       */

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
     RENDER
  ========================================================= */

  return (
    <ProtectedRoute allowedRoles={["DATA_ENTRY"]}>
      <div className="min-h-screen bg-slate-50">

        <DataEntryNavbar />

        <main className="w-full">
          <div className="mx-auto w-full max-w-[1700px] px-4 py-6 sm:px-5 lg:px-6 xl:px-8">

            {/* SEARCH / HEADER */}

            <DataEntryDailySearch
              search={search}
              service={serviceName}
              services={serviceFilterOptions}
              isRefreshing={isRefreshing}
              onSearch={handleSearch}
              onServiceChange={handleServiceChange}
              onRefresh={handleRefresh}
              onAddPerformance={handleAddPerformance}
              onTrashPerformances={handleViewTrash}
            />

            {/* PERFORMANCE TABLE */}

            {!hasLoadedPerformances ? (
              <div className="rounded-xl border border-slate-100 bg-white px-4 py-16 text-center">
                <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-[#2E3192]" />

                <p className="mt-3 text-sm text-slate-500">
                  Loading daily performance records...
                </p>
              </div>
            ) : (
              <>
                <DataEntryDailyTable
                  performances={performances}
                  onView={handleViewPerformance}
                  onEdit={handleEditPerformance}
                  onDelete={handleDeletePerformance}
                />

                {/* PAGINATION */}

                <DataEntryDailyPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </>
            )}

          </div>
        </main>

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

      </div>
    </ProtectedRoute>
  );
}
