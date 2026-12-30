
"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { Poppins } from "next/font/google";
import useWelcome from "@/src/hooks/common/useWelcome";

import {
  WelcomeData,
} from "@/src/types/common/welcome.types";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

/* =========================================================
   PROPS
========================================================= */

interface WelcomePopupProps {
  data: WelcomeData;
  onClose: () => void;
  onViewPerformance?: () => void;
  autoCloseDuration?: number;
}

/* =========================================================
   PERFORMANCE CHANGE FORMATTER
========================================================= */

const formatChange = (
  change: number | null
): string => {
  if (change === null) {
    return "Not enough data";
  }

  const sign = change > 0 ? "+" : "";

  return `${sign}${change.toFixed(1)}%`;
};

/* =========================================================
   PERFORMANCE CHANGE COLOR
========================================================= */

const getChangeColor = (
  change: number | null
): string => {
  if (change === null) {
    return "text-gray-500";
  }

  if (change > 0) {
    return "text-emerald-600";
  }

  if (change < 0) {
    return "text-rose-600";
  }

  return "text-gray-500";
};

/* =========================================================
   PERFORMANCE CARD
========================================================= */

interface PerformanceCardProps {
  label: string;
  value: string;
  change: number | null;
  icon: React.ReactNode;
}

const PerformanceCard = ({
  label,
  value,
  change,
  icon,
}: PerformanceCardProps) => {
  return (
    <div className="rounded-2xl border border-[#E5E5FF] bg-white/90 p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">
          {label}
        </span>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F0FF] text-[#2E3192]">
          {icon}
        </div>
      </div>

      <p className="text-2xl font-bold text-gray-900">
        {value}
      </p>

      <div className="mt-2 flex items-center gap-1.5">
        <TrendingUp
          size={14}
          className={getChangeColor(change)}
        />

        <span
          className={`text-xs font-semibold ${getChangeColor(
            change
          )}`}
        >
          {formatChange(change)}
        </span>

        <span className="text-xs text-gray-400">
          vs previous month
        </span>
      </div>
    </div>
  );
};

/* =========================================================
   WELCOME POPUP
========================================================= */

