"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  WalletCards,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ClientNavbar from "@/src/components/client/ClientNavbar";
import ClientPortalGuard from "@/src/components/admin/auth/ClientPortalGuard";

import PaymentStats from "@/src/components/client/payments/PaymentStats";
import PaymentHistory from "@/src/components/client/payments/PaymentHistory";
import PaymentReminder from "@/src/components/client/payments/PaymentReminder";

import usePayments from "@/src/hooks/client/usePayments";

import {
  ClientPaymentDashboardData,
} from "@/src/types/client/payments.types";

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
   COMPONENT
========================================================= */

export default function PaymentsPage() {

  /* =======================================================
     DASHBOARD HOOK
  ======================================================= */

  const {
    getPaymentDashboard,
    isLoading,
    error,
    clearError,
  } = usePayments();

  /* =======================================================
     STATE
  ======================================================= */

  const [
    dashboardData,
    setDashboardData,
  ] = useState<ClientPaymentDashboardData | null>(null);

  /* =======================================================
     LOAD DASHBOARD
  ======================================================= */

  const loadDashboard = useCallback(
    async () => {
      const data = await getPaymentDashboard();

      if (data) {
        setDashboardData(data);
      }
    },
    [getPaymentDashboard]
  );

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    clearError();

    await loadDashboard();
  }, [clearError, loadDashboard]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ClientPortalGuard>
      <div
        className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}
      >
        {/* =================================================
            NAVBAR
        ================================================= */}

        <ClientNavbar />

        {/* =================================================
            MAIN PAGE - SIDEBAR OFFSET
        ================================================= */}

        <div className="w-full min-w-0 lg:pl-[72px]">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-4 py-5 sm:px-5 lg:px-6 lg:py-6"
          >
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <WalletCards
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">

                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Payments Dashboard
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Track your payments, payment history, and reminders.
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
              ERROR
          ================================================= */}

          {error && (
            <motion.section
              initial={{
                opacity: 0,
                y: -10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              className="w-full px-4 pt-5 sm:px-5 lg:px-6"
            >
              <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

                <div className="flex min-w-0 items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">
                    <RefreshCw size={17} />
                  </div>

                  <div className="min-w-0">

                    <p className="text-xs font-bold text-red-700 sm:text-sm">
                      Failed to load Payment dashboard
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
                  className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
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
              DASHBOARD CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-5 lg:space-y-6"
            >

              {/* =================================================
                  PAYMENT STATS
              ================================================= */}

              <motion.div variants={itemVariants}>
                <PaymentStats
                  summary={dashboardData?.summary || null}
                  isLoading={isLoading}
                />
              </motion.div>

              {/* =================================================
                  PAYMENT REMINDERS + PAYMENT HISTORY
              ================================================= */}

              <motion.section
                variants={itemVariants}
                className="flex w-full flex-col gap-5 lg:gap-6"
              >
                {/* PAYMENT REMINDERS - FIRST */}

                <motion.div
                  whileHover={{
                    y: -2,
                  }}
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="min-w-0"
                >
                  <PaymentReminder
                    payments={dashboardData?.payments || []}
                    isLoading={isLoading}
                  />
                </motion.div>

                {/* PAYMENT HISTORY - SECOND */}

                <motion.div
                  whileHover={{
                    y: -2,
                  }}
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="min-w-0"
                >
                  <PaymentHistory
                    payments={dashboardData?.payments || []}
                    isLoading={isLoading}
                  />
                </motion.div>
              </motion.section>

            </motion.div>

          </main>

        </div>
      </div>
    </ClientPortalGuard>
  );
}