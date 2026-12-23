"use client";

import {
  Megaphone,
  Search,
  Wallet,
  TrendingUp,
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  ClientDashboardProgress,
  ClientDashboardServiceProgress,
} from "@/src/types/client/dashboard.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   SERVICE ITEM
========================================================= */

interface ServiceItem {
  title: string;
  description: string;
  progress: ClientDashboardServiceProgress;
  icon: React.ElementType;
  accent: string;
  iconBackground: string;
  iconColor: string;
  progressGradient: string;
  glow: string;
}

/* =========================================================
   PROPS
========================================================= */

interface ClientProgressCardProps {
  progress: ClientDashboardProgress | null;
}

/* =========================================================
   FORMAT CURRENCY
========================================================= */

const formatCurrency = (value: number): string => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientProgressCard({
  progress,
}: ClientProgressCardProps) {
  /* =======================================================
     SERVICE DATA
  ======================================================= */

  const serviceItems: ServiceItem[] = [
    {
      title: "Meta Ads",
      description: "Meta advertising budget usage",
      progress: progress?.metaAds || {
        spent: 0,
        budget: 0,
        percentage: 0,
      },
      icon: Megaphone,
      accent: "bg-[#2E3192]",
      iconBackground: "bg-indigo-50",
      iconColor: "text-[#2E3192]",
      progressGradient: "from-[#30369A] to-indigo-500",
      glow: "bg-indigo-100/60",
    },
    {
      title: "Google Ads",
      description: "Google advertising budget usage",
      progress: progress?.googleAds || {
        spent: 0,
        budget: 0,
        percentage: 0,
      },
      icon: Search,
      accent: "bg-violet-500",
      iconBackground: "bg-violet-50",
      iconColor: "text-violet-600",
      progressGradient: "from-violet-600 to-purple-400",
      glow: "bg-violet-100/60",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className={`${poppins.className} grid grid-cols-1 gap-4 md:grid-cols-2`}>
      {serviceItems.map((service) => {
        const Icon = service.icon;

        const spent = Number(service.progress.spent || 0);
        const budget = Number(service.progress.budget || 0);

        const percentage = Math.min(
          Math.max(Number(service.progress.percentage || 0), 0),
          100
        );

        return (
          <div
            key={service.title}
            className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_12px_32px_rgba(46,49,146,0.09)] sm:p-6"
          >
            {/* Top Accent */}
            <div
              className={`absolute inset-x-0 top-0 h-1 ${service.accent}`}
            />

            {/* Background Decoration */}
            <div
              className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full ${service.glow} opacity-60 blur-3xl transition-all duration-500 group-hover:opacity-100`}
            />

            <div className="relative">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${service.iconBackground} ${service.iconColor} ring-1 ring-inset ring-black/[0.03] transition-transform duration-300 group-hover:scale-105`}
                  >
                    <Icon size={22} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                      {service.title}
                    </h3>

                    <p className="mt-1 truncate text-[11px] font-medium text-slate-400 sm:text-xs">
                      {service.description}
                    </p>
                  </div>
                </div>

                {/* Usage Percentage */}
                <div className="shrink-0 text-right">
                  <p className="text-xl font-extrabold leading-none tracking-tight text-[#2E3192] sm:text-2xl">
                    {percentage.toFixed(0)}%
                  </p>

                  <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Used
                  </p>
                </div>
              </div>

              {/* Progress Section */}
              <div className="mt-7">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500">
                    Budget utilization
                  </span>

                  <span className="text-[11px] font-bold text-slate-600">
                    {percentage.toFixed(0)}%
                  </span>
                </div>

                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/50">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${service.progressGradient} transition-all duration-700 ease-out`}
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>
              </div>

              {/* Amount Summary */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                {/* Spent */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors duration-300 group-hover:bg-indigo-50/40 sm:p-4">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp
                      size={13}
                      className="text-emerald-600"
                    />

                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Spent
                    </p>
                  </div>

                  <p className="mt-2 break-all text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                    {formatCurrency(spent)}
                  </p>
                </div>

                {/* Budget */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors duration-300 group-hover:bg-indigo-50/40 sm:p-4">
                  <div className="flex items-center gap-1.5">
                    <Wallet
                      size={13}
                      className="text-[#2E3192]"
                    />

                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Total Budget
                    </p>
                  </div>

                  <p className="mt-2 break-all text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                    {formatCurrency(budget)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}