const WelcomePopup = ({
  data,
  onClose,
  onViewPerformance,
  autoCloseDuration = 3500,
}: WelcomePopupProps) => {
  const {
    markWelcomeAsShown,
    isMarkingShown,
  } = useWelcome();

  const hasMarkedRef = useRef(false);

  /* =======================================================
     MARK WELCOME AND CLOSE
  ======================================================= */

const handleDismiss = useCallback(
  async (): Promise<boolean> => {
    if (data.show !== true || hasMarkedRef.current) {
      return false;
    }

    const welcomeData = data as Exclude<
      WelcomeData,
      { show: false }
    >;

    hasMarkedRef.current = true;

    const success = await markWelcomeAsShown(welcomeData.role, {
      welcomeType: welcomeData.welcomeType,
      periodKey: welcomeData.periodKey,
    });

    if (!success) {
      hasMarkedRef.current = false;
      return false;
    }

    onClose();
    return true;
  },
  [data, markWelcomeAsShown, onClose]
);

/* =======================================================
   AUTO CLOSE
======================================================= */

useEffect(() => {
  if (data.show !== true) {
    return;
  }

  hasMarkedRef.current = false;

  const timer = window.setTimeout(() => {
    void handleDismiss();
  }, autoCloseDuration);

  return () => {
    window.clearTimeout(timer);
  };
}, [
  data,
  autoCloseDuration,
  handleDismiss,
]);

  /* =======================================================
     ACTION BUTTON
  ======================================================= */

  const handleAction = async () => {
    if (!data.show || hasMarkedRef.current) {
      return;
    }

    const success = await handleDismiss();

    if (success && data.welcomeType === "MONTHLY") {
      onViewPerformance?.();
    }
  };

  /* =======================================================
     HIDDEN STATE
  ======================================================= */

  if (!data.show) {
    return null;
  }

  /* =======================================================
     PERFORMANCE DATA
  ======================================================= */

  const isMonthly = data.welcomeType === "MONTHLY";

  const performanceCards = [];

if (
  isMonthly &&
  "leads" in data.performance.current &&
  "leadsChange" in data.performance.comparison
) {
  performanceCards.push(
    {
      label: "Total Leads",
      value: data.performance.current.leads.toLocaleString(
        "en-IN"
      ),
      change: data.performance.comparison.leadsChange,
      icon: <Users size={18} />,
    },
    {
      label: "Conversion Rate",
      value: `${data.performance.current.conversionRate.toFixed(
        1
      )}%`,
      change:
        data.performance.comparison.conversionRateChange,
      icon: <TrendingUp size={18} />,
    }
  );
}

if (
  isMonthly &&
  "completedTasks" in data.performance.current &&
  "completedTasksChange" in data.performance.comparison
) {
  performanceCards.push({
    label: "Completed Tasks",
    value:
      data.performance.current.completedTasks.toLocaleString(
        "en-IN"
      ),
    change:
      data.performance.comparison.completedTasksChange,
    icon: <ClipboardCheck size={18} />,
  });
}

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <AnimatePresence>
      <motion.div
className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm ${poppins.className}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* POPUP CARD */}

        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-popup-title"
          className="relative my-auto w-full max-w-lg overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-2xl"
          initial={{
            opacity: 0,
            scale: 0.88,
            y: 25,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            scale: 0.92,
            y: 15,
          }}
          transition={{
            duration: 0.35,
            ease: "easeOut",
          }}
        >
          {/* BACKGROUND DECORATION */}

          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#DADAFF]/50 blur-3xl" />

            <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#E5E5FF]/60 blur-3xl" />

            <div className="absolute right-10 top-24 h-2 w-2 rounded-full bg-[#2E3192]" />

            <div className="absolute left-10 top-40 h-2 w-2 rounded-full bg-[#2E3192]" />

            <div className="absolute right-20 bottom-32 h-1.5 w-1.5 rounded-full bg-[#7779C9]" />

            <div className="absolute left-20 bottom-20 h-2 w-2 rounded-full bg-[#B5B5E8]" />
          </div>

          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={() => void handleDismiss()}
            disabled={isMarkingShown}
            aria-label="Close welcome popup"
            className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-gray-500 shadow-sm transition hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>

          {/* CONTENT */}

          <div className="relative z-10 px-6 pb-7 pt-10 sm:px-9 sm:pb-9 sm:pt-12">
            {/* ICON / ILLUSTRATION */}

            <motion.div
              className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#F0F0FF] via-[#E5E5FF] to-white shadow-inner"
              initial={{ scale: 0.7, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                delay: 0.15,
                duration: 0.4,
              }}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2E3192] text-white shadow-lg shadow-[#2E3192]/20">
                {isMonthly ? (
                  <TrendingUp size={32} />
                ) : (
                  <Sparkles size={32} />
                )}
              </div>
            </motion.div>

            {/* FIRST LOGIN BADGE */}

            {!isMonthly && (
              <div className="mb-4 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5FF] bg-[#F0F0FF] px-3 py-1 text-xs font-semibold tracking-wide text-[#2E3192]">
                  <Sparkles size={13} />
                  YOUR JOURNEY STARTS HERE
                </span>
              </div>
            )}

            {/* MONTHLY BADGE */}

            {isMonthly && (
              <div className="mb-4 flex justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5FF] bg-[#F0F0FF] px-3 py-1 text-xs font-semibold tracking-wide text-[#2E3192]">
                  <CheckCircle2 size={13} />
                  MONTHLY PERFORMANCE
                </span>
              </div>
            )}

            {/* TITLE */}

            <h2
              id="welcome-popup-title"
              className="text-center text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl"
            >
              {data.title}
            </h2>

            {/* MESSAGE */}

            <p className="mx-auto mt-3 max-w-sm text-center text-sm leading-6 text-gray-500 sm:text-base">
              {data.message}
            </p>

            {/* MONTHLY PERFORMANCE */}

            {isMonthly && (
              <div className="mt-7">
                <div className="mb-4 text-center">
                  <p className="text-sm font-semibold text-gray-800">
                    Your {data.performance.monthLabel} progress
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Compared with the previous month
                  </p>
                </div>

                <div
                  className={`grid gap-3 ${
                    performanceCards.length === 1
                      ? "grid-cols-1"
                      : "grid-cols-2"
                  }`}
                >
                  {performanceCards.map((item) => (
                    <PerformanceCard
                      key={item.label}
                      label={item.label}
                      value={item.value}
                      change={item.change}
                      icon={item.icon}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* FIRST LOGIN FOOTER */}

            {!isMonthly && (
              <div className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-[#2E3192]">
                <Sparkles size={16} />
                <span>We are excited to have you here!</span>
              </div>
            )}

            {/* ACTION BUTTON */}

            <button
              type="button"
              onClick={() => void handleAction()}
              disabled={isMarkingShown}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2E3192] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#2E3192]/20 transition duration-200 hover:-translate-y-0.5 hover:bg-[#242675] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isMarkingShown
                ? "Please wait..."
                : isMonthly
                  ? "View Performance"
                  : "Let's Get Started"}

              {!isMarkingShown && (
                <ArrowRight size={18} />
              )}
            </button>

            {/* FOOTER */}

            <p className="mt-4 text-center text-xs text-gray-400">
              {isMonthly
                ? "Keep growing. Every step counts!"
                : "Let's make something amazing together."}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default WelcomePopup;
