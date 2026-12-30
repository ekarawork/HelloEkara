
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RotateCcw,
  Trash2,
  RefreshCw,
  ChartNoAxesCombined,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import ClientPerformanceDashboardStats from "@/src/components/admin/client-performance/ClientPerformanceDashboardStats";
import ClientPerformanceDailyLeadsChart from "@/src/components/admin/client-performance/ClientPerformanceDailyLeadsChart";
import ClientPerformanceSearch from "@/src/components/admin/client-performance/ClientPerformanceSearch";
import ClientPerformanceTable from "@/src/components/admin/client-performance/ClientPerformanceTable";
import ClientPerformanceSkeleton from "@/src/components/admin/client-performance/ClientPerformanceSkeleton";
import ClientPerformanceDetails from "@/src/components/admin/client-performance/ClientPerformanceDetails";
import ClientPerformancePagination from "@/src/components/admin/client-performance/ClientPerformancePagination";
import ClientPerformanceForm, {
  ClientOption,
} from "@/src/components/admin/client-performance/ClientPerformanceForm";

import ClientModal from "@/src/components/admin/client/ClientModal";
import ClientPerformanceMonthlyComparisonChart from "@/src/components/admin/client-performance/ClientPerformanceMonthlyComparisonChart";

import useClientPerformance from "@/src/hooks/admin/useClientPerformance";
import useClient from "@/src/hooks/admin/useClient";

import {
  ClientPerformance,
  ClientPerformanceServiceName,
  ClientServiceOption,
  CreateClientPerformancePayload,
  UpdateClientPerformancePayload,
  ClientPerformanceDashboardData,
} from "@/src/types/admin/clientPerformance.types";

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
      duration: 0.5,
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
   COMPONENT
========================================================= */

export default function AdminClientPerformancePage() {

  /* =======================================================
     STATE
  ======================================================= */

  const [performances, setPerformances] = useState<ClientPerformance[]>([]);

  const [search, setSearch] = useState("");

  const [serviceName, setServiceName] =
    useState<ClientPerformanceServiceName | "">("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [clients, setClients] = useState<ClientOption[]>([]);

  const [services, setServices] = useState<ClientServiceOption[]>([]);

  const [serviceFilterOptions, setServiceFilterOptions] =
    useState<ClientPerformanceServiceName[]>([]);

  const [hasLoadedPerformances, setHasLoadedPerformances] =
    useState(false);

  /* SELECTED PERFORMANCE */

  const [selectedPerformance, setSelectedPerformance] =
    useState<ClientPerformance | null>(null);

  const [isPerformanceDetailsOpen, setIsPerformanceDetailsOpen] =
    useState(false);

  /* TRASH */

  const [trashPerformances, setTrashPerformances] = useState<
    ClientPerformance[]
  >([]);

  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isTrashLoading, setIsTrashLoading] = useState(false);

  /* TRASH PAGINATION */

  const [trashCurrentPage, setTrashCurrentPage] = useState(1);
  const [trashPageSize] = useState(10);
  const [trashTotalPages, setTrashTotalPages] = useState(1);
  const [trashTotalCount, setTrashTotalCount] = useState(0);

  /* PERFORMANCE FORM */

  const [isPerformanceFormOpen, setIsPerformanceFormOpen] =
    useState(false);

  const [performanceFormMode, setPerformanceFormMode] =
    useState<"add" | "edit">("add");

  /* DASHBOARD DATA */

  const [dashboardData, setDashboardData] =
    useState<ClientPerformanceDashboardData | null>(null);

  /* =======================================================
     HOOKS
  ======================================================= */

  const {
    createPerformance,
    updatePerformance,
    getPerformances,
    getPerformance,
    getDashboardPerformance,
    deletePerformance,
    getTrashPerformances,
    restorePerformance,
    forceDeletePerformance,
    isLoading,
    clearError,
  } = useClientPerformance();

  const { getClients } = useClient();

  /* =======================================================
     LOAD CLIENTS AND SERVICES
  ======================================================= */

  useEffect(() => {
    const loadClientsForPerformance = async () => {
      const data = await getClients({
        page: 1,
        limit: 100,
      });

      if (!data) {
        return;
      }

      const clientOptions: ClientOption[] = data.rows.map(
        (client) => ({
          id: client.id,
          uuid: client.uuid,
          name: client.name,
        })
      );

      // Keep every service belonging to every client.
      // Do not deduplicate using service_name because
      // different clients can have the same service.

      const allServices: ClientServiceOption[] =
        data.rows.flatMap((client) =>
          (client.clientServices ?? []).map((service) => ({
            id: service.id,
            uuid: service.uuid,
            client_id: service.client_id,
            service_name: service.service_name,
            monthly_budget: Number(service.monthly_budget),
          }))
        );

      // Unique service names are needed only for the
      // performance search/filter dropdown.

      const uniqueServiceNames = Array.from(
        new Set(
          allServices.map((service) => service.service_name)
        )
      );

      setClients(clientOptions);
      setServices(allServices);
      setServiceFilterOptions(uniqueServiceNames);

      const serviceMap = new Map<
        ClientPerformanceServiceName,
        ClientServiceOption
      >();

      data.rows.forEach((client) => {
        (client.clientServices ?? []).forEach((service) => {
          if (!serviceMap.has(service.service_name)) {
            serviceMap.set(service.service_name, {
              id: service.id,
              uuid: service.uuid,
              client_id: service.client_id,
              service_name: service.service_name,
              monthly_budget: Number(service.monthly_budget),
            });
          }
        });
      });

      setClients(clientOptions);
      setServices(Array.from(serviceMap.values()));
      setServiceFilterOptions(
        Array.from(serviceMap.keys())
      );
    };

    loadClientsForPerformance();
  }, [getClients]);

  /* =======================================================
     LOAD PERFORMANCES
  ======================================================= */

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

  /* =======================================================
     INITIAL / FILTER LOAD
  ======================================================= */

  useEffect(() => {
    loadPerformances();
  }, [loadPerformances]);

  /* =======================================================
     LOAD DASHBOARD
  ======================================================= */

  const loadDashboard = useCallback(async () => {
    const data = await getDashboardPerformance({
      serviceName: serviceName || undefined,
    });

    if (data) {
      setDashboardData(data);
    }
  }, [getDashboardPerformance, serviceName]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /* =======================================================
     SEARCH
  ======================================================= */

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setCurrentPage(1);
  }, []);

  /* =======================================================
     FILTER
  ======================================================= */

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

