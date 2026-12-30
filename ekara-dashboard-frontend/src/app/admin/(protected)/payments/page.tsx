
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  CreditCard,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import PaymentForm, {
  PaymentClientOption,
} from "@/src/components/admin/payment/PaymentForm";

import PaymentModal from "@/src/components/admin/payment/PaymentModal";
import PaymentDetails from "@/src/components/admin/payment/PaymentDetails";
import PaymentPagination from "@/src/components/admin/payment/PaymentPagination";
import PaymentSearch from "@/src/components/admin/payment/PaymentSearch";
import PaymentSkeleton from "@/src/components/admin/payment/PaymentSkeleton";
import PaymentStats from "@/src/components/admin/payment/PaymentDashboardStats";
import PaymentTable from "@/src/components/admin/payment/PaymentTable";

import usePayment from "@/src/hooks/admin/usePayment";
import useClient from "@/src/hooks/admin/useClient";

import type {
  Payment,
  PaymentStatus,
  CreatePaymentPayload,
  UpdatePaymentPayload,
} from "@/src/types/admin/payment.types";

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
      duration: 0.55,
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
   PAGE
========================================================= */

export default function AdminPaymentPage() {
  /* =======================================================
     STATE
  ======================================================= */

  const [payments, setPayments] = useState<Payment[]>([]);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState<PaymentStatus | "">("");

  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize] = useState(10);

  const [totalPages, setTotalPages] = useState(1);

  const [totalCount, setTotalCount] = useState(0);

  const [clients, setClients] = useState<PaymentClientOption[]>([]);

  const [hasLoadedPayments, setHasLoadedPayments] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =======================================================
     SELECTED PAYMENT
  ======================================================= */

  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  /* =======================================================
     DETAILS MODAL
  ======================================================= */

  const [
    isPaymentDetailsOpen,
    setIsPaymentDetailsOpen,
  ] = useState(false);

  /* =======================================================
     PAYMENT FORM
  ======================================================= */

  const [
    isPaymentFormOpen,
    setIsPaymentFormOpen,
  ] = useState(false);

  const [paymentFormMode, setPaymentFormMode] =
    useState<"add" | "edit">("add");

  /* =======================================================
     HOOKS
  ======================================================= */

  const {
    createPayment,
    updatePayment,
    getPayments,
    getPayment,
    updatePaymentStatus,
    updatePaymentReminders,
    deletePayment,
    isLoading,
    clearError,
  } = usePayment();

  const { getClients } = useClient();

  /* =======================================================
     LOAD CLIENTS
  ======================================================= */

  useEffect(() => {
    let isMounted = true;

    const loadClientsForPayments = async () => {
      const data = await getClients({
        page: 1,
        limit: 100,
      });

      if (!data || !isMounted) {
        return;
      }

      const clientOptions: PaymentClientOption[] =
        data.rows.map((client) => ({
          id: client.id,
          uuid: client.uuid,
          name: client.name,
        }));

      setClients(clientOptions);
    };

    void loadClientsForPayments();

    return () => {
      isMounted = false;
    };
  }, [getClients]);

  /* =======================================================
     LOAD PAYMENTS
  ======================================================= */

  const loadPayments = useCallback(async () => {
    try {
      const data = await getPayments({
        page: currentPage,
        limit: pageSize,
        search: search.trim() || undefined,
        status: status || undefined,
      });

      if (data) {
        setPayments(data.rows);
        setTotalPages(data.totalPages);
        setTotalCount(data.count);
        setError(null);
      } else {
        setError("Unable to load payment data. Please try again.");
      }
    } catch {
      setError("Something went wrong while loading payments.");
    } finally {
      setHasLoadedPayments(true);
    }
  }, [
    currentPage,
    pageSize,
    search,
    status,
    getPayments,
  ]);

  /* =======================================================
     INITIAL / FILTER LOAD
  ======================================================= */

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  /* =======================================================
     SEARCH
  ======================================================= */

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setCurrentPage(1);
  }, []);

  /* =======================================================
     STATUS FILTER
  ======================================================= */

  const handleStatusChange = useCallback(
    (value: PaymentStatus | "") => {
      setStatus(value);
      setCurrentPage(1);
    },
    []
  );

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    setError(null);
    clearError();

    await loadPayments();
  }, [clearError, loadPayments]);

  /* =======================================================
     ADD PAYMENT
  ======================================================= */

  const handleAddPayment = useCallback(() => {
    clearError();

    setSelectedPayment(null);
    setPaymentFormMode("add");
    setIsPaymentFormOpen(true);
  }, [clearError]);

  /* =======================================================
     VIEW PAYMENT
  ======================================================= */

  const handleViewPayment = useCallback(
    async (payment: Payment) => {
      clearError();

      if (!payment.uuid) {
        return;
      }

      const latestPayment = await getPayment(payment.uuid);

      if (!latestPayment) {
        return;
      }

      setSelectedPayment(latestPayment);
      setIsPaymentDetailsOpen(true);
    },
    [clearError, getPayment]
  );

  /* =======================================================
     EDIT PAYMENT
  ======================================================= */

  const handleEditPayment = useCallback(
    async (payment: Payment) => {
      clearError();

      if (!payment.uuid) {
        return;
      }

      const latestPayment = await getPayment(payment.uuid);

      if (!latestPayment) {
        return;
      }

      setSelectedPayment(latestPayment);
      setPaymentFormMode("edit");
      setIsPaymentFormOpen(true);
    },
    [clearError, getPayment]
  );

  /* =======================================================
     CLOSE PAYMENT FORM
  ======================================================= */

  const handleClosePaymentForm = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsPaymentFormOpen(false);
    setSelectedPayment(null);
  }, [isLoading]);

  /* =======================================================
     CREATE PAYMENT
  ======================================================= */

  const handleCreatePayment = useCallback(
    async (data: CreatePaymentPayload) => {
      const created = await createPayment(data);

      if (!created) {
        return;
      }

      setIsPaymentFormOpen(false);
      setSelectedPayment(null);

      await loadPayments();
    },
    [createPayment, loadPayments]
  );

  /* =======================================================
     UPDATE PAYMENT
  ======================================================= */

  const handleUpdatePayment = useCallback(
    async (data: UpdatePaymentPayload) => {
      if (!selectedPayment?.uuid) {
        return;
      }

      const updated = await updatePayment(
        selectedPayment.uuid,
        data
      );

      if (!updated) {
        return;
      }

      setIsPaymentFormOpen(false);
      setSelectedPayment(null);

      await loadPayments();
    },
    [
      selectedPayment,
      updatePayment,
      loadPayments,
    ]
  );

  /* =======================================================
     CLOSE DETAILS
  ======================================================= */

  const handleClosePaymentDetails = useCallback(() => {
    setIsPaymentDetailsOpen(false);
    setSelectedPayment(null);
  }, []);

  /* =======================================================
     UPDATE PAYMENT STATUS
  ======================================================= */

  const handlePaymentStatusChange = useCallback(
    async (
      payment: Payment,
      newStatus: PaymentStatus
    ) => {
      if (!payment.uuid) {
        return;
      }

      const updated = await updatePaymentStatus(
        payment.uuid,
        {
          status: newStatus,
        }
      );

      if (!updated) {
        return;
      }

      await loadPayments();

      if (selectedPayment?.uuid === payment.uuid) {
        const latestPayment = await getPayment(payment.uuid);

        if (latestPayment) {
          setSelectedPayment(latestPayment);
        }
      }
    },
    [
      updatePaymentStatus,
      loadPayments,
      selectedPayment,
      getPayment,
    ]
  );

  /* =======================================================
     TOGGLE PAYMENT REMINDERS
  ======================================================= */

  const handlePaymentReminderToggle = useCallback(
    async (payment: Payment) => {
      if (!payment.uuid) {
        return;
      }

      const updated = await updatePaymentReminders(
        payment.uuid,
        {
          enabled: !payment.enable_reminders,
        }
      );

      if (!updated) {
        return;
      }

      await loadPayments();

      if (selectedPayment?.uuid === payment.uuid) {
        const latestPayment = await getPayment(payment.uuid);

        if (latestPayment) {
          setSelectedPayment(latestPayment);
        }
      }
    },
    [
      updatePaymentReminders,
      loadPayments,
      selectedPayment,
      getPayment,
    ]
  );

  /* =======================================================
     DELETE PAYMENT
  ======================================================= */

  const handleDeletePayment = useCallback(
    async (payment: Payment) => {
      if (!payment.uuid) {
        return;
      }

      const deleted = await deletePayment(payment.uuid);

      if (!deleted) {
        return;
      }

      if (payments.length === 1 && currentPage > 1) {
        setCurrentPage((previous) => previous - 1);
        return;
      }

      await loadPayments();
    },
    [
      deletePayment,
      payments.length,
      currentPage,
      loadPayments,
    ]
  );

  /* =======================================================
     INITIAL LOADING
  ======================================================= */

  const showInitialSkeleton =
    isLoading && !hasLoadedPayments;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute
      allowedRoles={["SUPER_ADMIN", "ADMIN"]}
    >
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
            className="
              relative
              w-full
              overflow-hidden
              border-b
              border-slate-200/70
              bg-white
              px-3
              py-4
              sm:px-4
              lg:px-5
              lg:py-5
            "
          >
            {/* Decorative Background */}

            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-50/70 blur-2xl" />

            <div className="pointer-events-none absolute -bottom-16 right-36 h-32 w-32 rounded-full bg-blue-50/70 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <CreditCard
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">

                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Payments
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Manage client payments, track payment status and monitor reminders.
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
                className="
                  inline-flex
                  h-10
                  w-fit
                  shrink-0
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-indigo-100
                  bg-white
                  px-4
                  text-xs
                  font-semibold
                  text-[#2E3192]
                  shadow-sm
                  transition-all
                  duration-200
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
                      Failed to load payments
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
                  disabled={isLoading}
                  className="
                    inline-flex
                    h-9
                    w-fit
                    shrink-0
                    items-center
                    justify-center
                    gap-2
                    rounded-lg
                    border
                    border-red-200
                    bg-white
                    px-3
                    text-xs
                    font-semibold
                    text-red-700
                    transition-all
                    duration-200
                    hover:bg-red-100
                    active:scale-95
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  <RefreshCw
                    size={14}
                    strokeWidth={1.8}
                    className={isLoading ? "animate-spin" : ""}
                  />

                  Try Again
                </button>

              </div>
            </motion.section>
          )}

          {/* =================================================
              PAYMENT CONTENT
          ================================================= */}

          <main className="w-full px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            {showInitialSkeleton ? (
              <div className="space-y-2 lg:space-y-3">
                <PaymentSkeleton />
              </div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full space-y-3 lg:space-y-4"
              >

                {/* =================================================
                    SEARCH / FILTER / HEADER
                ================================================= */}

                <motion.div variants={itemVariants}>
                  <PaymentSearch
                    search={search}
                    status={status}
                    onSearch={handleSearch}
                    onStatusChange={handleStatusChange}
                    onAddPayment={handleAddPayment}
                    onRefresh={handleRefresh}
                  />
                </motion.div>

                {/* =================================================
                    PAYMENT STATS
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
                  <PaymentStats
                    payments={payments}
                  />
                </motion.div>

                {/* =================================================
                    PAYMENT TABLE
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
                  <PaymentTable
                    payments={payments}
                    onView={handleViewPayment}
                    onEdit={handleEditPayment}
                    onDelete={handleDeletePayment}
                    onStatusChange={handlePaymentStatusChange}
                    onReminderToggle={handlePaymentReminderToggle}
                  />
                </motion.div>

                {/* =================================================
                    PAGINATION
                ================================================= */}

                <motion.div variants={itemVariants}>
                  <PaymentPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </motion.div>

                {/* =================================================
                    TOTAL RECORDS
                ================================================= */}

                {totalCount > 0 && (
                  <motion.div
                    variants={itemVariants}
                    className="mt-2 text-center text-[10px] font-medium text-slate-400"
                  >
                    {totalCount} payment
                    {totalCount === 1 ? "" : "s"} found
                  </motion.div>
                )}

              </motion.div>
            )}

          </main>
        </div>

        {/* =====================================================
            PAYMENT FORM
        ===================================================== */}

        {isPaymentFormOpen && (
          paymentFormMode === "edit" ? (
            <PaymentForm
              mode="edit"
              clients={clients}
              initialData={
                selectedPayment
                  ? {
                      client_id: String(
                        selectedPayment.client_id
                      ),

                      payment_month:
                        selectedPayment.payment_month,

                      amount: String(
                        selectedPayment.amount ?? 0
                      ),

                      due_date:
                        selectedPayment.due_date,

                      status:
                        selectedPayment.status,

                      enable_reminders:
                        Boolean(
                          selectedPayment.enable_reminders
                        ),

                      reminders:
                        selectedPayment.reminders?.map(
                          (reminder) => ({
                            reminder_type:
                              reminder.reminder_type,

                            enabled:
                              Boolean(reminder.enabled),

                            days_offset:
                              reminder.days_offset !== null &&
                              reminder.days_offset !== undefined
                                ? String(reminder.days_offset)
                                : reminder.reminder_type === "due_day"
                                  ? "0"
                                  : "3",

                            message:
                              reminder.message ?? "",
                          })
                        ) ?? [],
                    }
                  : undefined
              }
              onClose={handleClosePaymentForm}
              onSubmit={handleUpdatePayment}
              isLoading={isLoading}
              error={null}
            />
          ) : (
            <PaymentForm
              mode="add"
              clients={clients}
              initialData={undefined}
              onClose={handleClosePaymentForm}
              onSubmit={handleCreatePayment}
              isLoading={isLoading}
              error={null}
            />
          )
        )}

        {/* =====================================================
            PAYMENT DETAILS MODAL
        ===================================================== */}

        <PaymentModal
          isOpen={isPaymentDetailsOpen}
          onClose={handleClosePaymentDetails}
          title="Payment Details"
          description={
            selectedPayment?.client?.name
              ? `Payment details for ${selectedPayment.client.name}`
              : "Complete payment details"
          }
        >
          {selectedPayment && (
            <PaymentDetails
              payment={selectedPayment}
            />
          )}
        </PaymentModal>

      </div>
    </ProtectedRoute>
  );
}
