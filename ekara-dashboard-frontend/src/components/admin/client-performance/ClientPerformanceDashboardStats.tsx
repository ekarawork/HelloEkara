
"use client";

import { Poppins } from "next/font/google";

import {
  MousePointerClick,
  UserRoundPlus,
  WalletCards,
  Eye,
} from "lucide-react";

import type {
  ClientPerformanceDashboardStats as ClientPerformanceDashboardStatsType,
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

interface ClientPerformanceDashboardStatsProps {
  stats: ClientPerformanceDashboardStatsType;
}

/* =========================================================
   FORMATTERS
========================================================= */

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("en-IN").format(value);
};

const formatSpend = (value: number): string => {
  return `₹${formatNumber(value)}`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientPerformanceDashboardStats({
  stats,
}: ClientPerformanceDashboardStatsProps) {

  /* =======================================================
     STATS
  ======================================================= */

  const statItems: StatItem[] = [
    {
      title: "Leads",
      value: formatNumber(stats.leads),
      description: "Total leads generated",
      icon: UserRoundPlus,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      accent: "bg-blue-600",
    },

    {
      title: "Spend",
      value: formatSpend(stats.spend),
      description: "Total advertising spend",
      icon: WalletCards,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "bg-amber-500",
    },

    {
      title: "Impressions",
      value: formatNumber(stats.impressions),
      description: "Total ad impressions",
      icon: Eye,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
      accent: "bg-violet-500",
    },

    {
      title: "Clicks",
      value: formatNumber(stats.clicks),
      description: "Total ad clicks",
      icon: MousePointerClick,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`
        ${poppins.className}
        w-full min-w-0 px-0 pt-2
      `}
    >
      {/* STATS GRID */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="
                group relative overflow-hidden
                rounded-2xl border border-slate-200
                bg-white p-4 sm:p-5
                shadow-[0_4px_20px_rgba(15,23,42,0.035)]
                transition-all duration-300
                hover:-translate-y-1
                hover:border-indigo-200
                hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]
              "
            >
              {/* TOP ACCENT */}

              <div
                className={`
                  absolute left-0 top-0
                  h-[3px] w-full origin-left
                  scale-x-0
                  transition-transform duration-300
                  group-hover:scale-x-100
                  ${stat.accent}
                `}
              />

              {/* BACKGROUND DECORATION */}

              <div
                className="
                  pointer-events-none
                  absolute -right-10 -top-10
                  h-28 w-28 rounded-full
                  bg-slate-100/70 blur-2xl
                  transition-all duration-300
                  group-hover:bg-indigo-100/60
                "
              />

              <div className="relative flex items-start justify-between gap-3">

                {/* STAT INFORMATION */}

                <div className="min-w-0">

                  <p className="
                    text-[11px] font-semibold
                    uppercase tracking-[0.08em]
                    text-slate-400 sm:text-xs
                  ">
                    {stat.title}
                  </p>

                  <h3 className="
                    mt-3 break-words text-2xl font-bold
                    tracking-tight text-slate-900
                    sm:text-[30px]
                  ">
                    {stat.value}
                  </h3>

                  <p className="
                    mt-2 text-[11px] font-medium
                    leading-5 text-slate-500
                    sm:text-xs
                  ">
                    {stat.description}
                  </p>

                </div>

                {/* STAT ICON */}

                <div
                  className={`
                    flex h-11 w-11 shrink-0
                    items-center justify-center
                    rounded-xl
                    ${stat.iconBg}
                    ${stat.iconColor}
                    transition-all duration-300
                    group-hover:scale-110
                    group-hover:rotate-3
                  `}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.9}
                  />
                </div>

              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div className="
                mt-5 h-1 w-full
                overflow-hidden rounded-full
                bg-slate-100
              ">
                <div
                  className={`
                    h-full w-1/3
                    rounded-full opacity-70
                    transition-all duration-500
                    group-hover:w-2/3
                    ${stat.accent}
                  `}
                />
              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}