const handleResetFilters = useCallback(() => {
  setSearch("");
  setServiceName("");
  setCurrentPage(1);
}, []);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    clearError();

    await Promise.all([
      loadPerformances(),
      loadDashboard(),
    ]);
  }, [
    clearError,
    loadPerformances,
    loadDashboard,
  ]);

  /* =======================================================
     ADD PERFORMANCE
  ======================================================= */

  const handleAddPerformance = useCallback(() => {
    clearError();

    setSelectedPerformance(null);
    setPerformanceFormMode("add");
    setIsPerformanceFormOpen(true);
  }, [clearError]);

  /* =======================================================
     VIEW PERFORMANCE
  ======================================================= */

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
      setIsPerformanceDetailsOpen(true);
    },
    [clearError, getPerformance]
  );

  /* =======================================================
     EDIT PERFORMANCE
  ======================================================= */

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
      setPerformanceFormMode("edit");
      setIsPerformanceFormOpen(true);
    },
    [clearError, getPerformance]
  );

  /* =======================================================
     CLOSE PERFORMANCE FORM
  ======================================================= */

  const handleClosePerformanceForm = useCallback(() => {
    setIsPerformanceFormOpen(false);
  }, []);

  /* =======================================================
     CREATE PERFORMANCE
  ======================================================= */

  const handleCreatePerformance = useCallback(
    async (data: CreateClientPerformancePayload) => {
      const created = await createPerformance(data);

      if (!created) {
        return;
      }

      setIsPerformanceFormOpen(false);

      // Refresh performance table
      await loadPerformances();

      // Refresh dashboard stats + chart
      await loadDashboard();
    },
    [
      createPerformance,
      loadPerformances,
      loadDashboard,
    ]
  );

  /* =======================================================
     UPDATE PERFORMANCE
  ======================================================= */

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

      setIsPerformanceFormOpen(false);
      setSelectedPerformance(null);

      // Refresh table
      await loadPerformances();

      // Refresh dashboard
      await loadDashboard();
    },
    [
      selectedPerformance,
      updatePerformance,
      loadPerformances,
      loadDashboard,
    ]
  );

  /* =======================================================
     CLOSE PERFORMANCE DETAILS
  ======================================================= */

  const handleClosePerformanceDetails = useCallback(() => {
    setIsPerformanceDetailsOpen(false);
    setSelectedPerformance(null);
  }, []);

  /* =======================================================
     DELETE PERFORMANCE
  ======================================================= */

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

      // Refresh dashboard stats and charts
      await loadDashboard();

      /*
       * If the deleted item was the last item on
       * the current page, move one page backward.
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
      loadDashboard,
    ]
  );

  /* =======================================================
     LOAD TRASH PERFORMANCES
  ======================================================= */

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
          setTrashTotalCount(data.count);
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

  /* =======================================================
     VIEW TRASH
  ======================================================= */

  const handleViewTrash = useCallback(() => {
    setTrashCurrentPage(1);
    setIsTrashOpen(true);
  }, []);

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

  /* =======================================================
     RESTORE PERFORMANCE
  ======================================================= */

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

      /* Refresh normal performance table */
      await loadPerformances();

      /* Refresh dashboard stats + chart */
      await loadDashboard();

      /*
       * If last item was removed from the current trash page,
       * move one page backward.
       */

      if (
        trashPerformances.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((previous) => previous - 1);
        return;
      }

      /* Refresh trash */
      await loadTrashPerformances();
    },
    [
      restorePerformance,
      loadPerformances,
      loadDashboard,
      trashPerformances.length,
      trashCurrentPage,
      loadTrashPerformances,
    ]
  );

  /* =======================================================
     FORCE DELETE
  ======================================================= */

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

  /* =======================================================
     INITIAL LOADING
  ======================================================= */

  const showInitialSkeleton =
    !hasLoadedPerformances;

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

