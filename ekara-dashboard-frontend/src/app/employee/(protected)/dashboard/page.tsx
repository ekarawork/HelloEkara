
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  LayoutDashboard,
  CalendarDays,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";
import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";

import EmployeeDashboardStats from "@/src/components/employee/dashboard/EmployeeDashboardStats";
import EmployeeDashboardRecentTasks from "@/src/components/employee/dashboard/EmployeeDashboardRecentTasks";
import EmployeeDashboardUpcomingTasks from "@/src/components/employee/dashboard/EmployeeDashboardUpcomingTasks";
import EmployeeDashboardOverdueTasks from "@/src/components/employee/dashboard/EmployeeDashboardOverdueTasks";
import EmployeeDashboardSkeleton from "@/src/components/employee/dashboard/EmployeeDashboardSkeleton";

import TodaySharedNotes from "@/src/components/employee/dashboard/TodaySharedNotes";

import useDashboard from "@/src/hooks/employee/useDashboard";
import useSharedNote from "@/src/hooks/common/useSharedNote";

import {
  EmployeeDashboardData,
} from "@/src/types/employee/dashboard.types";

import WelcomePopup from "@/src/components/common/WelcomePopup";
import useWelcome from "@/src/hooks/common/useWelcome";

import {
  WelcomeData,
} from "@/src/types/common/welcome.types";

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

export default function EmployeeDashboardPage() {

  /* =======================================================
     DASHBOARD HOOK
  ======================================================= */

  const {
    getDashboard,
    isLoading: isDashboardLoading,
  } = useDashboard();

  /* =======================================================
     SHARED NOTES HOOK
  ======================================================= */

  const {
    notes: sharedNotes,
    getAllSharedNotes,
    isLoading: isNotesLoading,
  } = useSharedNote();

  /* =======================================================
     WELCOME HOOK
  ======================================================= */

  const {
    getWelcomeData,
  } = useWelcome();

  /* =======================================================
     STATE
  ======================================================= */

  const [dashboardData, setDashboardData] =
    useState<EmployeeDashboardData | null>(null);

  const [welcomeData, setWelcomeData] =
    useState<WelcomeData | null>(null);

  /* =======================================================
     FETCH DASHBOARD
  ======================================================= */

  const fetchDashboard = useCallback(async () => {
    const data = await getDashboard({
      recent_limit: 5,
      upcoming_limit: 5,
      overdue_limit: 5,
    });

    if (data) {
      setDashboardData(data);
    }
  }, [getDashboard]);

  /* =======================================================
     INITIAL FETCH
  ======================================================= */

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  /* =======================================================
     FETCH SHARED NOTES
  ======================================================= */

  useEffect(() => {
    void getAllSharedNotes({});
  }, [getAllSharedNotes]);

  /* =======================================================
     FETCH WELCOME DATA
  ======================================================= */

  useEffect(() => {
    let isMounted = true;

    const fetchWelcome = async () => {
      const data = await getWelcomeData("EMPLOYEE");

      if (isMounted && data?.show) {
        setWelcomeData(data);
      }
    };

    void fetchWelcome();

    return () => {
      isMounted = false;
    };
  }, [getWelcomeData]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      fetchDashboard(),
      getAllSharedNotes({}),
    ]);
  }, [fetchDashboard, getAllSharedNotes]);

  /* =======================================================
     LOADING STATE
  ======================================================= */

  const showInitialSkeleton =
    isDashboardLoading && !dashboardData;

  const isRefreshing =
    isDashboardLoading || isNotesLoading;

  /* =======================================================
     TODAY DATE
  ======================================================= */

  const todayDate = dashboardData?.meta?.today
    ? new Date(dashboardData.meta.today).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      )
    : null;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div
        className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}
      >

        {/* =================================================
            NAVBAR
        ================================================= */}

        <EmployeeNavbar />

        {/* =================================================
            WELCOME POPUP
        ================================================= */}

        {welcomeData?.show && (
          <WelcomePopup
            data={welcomeData}
            onClose={() => setWelcomeData(null)}
          />
        )}

        {/* =================================================
            MAIN PAGE
        ================================================= */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              HEADER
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
                  <LayoutDashboard
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">

                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Employee Dashboard
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Track your assigned tasks, deadlines and progress.
                  </p>

                </div>

              </div>

              {/* DATE + REFRESH */}

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">

                {todayDate && (
                  <div className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 shadow-sm sm:text-sm">

                    <CalendarDays
                      size={15}
                      className="text-[#2E3192]"
                      strokeWidth={1.8}
                    />

                    <span>{todayDate}</span>

                  </div>
                )}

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
                    className={
                      isRefreshing ? "animate-spin" : ""
                    }
                  />

                  <span>
                    {isRefreshing ? "Refreshing..." : "Refresh"}
                  </span>

                </button>

              </div>

            </div>
          </motion.header>

          {/* =================================================
              DASHBOARD CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7">

            {showInitialSkeleton ? (

              <EmployeeDashboardSkeleton />

            ) : (

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full space-y-5 lg:space-y-6"
              >

                {/* ===========================================
                    TODAY'S SHARED NOTES
                =========================================== */}

                <motion.div
                  variants={itemVariants}
                  className="w-full min-w-0"
                >
                  <TodaySharedNotes
                    notes={sharedNotes}
                    isLoading={isNotesLoading}
                  />
                </motion.div>

                {/* ===========================================
                    STATS
                =========================================== */}

                <motion.div variants={itemVariants}>

                  <EmployeeDashboardStats
                    summary={dashboardData?.summary || null}
                    isLoading={isDashboardLoading}
                  />

                </motion.div>

                {/* ===========================================
                    RECENT + UPCOMING TASKS
                =========================================== */}

                <motion.section
                  variants={itemVariants}
                  className="grid w-full grid-cols-1 items-stretch gap-5 xl:grid-cols-2 xl:gap-6"
                >

                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{
                      duration: 0.25,
                      ease: "easeOut",
                    }}
                    className="min-w-0"
                  >
                    <EmployeeDashboardRecentTasks
                      tasks={dashboardData?.recentTasks || []}
                      isLoading={isDashboardLoading}
                    />
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{
                      duration: 0.25,
                      ease: "easeOut",
                    }}
                    className="min-w-0"
                  >
                    <EmployeeDashboardUpcomingTasks
                      tasks={dashboardData?.upcomingDeadlines || []}
                      isLoading={isDashboardLoading}
                    />
                  </motion.div>

                </motion.section>

                {/* ===========================================
                    OVERDUE TASKS
                =========================================== */}

                <motion.div variants={itemVariants}>

                  <EmployeeDashboardOverdueTasks
                    tasks={dashboardData?.overdueTasks || []}
                    isLoading={isDashboardLoading}
                  />

                </motion.div>

              </motion.div>

            )}

          </main>

        </div>

      </div>
    </ProtectedRoute>
  );
}
