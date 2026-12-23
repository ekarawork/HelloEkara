"use client";

import { Poppins } from "next/font/google";

import {
  WalletCards,
  Target,
  Eye,
  Percent,
} from "lucide-react";

import {
  ClientDashboardStats,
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
   STAT ITEM
========================================================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  accent: string;
}

/* =========================================================
   PROPS
========================================================= */

interface DashboardStatCardProps {
  stats: ClientDashboardStats | null;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DashboardStatCard({
  stats,
}: DashboardStatCardProps) {

  /* =======================================================
     FORMAT CURRENCY
  ======================================================= */

  const formatCurrency = (value: number): string => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

  /* =======================================================
     FORMAT PERCENTAGE
  ======================================================= */

  const formatPercentage = (value: number): string => {
    return `${Number(value || 0).toFixed(2)}%`;
  };

  /* =======================================================
     STATS
  ======================================================= */

  const statItems: StatItem[] = [
    {
      title: "Ad Spend",
      value: formatCurrency(stats?.adSpend || 0),
      description: "Total advertising spend",
      icon: WalletCards,
      iconBg: "bg-indigo-50",
      iconColor: "text-[#2E3192]",
      accent: "bg-[#2E3192]",
    },
    {
      title: "Leads",
      value: Number(stats?.leads || 0).toLocaleString("en-IN"),
      description: "Total leads generated",
      icon: Target,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },
    {
      title: "Impressions / Views",
      value: Number(stats?.impressions || 0).toLocaleString("en-IN"),
      description: "Total impressions and views",
      icon: Eye,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
      accent: "bg-violet-500",
    },
    {
      title: "Conversion Rate",
      value: formatPercentage(stats?.conversionRate || 0),
      description: "Leads converted from clicks",
      icon: Percent,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-700",
      accent: "bg-orange-500",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full`}>

      {/* STATS GRID */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]"
            >

              {/* TOP ACCENT */}

              <div
                className={`absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${stat.accent}`}
              />

              {/* BACKGROUND DECORATION */}

              <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-slate-100/70 blur-2xl transition-all duration-300 group-hover:bg-indigo-100/60" />

              <div className="relative flex items-start justify-between gap-3">

                {/* STAT INFORMATION */}

                <div className="min-w-0">

                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:text-xs">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-[11px] font-medium leading-5 text-slate-500 sm:text-xs">
                    {stat.description}
                  </p>

                </div>

                {/* STAT ICON */}

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.9}
                  />
                </div>

              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full w-1/3 rounded-full opacity-70 transition-all duration-500 group-hover:w-2/3 ${stat.accent}`}
                />
              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}