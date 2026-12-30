
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  Users,
  RotateCcw,
  Trash2,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

/* =========================================================
   COMPONENTS
========================================================= */

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import ClientSearch from "@/src/components/admin/client/ClientSearch";
import ClientTable from "@/src/components/admin/client/ClientTable";
import ClientForm, {
  ClientFormData,
  ClientFormSubmitData,
} from "@/src/components/admin/client/ClientForm";

import ClientModal from "@/src/components/admin/client/ClientModal";
import ClientSkeleton from "@/src/components/admin/client/ClientSkeleton";
import ClientDetails from "@/src/components/admin/client/ClientDetails";
import ClientPagination from "@/src/components/admin/client/ClientPagination";

import ClientDeleteOtpModal from "@/src/components/admin/client/ClientDeleteOtpModal";

/* =========================================================
   HOOKS
========================================================= */

import useClient from "@/src/hooks/admin/useClient";
import useClientPortal from "@/src/hooks/admin/useClientPortal";

/* =========================================================
   TYPES
========================================================= */

import {
  Client,
  CreateClientPayload,
  UpdateClientPayload,
} from "@/src/types/admin/client.types";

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
    y: 15,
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
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

/* =========================================================
   COMPONENT
========================================================= */

export default function AdminClientPage() {
  /* =======================================================
     STATES
  ======================================================= */

  const [isClientFormOpen, setIsClientFormOpen] =
    useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [clients, setClients] = useState<Client[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [hasLoadedClients, setHasLoadedClients] =
    useState(false);

  const [isRefreshing, setIsRefreshing] = useState(false);

  // Selected Client For Edit
  const [selectedClient, setSelectedClient] =
    useState<Client | null>(null);

  const [viewClient, setViewClient] =
    useState<Client | null>(null);

  const [isClientDetailsOpen, setIsClientDetailsOpen] =
    useState(false);

  // Trash
  const [trashClients, setTrashClients] =
    useState<Client[]>([]);

  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isTrashLoading, setIsTrashLoading] = useState(false);

  // Trash Pagination
  const [trashCurrentPage, setTrashCurrentPage] = useState(1);
  const [trashPageSize] = useState(10);

  const [trashTotalPages, setTrashTotalPages] = useState(1);
  const [trashTotalCount, setTrashTotalCount] = useState(0);

  // Client Delete OTP Modal
  const [deleteOtpClient, setDeleteOtpClient] =
    useState<Client | null>(null);

  // Edit Mode
  const [isEditMode, setIsEditMode] = useState(false);

  /* =======================================================
     CLIENT HOOKS
  ======================================================= */

  const {
    createClient,
    getClients,
    getClient,
    updateClient,
    updateClientStatus,
    startClientDeleteOtp,
    resendClientDeleteOtp,
    deleteClient,
    getTrashClients,
    restoreClient,
    forceDeleteClient,
    isLoading,
    error,
    clearError,
  } = useClient();

  const {
    createClientPortalAccess,
  } = useClientPortal();

  /* =======================================================
     LOAD CLIENTS
  ======================================================= */

  const loadClients = useCallback(async () => {
    const data = await getClients({
      page: currentPage,
      limit: pageSize,
      search: search.trim() || undefined,
      status:
        filter !== "All"
          ? filter === "Active"
            ? "ACTIVE"
            : "INACTIVE"
          : undefined,
    });

    if (data) {
      setClients(data.rows);
      setTotalPages(data.totalPages);
      setTotalCount(data.count);
    }

    setHasLoadedClients(true);
  }, [
    getClients,
    currentPage,
    pageSize,
    search,
    filter,
  ]);

  /* =======================================================
     REFRESH CLIENTS
  ======================================================= */
const handleRefresh = useCallback(async () => {
  if (isRefreshing) return;

  setIsRefreshing(true);

  // Reset search, filter and pagination
  setSearch("");
  setFilter("All");
  setCurrentPage(1);

  try {
    const data = await getClients({
      page: 1,
      limit: pageSize,
    });

    if (data) {
      setClients(data.rows);
      setTotalPages(data.totalPages);
      setTotalCount(data.count);
    }
  } finally {
    setIsRefreshing(false);
  }
}, [isRefreshing, getClients, pageSize]);

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  /* =======================================================
     CLEAR SEARCH & FILTER
  ======================================================= */

  const handleClearClients = useCallback(() => {
    setSearch("");
    setFilter("All");
    setCurrentPage(1);
  }, []);

  /* =======================================================
     ADD CLIENT
  ======================================================= */

  const handleAddClient = useCallback(() => {
    clearError();
    setSelectedClient(null);
    setIsEditMode(false);
    setIsClientFormOpen(true);
  }, [clearError]);

  /* =======================================================
     LOAD TRASH CLIENTS
  ======================================================= */

  const loadTrashClients = useCallback(
    async (page = trashCurrentPage) => {
      setIsTrashLoading(true);

      try {
        const data = await getTrashClients({
          page,
          limit: trashPageSize,
        });

        if (data) {
          setTrashClients(data.rows);
          setTrashTotalPages(data.totalPages);
          setTrashTotalCount(data.count);
        }
      } finally {
        setIsTrashLoading(false);
      }
    },
    [
      getTrashClients,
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

    loadTrashClients();
  }, [
    isTrashOpen,
    trashCurrentPage,
    loadTrashClients,
  ]);

  /* =======================================================
     RESTORE CLIENT
  ======================================================= */

  const handleRestoreClient = useCallback(
    async (client: Client) => {
      if (!client.uuid) {
        return;
      }

      const restoredClient = await restoreClient(client.uuid);

      if (!restoredClient) {
        return;
      }

      await loadClients();

      if (
        trashClients.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((prev) => prev - 1);
        return;
      }

      await loadTrashClients();
    },
    [
      restoreClient,
      loadClients,
      trashClients.length,
      trashCurrentPage,
      loadTrashClients,
    ]
  );

  /* =======================================================
     PERMANENTLY DELETE CLIENT
  ======================================================= */

  const handleForceDeleteClient = useCallback(
    async (client: Client) => {
      if (!client.uuid) {
        return;
      }

      const deleted = await forceDeleteClient(client.uuid);

      if (!deleted) {
        return;
      }

      if (
        trashClients.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((prev) => prev - 1);
        return;
      }

      await loadTrashClients();
    },
    [
      forceDeleteClient,
      trashClients.length,
      trashCurrentPage,
      loadTrashClients,
    ]
  );

  /* =======================================================
     EDIT CLIENT
  ======================================================= */

  const handleEditClient = useCallback(
    async (client: Client) => {
      clearError();

      const uuid = client.uuid;

      if (!uuid) {
        return;
      }

      const latestClient = await getClient(uuid);

      if (!latestClient) {
        return;
      }

      setSelectedClient(latestClient);
      setIsEditMode(true);
      setIsClientFormOpen(true);
    },
    [clearError, getClient]
  );

  /* =======================================================
     VIEW CLIENT
  ======================================================= */

  const handleViewClient = useCallback(
    async (client: Client) => {
      clearError();

      if (!client.uuid) {
        return;
      }

      const latestClient = await getClient(client.uuid);

      if (!latestClient) {
        return;
      }

      setViewClient(latestClient);
      setIsClientDetailsOpen(true);
    },
    [clearError, getClient]
  );

  /* =======================================================
     VIEW CLIENT PORTAL
  ======================================================= */

  const handleViewClientPortal = useCallback(
    async (client: Client) => {
      if (!client.uuid) {
        return;
      }

      const portalAccess =
        await createClientPortalAccess(client.uuid);

      if (!portalAccess?.token) {
        return;
      }

      const portalUrl =
        `/client/dashboard#preview_token=${encodeURIComponent(
          portalAccess.token
        )}`;

      window.open(
        portalUrl,
        "_blank",
        "noopener,noreferrer"
      );
    },
    [createClientPortalAccess]
  );

  /* =======================================================
     CLOSE CLIENT DETAILS
  ======================================================= */

  const handleCloseClientDetails = useCallback(() => {
    setIsClientDetailsOpen(false);
    setViewClient(null);
  }, []);

  /* =======================================================
     DISABLE / ENABLE CLIENT
  ======================================================= */

  const handleToggleClientStatus = useCallback(
    async (client: Client) => {
      if (!client.uuid) {
        return;
      }

      const nextStatus =
        client.status === "ACTIVE"
          ? "INACTIVE"
          : "ACTIVE";

      const updatedClient = await updateClientStatus(
        client.uuid,
        {
          status: nextStatus,
        }
      );

      if (!updatedClient) {
        return;
      }

      await loadClients();
    },
    [updateClientStatus, loadClients]
  );

  /* =======================================================
     OPEN CLIENT DELETE OTP MODAL
  ======================================================= */

  const handleDeleteClient = useCallback(
    (client: Client) => {
      if (!client.uuid) {
        return;
      }

      setDeleteOtpClient(client);
    },
    []
  );

  /* =======================================================
     START CLIENT DELETE OTP
  ======================================================= */

  const handleStartDeleteOtp = useCallback(
    async (uuid: string) => {
      return await startClientDeleteOtp(uuid);
    },
    [startClientDeleteOtp]
  );

  /* =======================================================
     RESEND CLIENT DELETE OTP
  ======================================================= */

  const handleResendDeleteOtp = useCallback(
    async (challengeToken: string) => {
      return await resendClientDeleteOtp(challengeToken);
    },
    [resendClientDeleteOtp]
  );

  /* =======================================================
     VERIFY AND DELETE CLIENT
  ======================================================= */

  const handleVerifyDeleteOtp = useCallback(
    async (
      uuid: string,
      payload: {
        challenge_token: string;
        otp: string;
      }
    ) => {
      const deleted = await deleteClient(uuid, payload);

      if (!deleted) {
        return false;
      }

      setDeleteOtpClient(null);

      await loadClients();

      return true;
    },
    [deleteClient, loadClients]
  );

  /* =======================================================
     CLOSE DELETE OTP MODAL
  ======================================================= */

  const handleCloseDeleteOtp = useCallback(() => {
    setDeleteOtpClient(null);
  }, []);

  /* =======================================================
     CLOSE CLIENT FORM MODAL
  ======================================================= */

  const handleCloseClientModal = useCallback(() => {
    clearError();
    setIsClientFormOpen(false);
    setSelectedClient(null);
    setIsEditMode(false);
  }, [clearError]);

  /* =======================================================
     CREATE CLIENT
  ======================================================= */

const handleCreateClient = async (
  data: ClientFormSubmitData
) => {
  const payload: CreateClientPayload = {
    ...data,
    monthly_service_fee: Number(data.monthly_service_fee),
    services: data.services.map((service) => ({
      service_name: service.service_name,
      monthly_budget: Number(service.monthly_budget),
    })),
  };

  const createdClient = await createClient(payload);

  if (!createdClient) {
    return;
  }

  setIsClientFormOpen(false);

  await loadClients();
};

  /* =======================================================
     UPDATE CLIENT
  ======================================================= */

const handleUpdateClient = async (
  data: ClientFormSubmitData
) => {
    if (!selectedClient?.uuid) {
      return;
    }

    const payload: UpdateClientPayload = {
      name: data.name.trim(),
      email: data.email.trim(),
      login_id: data.login_id.trim(),
      monthly_service_fee: Number(data.monthly_service_fee),

      website_url: data.website_url.trim() || undefined,
      instagram_url: data.instagram_url.trim() || undefined,
      facebook_url: data.facebook_url.trim() || undefined,
      linkedin_url: data.linkedin_url.trim() || undefined,
      youtube_url: data.youtube_url.trim() || undefined,

      services: data.services.map((service) => ({
        service_name: service.service_name,
        monthly_budget: Number(service.monthly_budget),
      })),

      profile_photo: data.profile_photo || null,
      agreement_contract: data.agreement_contract || null,
    };

    if (data.password.trim()) {
      payload.password = data.password.trim();
    }

    const updatedClient = await updateClient(
      selectedClient.uuid,
      payload
    );

    if (!updatedClient) {
      return;
    }

    setIsClientFormOpen(false);
    setSelectedClient(null);
    setIsEditMode(false);

    await loadClients();
  };

  /* =======================================================
     FORM SUBMIT
  ======================================================= */
const handleClientSubmit = async (
  data: ClientFormSubmitData
) => {
  if (isEditMode) {
    await handleUpdateClient(data);
    return;
  }

  await handleCreateClient(data);
};

  /* =======================================================
     CONVERT CLIENT -> FORM DATA
  ======================================================= */

  const getEditInitialData = useCallback(
    (client: Client): Partial<ClientFormData> => {
      const getBudget = (
        serviceName:
          | "META_ADS"
          | "GOOGLE_ADS"
          | "WEBSITE_SALES"
          | "ORGANIC_SOCIAL"
      ) => {
        const service = client.clientServices?.find(
          (item) => item.service_name === serviceName
        );

        return service
          ? String(service.monthly_budget ?? "")
          : "";
      };

      return {
        name: client.name || "",
        email: client.email || "",
        login_id: client.login_id || "",

        password: "",

        monthly_service_fee: String(
          client.monthly_service_fee ?? ""
        ),

        website_url: client.website_url || "",
        instagram_url: client.instagram_url || "",
        facebook_url: client.facebook_url || "",
        linkedin_url: client.linkedin_url || "",
        youtube_url: client.youtube_url || "",

        profile_photo: null,
        agreement_contract: null,

        meta_ads_budget: getBudget("META_ADS"),
        google_ads_budget: getBudget("GOOGLE_ADS"),
        website_sales_budget: getBudget("WEBSITE_SALES"),
        organic_social_budget: getBudget("ORGANIC_SOCIAL"),

        services: (client.clientServices || []).map(
          (service) => ({
            service_name: service.service_name,
            monthly_budget: String(
              service.monthly_budget ?? 0
            ),
          })
        ),
      };
    },
    []
  );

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

  const handleFilterChange = useCallback((value: string) => {
    setFilter(value);
    setCurrentPage(1);
  }, []);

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
                  <Users size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Clients
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Manage your client accounts, services and profiles.
                  </p>
                </div>
              </div>

              {/* REFRESH BUTTON */}

              <button
                type="button"
                onClick={() => {
                  void handleRefresh();
                }}
                disabled={isRefreshing || !hasLoadedClients}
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
              CLIENT CONTENT
          ================================================= */}

          <main className="w-full px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            {!hasLoadedClients ? (
              <ClientSkeleton />
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full space-y-3"
              >

                {/* CLIENT SEARCH */}

                <motion.div variants={itemVariants}>
                  <ClientSearch
                    search={search}
                    filter={filter}
                    onAddClient={handleAddClient}
                    onClearClients={handleClearClients}
                    onSearch={handleSearch}
                    onFilterChange={handleFilterChange}
                    onRefresh={handleRefresh}
                    isRefreshing={isRefreshing}
                  />
                </motion.div>

                {/* CLIENT TABLE */}

                <motion.div
                  variants={itemVariants}
                  className="min-w-0"
                >
                  <ClientTable
                    clients={clients}
                    onView={handleViewClient}
                    onViewPortal={handleViewClientPortal}
                    onEdit={handleEditClient}
                    onDisable={handleToggleClientStatus}
                    onDelete={handleDeleteClient}
                  />
                </motion.div>

                {/* CLIENT PAGINATION */}

                <motion.div variants={itemVariants}>
                  <ClientPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </motion.div>

              </motion.div>
            )}
          </main>
        </div>

        {/* =================================================
            CLIENT FORM MODAL
        ================================================= */}

        <ClientModal
          isOpen={isClientFormOpen}
          onClose={handleCloseClientModal}
          title={isEditMode ? "Edit Client" : "Add New Client"}
          description={
            isEditMode
              ? "Update the client profile, services, budgets and agreement record."
              : "Create the client profile, services, budgets and agreement record."
          }
        >
          <ClientForm
            key={selectedClient?.uuid || "new-client"}
            mode={isEditMode ? "edit" : "add"}
            initialData={
              selectedClient
                ? getEditInitialData(selectedClient)
                : undefined
            }
            onClose={handleCloseClientModal}
            onSubmit={handleClientSubmit}
            isLoading={isLoading}
            error={error}
          />
        </ClientModal>

        {/* =================================================
            CLIENT DETAILS MODAL
        ================================================= */}

        <ClientModal
          isOpen={isClientDetailsOpen}
          onClose={handleCloseClientDetails}
          title="Client Details"
          description={
            viewClient
              ? `Complete profile details for ${viewClient.name}`
              : "Client details"
          }
        >
          {viewClient && (
            <ClientDetails client={viewClient} />
          )}
        </ClientModal>

        {/* =================================================
            CLIENT DELETE OTP MODAL
        ================================================= */}

        <ClientDeleteOtpModal
          isOpen={!!deleteOtpClient}
          client={deleteOtpClient}
          isLoading={isLoading}
          onClose={handleCloseDeleteOtp}
          onSendOtp={handleStartDeleteOtp}
          onResendOtp={handleResendDeleteOtp}
          onConfirmDelete={handleVerifyDeleteOtp}
        />

        {/* =================================================
            SOFT DELETED CLIENTS MODAL
        ================================================= */}

        <ClientModal
          isOpen={isTrashOpen}
          onClose={() => setIsTrashOpen(false)}
          title="Deleted Clients"
          description="Clients that have been moved to trash."
        >
          {isTrashLoading ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500">
                Loading deleted clients...
              </p>
            </div>
          ) : trashClients.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-600">
                Trash is empty
              </p>

              <p className="mt-1 text-xs text-slate-400">
                No soft-deleted clients found.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {trashClients.map((client) => (
                <div
                  key={client.uuid}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-semibold text-slate-600">
                      {client.name
                        ?.split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join("")
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {client.name}
                      </p>

                      <p className="truncate text-xs text-slate-400">
                        {client.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">

                    {/* RESTORE */}

                    <button
                      type="button"
                      onClick={() => handleRestoreClient(client)}
                      title="Restore client"
                      aria-label={`Restore ${client.name}`}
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
                      onClick={() => handleForceDeleteClient(client)}
                      title="Permanently delete"
                      aria-label={`Permanently delete ${client.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-100 bg-white text-red-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2
                        size={15}
                        strokeWidth={1.8}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TRASH PAGINATION */}

          <ClientPagination
            currentPage={trashCurrentPage}
            totalPages={trashTotalPages}
            onPageChange={setTrashCurrentPage}
          />
        </ClientModal>

      </div>
    </ProtectedRoute>
  );
}