<div className="min-h-screen w-full min-w-0 bg-[#F8FAFF] transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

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

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <ChartNoAxesCombined
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Client Performance
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Monitor client performance, daily leads and service metrics.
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
              MAIN CONTENT
          ================================================= */}

<main className="min-h-[calc(100vh-80px)] w-full min-w-0 bg-[#F8FAFF] px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">
  
            {showInitialSkeleton ? (
              <ClientPerformanceSkeleton />
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full min-w-0 space-y-3 lg:space-y-4"
              >

                {/* =================================================
                    DASHBOARD STATS
                ================================================= */}

                {dashboardData && (
                  <>
                    <motion.div variants={itemVariants}>
                      <ClientPerformanceDashboardStats
                        stats={dashboardData.stats}
                      />
                    </motion.div>

                    {/* =================================================
                        DAILY LEADS CHART
                    ================================================= */}

                    <motion.div
                      variants={itemVariants}
                      whileHover={{ y: -2 }}
                      transition={{
                        duration: 0.25,
                        ease: "easeOut",
                      }}
                      className="min-w-0"
                    >
                      <ClientPerformanceDailyLeadsChart
                        dailyLeads={dashboardData.dailyLeads}
                      />
                    </motion.div>

                    {/* =================================================
                        MONTHLY COMPARISON CHART
                    ================================================= */}

                    <motion.div
                      variants={itemVariants}
                      whileHover={{ y: -2 }}
                      transition={{
                        duration: 0.25,
                        ease: "easeOut",
                      }}
                      className="min-w-0"
                    >
                      <ClientPerformanceMonthlyComparisonChart
                        data={dashboardData.monthlyComparison}
                      />
                    </motion.div>
                  </>
                )}

                {/* =================================================
                    SEARCH / HEADER
                ================================================= */}

                <motion.div variants={itemVariants}>
                  <ClientPerformanceSearch
                    search={search}
                    service={serviceName}
                    services={serviceFilterOptions}
                    onSearch={handleSearch}
                    onServiceChange={handleServiceChange}
                    onTrashPerformances={handleViewTrash}
                    onAddPerformance={handleAddPerformance}
                    onReset={handleResetFilters}
                  />
                </motion.div>

                {/* =================================================
                    PERFORMANCE TABLE
                ================================================= */}

                <motion.div
                  variants={itemVariants}
                  className="min-w-0"
                >
                  <ClientPerformanceTable
                    performances={performances}
                    onView={handleViewPerformance}
                    onEdit={handleEditPerformance}
                    onDelete={handleDeletePerformance}
                  />
                </motion.div>

                {/* =================================================
                    PAGINATION
                ================================================= */}

                <motion.div variants={itemVariants}>
                  <ClientPerformancePagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </motion.div>

              </motion.div>
            )}

          </main>
        </div>

        {/* =====================================================
            PERFORMANCE FORM MODAL
        ===================================================== */}

        {isPerformanceFormOpen &&
          (performanceFormMode === "edit" ? (
            <ClientPerformanceForm
              mode="edit"
              clients={clients}
              services={services}
              initialData={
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
                  : undefined
              }
              onClose={handleClosePerformanceForm}
              onSubmit={handleUpdatePerformance}
              isLoading={isLoading}
              error={null}
            />
          ) : (
            <ClientPerformanceForm
              mode="add"
              clients={clients}
              services={services}
              initialData={undefined}
              onClose={handleClosePerformanceForm}
              onSubmit={handleCreatePerformance}
              isLoading={isLoading}
              error={null}
            />
          ))}

        {/* =====================================================
            PERFORMANCE DETAILS MODAL
        ===================================================== */}

        <ClientModal
          isOpen={isPerformanceDetailsOpen}
          onClose={handleClosePerformanceDetails}
          title="Performance Details"
          description={
            selectedPerformance?.client?.name
              ? `Performance details for ${selectedPerformance.client.name}`
              : "Complete performance details"
          }
        >
          {selectedPerformance && (
            <ClientPerformanceDetails
              performance={selectedPerformance}
            />
          )}
        </ClientModal>

        {/* =====================================================
            TRASH MODAL
        ===================================================== */}

        <ClientModal
          isOpen={isTrashOpen}
          onClose={() => setIsTrashOpen(false)}
          title="Deleted Performances"
          description="Performance records that have been moved to trash."
        >
          {isTrashLoading ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500">
                Loading deleted performances...
              </p>
            </div>
          ) : trashPerformances.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                Trash is empty
              </p>

              <p className="mt-1 text-xs text-slate-400">
                No soft-deleted performance records found.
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
                <ClientPerformancePagination
                  currentPage={trashCurrentPage}
                  totalPages={trashTotalPages}
                  onPageChange={setTrashCurrentPage}
                />
              </div>
            </>
          )}
        </ClientModal>

      </div>
    </ProtectedRoute>
  );
}
