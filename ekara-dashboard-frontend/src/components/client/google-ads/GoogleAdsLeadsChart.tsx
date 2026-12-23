"use client";

import { useEffect, useState } from "react";
import { Poppins } from "next/font/google";

import {
  TrendingUp,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  ClientGoogleAdsDailyLead,
} from "@/src/types/client/googleadsPerformance.types";

import GoogleAdsLeadsChartSkeleton from "./GoogleAdsLeadsChartSkeleton";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   CHART DATA TYPE
========================================================= */

interface LeadsChartItem {
  day: string;
  leads: number;
}

/* =========================================================
   CUSTOM TOOLTIP
========================================================= */

const LeadsTooltip = ({
  active,
  payload,
  label,
}: any) => {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div
      className={`${poppins.className} min-w-[140px] rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-[0_8px_30px_rgba(15,23,42,0.12)]`}
    >
      <p className="mb-2 text-[11px] font-semibold text-slate-400">
        {label}
      </p>

      {payload.map((item: any) => (
        <div
          key={item.dataKey}
          className="flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#2E3192]" />

            <span className="text-xs font-medium text-slate-500">
              {item.name}
            </span>
          </div>

          <span className="text-sm font-bold text-slate-900">
            {Number(item.value || 0).toLocaleString("en-IN")}
          </span>
        </div>
      ))}
    </div>
  );
};

/* =========================================================
   DATE FORMATTER
========================================================= */

const formatChartDate = (
  dateString: string
): string => {
  if (!dateString) {
    return "";
  }

  const date = new Date(
    `${dateString}T00:00:00`
  );

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

/* =========================================================
   PROPS
========================================================= */

interface GoogleAdsLeadsChartProps {
  dailyLeads: ClientGoogleAdsDailyLead[];
  isLoading: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function GoogleAdsLeadsChart({
  dailyLeads,
  isLoading,
}: GoogleAdsLeadsChartProps) {
  /* =======================================================
     CHART DATA
  ======================================================= */

  const [leadsData, setLeadsData] =
    useState<LeadsChartItem[]>([]);

  const [totalLeads, setTotalLeads] =
    useState<number>(0);

  /* =======================================================
     FORMAT DATA
  ======================================================= */

  useEffect(() => {
    if (!dailyLeads?.length) {
      setLeadsData([]);
      setTotalLeads(0);

      return;
    }

    const formattedLeads: LeadsChartItem[] =
      dailyLeads.map(
        (item: ClientGoogleAdsDailyLead) => ({
          day: formatChartDate(item.date),

          leads: Number(
            item.leads || 0
          ),
        })
      );

    setLeadsData(formattedLeads);

    /* =====================================================
       TOTAL LEADS
    ===================================================== */

    const total = formattedLeads.reduce(
      (sum, item) =>
        sum + Number(item.leads || 0),
      0
    );

    setTotalLeads(total);
  }, [dailyLeads]);

  /* =======================================================
     LOADING STATE
  ======================================================= */

  if (isLoading) {
    return <GoogleAdsLeadsChartSkeleton />;
  }

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (!leadsData.length) {
    return (
      <section className={`${poppins.className} w-full`}>
        <div className="relative flex min-h-[380px] w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-8 shadow-[0_4px_20px_rgba(15,23,42,0.035)]">

          {/* TOP ACCENT */}

          <div className="absolute left-0 top-0 h-[3px] w-full bg-[#2E3192]" />

          {/* BACKGROUND DECORATION */}

          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-50/70 blur-3xl" />

          {/* EMPTY CONTENT */}

          <div className="relative text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
              <TrendingUp
                size={25}
                strokeWidth={1.8}
              />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">
              Daily Leads
            </h3>

            <p className="mt-2 text-xs leading-5 text-slate-400 sm:text-sm">
              No Google Ads leads data available.
            </p>

          </div>
        </div>
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full`}>

      <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white px-4 pb-4 pt-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_10px_30px_rgba(46,49,146,0.06)] sm:px-6 sm:pb-6 sm:pt-6">

        {/* TOP ACCENT */}

        <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-[#2E3192] via-indigo-500 to-violet-400" />

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-50/60 blur-3xl transition-all duration-500 group-hover:bg-indigo-100/70" />

        {/* HEADER */}

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex min-w-0 items-center gap-3">

            {/* ICON */}

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
              <TrendingUp
                size={21}
                strokeWidth={1.9}
              />
            </div>

            {/* TITLE */}

            <div className="min-w-0">

              <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Daily Leads
              </h3>

              <p className="mt-1 text-[11px] font-medium text-slate-400 sm:text-xs">
                Total leads generated{" "}
                <span className="font-bold text-[#2E3192]">
                  {totalLeads.toLocaleString("en-IN")}
                </span>
              </p>

            </div>
          </div>

          {/* PERFORMANCE LABEL */}

          <div className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 text-xs font-semibold text-[#2E3192]">
            <TrendingUp
              size={15}
              strokeWidth={1.9}
            />

            <span>Daily Performance</span>
          </div>

        </div>

        {/* CHART */}

        <div className="relative mt-6 h-[280px] w-full sm:mt-7 sm:h-[320px]">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <AreaChart
              data={leadsData}
              margin={{
                top: 10,
                right: 8,
                left: -12,
                bottom: 5,
              }}
            >

              {/* GRADIENT */}

              <defs>
                <linearGradient
                  id="googleAdsLeadsBlueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#2E3192"
                    stopOpacity={0.20}
                  />

                  <stop
                    offset="95%"
                    stopColor="#2E3192"
                    stopOpacity={0.015}
                  />
                </linearGradient>
              </defs>

              {/* GRID */}

              <CartesianGrid
                stroke="#E8ECF4"
                strokeDasharray="4 5"
                vertical={false}
              />

              {/* X AXIS */}

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#94A3B8",
                  fontSize: 11,
                  fontWeight: 500,
                }}
                dy={10}
                minTickGap={18}
              />

              {/* Y AXIS */}

              <YAxis
                domain={[0, "auto"]}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#94A3B8",
                  fontSize: 11,
                  fontWeight: 500,
                }}
                width={38}
              />

              {/* TOOLTIP */}

              <Tooltip
                content={<LeadsTooltip />}
                cursor={{
                  stroke: "#A5B4FC",
                  strokeDasharray: "4 4",
                  strokeWidth: 1.2,
                }}
              />

              {/* AREA */}

              <Area
                type="monotone"
                dataKey="leads"
                name="Total Leads"
                stroke="#2E3192"
                strokeWidth={2.8}
                fill="url(#googleAdsLeadsBlueGradient)"
                fillOpacity={1}
                activeDot={{
                  r: 6,
                  fill: "#2E3192",
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                dot={{
                  r: 3,
                  fill: "#2E3192",
                  stroke: "#FFFFFF",
                  strokeWidth: 1.5,
                }}
                animationDuration={900}
                animationEasing="ease-out"
              />

            </AreaChart>
          </ResponsiveContainer>

        </div>

      </div>

    </section>
  );
}