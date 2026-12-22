
"use client";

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
} from "lucide-react";

import type {
  ClientPerformanceMonthlyComparison,
  ClientPerformanceMonthlyComparisonData,
} from "@/src/types/admin/clientPerformance.types";

/* ========================= Types ========================= */

interface AdminPerformanceMonthlyComparisonChartProps {
  data?: ClientPerformanceMonthlyComparisonData;
}

interface TooltipPayload extends ClientPerformanceMonthlyComparison {
}

/* ========================= Component ========================= */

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

const difference =
  summary?.difference ?? 0;

const growthPercentage =
  summary?.growthPercentage ?? 0;

const isGrowth = difference > 0;
const isDecline = difference < 0;

const formatValue = (value: number) =>
  new Intl.NumberFormat("en-IN").format(value);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">

      {/* HEADER */}

      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-950">
          Previous Month vs Current Month
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Compare daily lead performance between both months.
        </p>
      </div>

      {/* MONTH SUMMARY */}

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">

        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3730a3]" />

            <p className="text-xs font-medium text-slate-500">
              {previousMonthName}
            </p>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatValue(previousTotal)}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Total leads
          </p>
        </div>

        <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0EA5E9]" />

            <p className="text-xs font-medium text-slate-500">
              {currentMonthName}
            </p>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatValue(currentTotal)}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Total leads
          </p>
        </div>
      </div>

      {/* GROWTH SUMMARY */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">

        <div>
          <p className="text-xs text-slate-500">
            Month-over-month change
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-900">
            {difference > 0 ? "+" : ""}
            {formatValue(difference)} leads
          </p>
        </div>

        <div
          className={[
            "flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold",
            isGrowth
              ? "bg-emerald-50 text-emerald-600"
              : isDecline
                ? "bg-red-50 text-red-600"
                : "bg-slate-100 text-slate-600",
          ].join(" ")}
        >
          {isGrowth ? (
            <TrendingUp size={15} />
          ) : isDecline ? (
            <TrendingDown size={15} />
          ) : (
            <Minus size={15} />
          )}

          {previousTotal > 0
            ? `${Math.abs(growthPercentage).toFixed(1)}%`
            : "N/A"}

          {isGrowth
            ? " Growth"
            : isDecline
              ? " Decline"
              : " No Change"}
        </div>
      </div>

      {/* CHART */}

      {!data || monthlyData.length === 0 ? (
  <div className="flex h-[280px] items-center justify-center">
    <p className="text-sm text-slate-500">
      No monthly comparison data available.
    </p>
  </div>
) : (
        <div className="h-[280px] w-full sm:h-[300px]">

          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthlyData}
              margin={{
                top: 8,
                right: 10,
                left: 0,
                bottom: 0,
              }}
            >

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
                    stopOpacity={0.14}
                  />

                  <stop
                    offset="100%"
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
                    stopOpacity={0.14}
                  />

                  <stop
                    offset="100%"
                    stopColor="#0EA5E9"
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                stroke="#dbe3f0"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                  fill: "#64748b",
                }}
                tickMargin={10}
                minTickGap={20}
                tickFormatter={(value) => `Day ${value}`}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                width={42}
                tick={{
                  fontSize: 12,
                  fill: "#64748b",
                }}
              />

              <Tooltip
                cursor={{
                  stroke: "#cbd5e1",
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
                    <div className="min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-lg">

                      <p className="mb-2 text-xs font-semibold text-slate-700">
                        Day {item.day}
                      </p>

                      <div className="space-y-2">

                        <div className="flex items-center justify-between gap-4">
                          <span className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="h-2 w-2 rounded-full bg-[#3730a3]" />
                            {previousMonthName}
                          </span>

                          <span className="text-xs font-semibold text-slate-900">
                            {item.previousMonth}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          <span className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" />
                            {currentMonthName}
                          </span>

                          <span className="text-xs font-semibold text-slate-900">
                            {item.currentMonth}
                          </span>
                        </div>

                      </div>
                    </div>
                  );
                }}
              />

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
              />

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
              />

            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* LEGEND */}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3730a3]" />

          <span className="text-xs text-slate-500">
            {previousMonthName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0EA5E9]" />

          <span className="text-xs text-slate-500">
            {currentMonthName}
          </span>
        </div>

      </div>
    </div>
  );
}
