
"use client";

import { Poppins } from "next/font/google";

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
  TrendingUp,
  TrendingDown,
  Minus,
  CalendarDays,
  BarChart3,
} from "lucide-react";

import type {
  ClientPerformanceMonthlyComparison,
  ClientPerformanceMonthlyComparisonData,
} from "@/src/types/admin/clientPerformance.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface AdminPerformanceMonthlyComparisonChartProps {
  data?: ClientPerformanceMonthlyComparisonData;
}

interface TooltipPayload extends ClientPerformanceMonthlyComparison {}

/* =========================================================
   COMPONENT
========================================================= */

export default function AdminPerformanceMonthlyComparisonChart({
  data,
}: AdminPerformanceMonthlyComparisonChartProps) {
  const monthlyData = data?.comparison ?? [];
  const summary = data?.summary;

  const previousMonthName =
    summary?.previousMonth.name ?? "Previous Month";

  const currentMonthName =
    summary?.currentMonth.name ?? "Current Month";

  const previousTotal =
    summary?.previousMonth.totalLeads ?? 0;

  const currentTotal =
    summary?.currentMonth.totalLeads ?? 0;

  const difference = summary?.difference ?? 0;

  const growthPercentage =
    summary?.growthPercentage ?? 0;

  const isGrowth = difference > 0;
  const isDecline = difference < 0;

  const formatValue = (value: number) =>
    new Intl.NumberFormat("en-IN").format(value);

  return (
    <section
      className={`${poppins.className} group relative w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(46,49,146,0.07)] sm:p-5 lg:p-6`}
    >
      {/* TOP ACCENT */}

      <div className="absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#2E3192] via-indigo-500 to-sky-400 transition-transform duration-300 group-hover:scale-x-100" />

      {/* BACKGROUND DECORATION */}

      <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-50/70 blur-3xl transition-all duration-500 group-hover:bg-indigo-100/70" />

      {/* HEADER */}

      <div className="relative mb-6 flex flex-wrap items-start justify-between gap-3">

        <div className="flex min-w-0 items-start gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <BarChart3 size={21} strokeWidth={1.9} />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              Monthly Performance Comparison
            </h2>

            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
              Previous month vs current month lead performance.
            </p>
          </div>

        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[10px] font-semibold text-[#2E3192] sm:text-xs">
          <CalendarDays size={14} />
          Monthly Overview
        </div>

      </div>

      {/* MONTH SUMMARY */}

      <div className="relative mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* PREVIOUS MONTH */}

        <div className="group/card relative overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-white p-4 transition-all duration-300 hover:border-indigo-200 hover:shadow-md">

          <div className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full bg-indigo-100/50 blur-2xl transition-transform duration-500 group-hover/card:scale-150" />

          <div className="relative">

            <div className="flex items-center justify-between gap-2">

              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#3730a3] shadow-sm shadow-indigo-300" />

                <p className="truncate text-xs font-semibold text-slate-600">
                  {previousMonthName}
                </p>
              </div>

              <span className="rounded-lg bg-indigo-100/80 p-2 text-[#3730a3]">
                <CalendarDays size={15} />
              </span>

            </div>

            <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formatValue(previousTotal)}
            </p>

            <p className="mt-1 text-[11px] font-medium text-slate-500">
              Total leads generated
            </p>

            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-indigo-100">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-indigo-700 to-indigo-400" />
            </div>

          </div>
        </div>

        {/* CURRENT MONTH */}

        <div className="group/card relative overflow-hidden rounded-xl border border-sky-100 bg-gradient-to-br from-sky-50/80 via-white to-white p-4 transition-all duration-300 hover:border-sky-200 hover:shadow-md">

          <div className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full bg-sky-100/50 blur-2xl transition-transform duration-500 group-hover/card:scale-150" />

          <div className="relative">

            <div className="flex items-center justify-between gap-2">

              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0EA5E9] shadow-sm shadow-sky-300" />

                <p className="truncate text-xs font-semibold text-slate-600">
                  {currentMonthName}
                </p>
              </div>

              <span className="rounded-lg bg-sky-100/80 p-2 text-sky-600">
                <TrendingUp size={15} />
              </span>

            </div>

            <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formatValue(currentTotal)}
            </p>

            <p className="mt-1 text-[11px] font-medium text-slate-500">
              Total leads generated
            </p>

            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-sky-100">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-sky-600 to-sky-400" />
            </div>

          </div>
        </div>

      </div>

      {/* GROWTH SUMMARY */}

      <div className="relative mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white px-4 py-3.5">

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Month-over-month change
          </p>

          <p className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg">
            {difference > 0 ? "+" : ""}
            {formatValue(difference)}

            <span className="ml-1.5 text-xs font-medium text-slate-500">
              leads
            </span>
          </p>
        </div>

        <div
          className={[
            "flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2",
            isGrowth
              ? "border-emerald-100 bg-emerald-50 text-emerald-700"
              : isDecline
                ? "border-red-100 bg-red-50 text-red-600"
                : "border-slate-200 bg-slate-100 text-slate-600",
          ].join(" ")}
        >
          {isGrowth ? (
            <TrendingUp size={16} />
          ) : isDecline ? (
            <TrendingDown size={16} />
          ) : (
            <Minus size={16} />
          )}

          <span className="text-xs font-bold">
            {previousTotal > 0
              ? `${Math.abs(growthPercentage).toFixed(1)}%`
              : "N/A"}
          </span>

          <span className="text-[10px] font-semibold">
            {isGrowth
              ? "Growth"
              : isDecline
                ? "Decline"
                : "No Change"}
          </span>
        </div>

      </div>

      {/* CHART HEADER */}

      <div className="relative mb-3 flex items-center justify-between gap-2">

        <div>
          <h3 className="text-xs font-bold text-slate-800 sm:text-sm">
            Daily Leads Trend
          </h3>

          <p className="mt-1 text-[10px] text-slate-400">
            Day-wise comparison of both months
          </p>
        </div>

      </div>

      {/* CHART */}

      {!data || monthlyData.length === 0 ? (

        <div className="relative flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">

          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <BarChart3 size={22} />
          </div>

          <p className="text-xs font-semibold text-slate-600">
            No monthly comparison data available
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            Data will appear here once available.
          </p>

        </div>

      ) : (

        <div className="relative h-[270px] w-full sm:h-[300px]">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart
              data={monthlyData}
              margin={{
                top: 10,
                right: 10,
                left: -15,
                bottom: 0,
              }}
            >

              {/* GRADIENTS */}

              <defs>

                <linearGradient
                  id="adminPreviousMonthGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#3730a3"
                    stopOpacity={0.2}
                  />

                  <stop
                    offset="95%"
                    stopColor="#3730a3"
                    stopOpacity={0.01}
                  />
                </linearGradient>

                <linearGradient
                  id="adminCurrentMonthGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#0EA5E9"
                    stopOpacity={0.2}
                  />

                  <stop
                    offset="95%"
                    stopColor="#0EA5E9"
                    stopOpacity={0.01}
                  />
                </linearGradient>

              </defs>

              {/* GRID */}

              <CartesianGrid
                vertical={false}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
              />

              {/* X AXIS */}

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 10,
                  fill: "#94a3b8",
                  fontFamily: "inherit",
                }}
                tickMargin={10}
                minTickGap={20}
                tickFormatter={(value) => `Day ${value}`}
              />

              {/* Y AXIS */}

              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                width={42}
                tick={{
                  fontSize: 10,
                  fill: "#94a3b8",
                  fontFamily: "inherit",
                }}
              />

              {/* TOOLTIP */}

              <Tooltip
                cursor={{
                  stroke: "#cbd5e1",
                  strokeWidth: 1.5,
                  strokeDasharray: "4 4",
                }}
                content={({ active, payload }) => {

                  if (
                    !active ||
                    !payload ||
                    payload.length === 0
                  ) {
                    return null;
                  }

                  const item = payload[0]?.payload as
                    | TooltipPayload
                    | undefined;

                  if (!item) {
                    return null;
                  }

                  return (
                    <div className="min-w-[190px] rounded-xl border border-indigo-100 bg-white px-3.5 py-3 shadow-[0_8px_25px_rgba(15,23,42,0.12)]">

                      <p className="mb-3 border-b border-slate-100 pb-2 text-xs font-bold text-slate-800">
                        Day {item.day}
                      </p>

                      <div className="space-y-3">

                        <div className="flex items-center justify-between gap-5">
                          <span className="flex items-center gap-2 text-[10px] text-slate-500">
                            <span className="h-2 w-2 rounded-full bg-[#3730a3]" />
                            {previousMonthName}
                          </span>

                          <span className="text-xs font-bold text-slate-900">
                            {formatValue(item.previousMonth)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-5">
                          <span className="flex items-center gap-2 text-[10px] text-slate-500">
                            <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" />
                            {currentMonthName}
                          </span>

                          <span className="text-xs font-bold text-slate-900">
                            {formatValue(item.currentMonth)}
                          </span>
                        </div>

                      </div>
                    </div>
                  );
                }}
              />

              {/* PREVIOUS MONTH AREA */}

              <Area
                type="monotone"
                dataKey="previousMonth"
                stroke="#3730a3"
                strokeWidth={2.5}
                fill="url(#adminPreviousMonthGradient)"
                dot={{
                  r: 2.5,
                  fill: "#3730a3",
                  strokeWidth: 0,
                }}
                activeDot={{
                  r: 5,
                  strokeWidth: 2,
                  stroke: "#ffffff",
                  fill: "#3730a3",
                }}
                isAnimationActive
                animationDuration={1200}
                animationEasing="ease-out"
              />

              {/* CURRENT MONTH AREA */}

              <Area
                type="monotone"
                dataKey="currentMonth"
                stroke="#0EA5E9"
                strokeWidth={2.5}
                fill="url(#adminCurrentMonthGradient)"
                dot={{
                  r: 2.5,
                  fill: "#0EA5E9",
                  strokeWidth: 0,
                }}
                activeDot={{
                  r: 5,
                  strokeWidth: 2,
                  stroke: "#ffffff",
                  fill: "#0EA5E9",
                }}
                isAnimationActive
                animationDuration={1400}
                animationEasing="ease-out"
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      )}

      {/* LEGEND */}

      <div className="relative mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-slate-100 pt-4">

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3730a3] shadow-sm shadow-indigo-200" />

          <span className="text-[10px] font-medium text-slate-500 sm:text-xs">
            {previousMonthName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0EA5E9] shadow-sm shadow-sky-200" />

          <span className="text-[10px] font-medium text-slate-500 sm:text-xs">
            {currentMonthName}
          </span>
        </div>

      </div>

    </section>
  );
}
