"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Poppins } from "next/font/google";

import {
  TrendingUp,
  CalendarDays,
  ChevronDown,
  Check,
  Globe2,
  Search,
} from "lucide-react";

import LeadsPlatformChartSkeleton from "./LeadsPlatformChartSkeleton";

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

export interface LeadsPlatformChartData {
  date: string;
  meta: number;
  google: number;
}

interface LeadsPlatformChartProps {
  data: LeadsPlatformChartData[];
  isLoading: boolean;
}

type Period = 7 | 30;

/* =========================================================
   FORMAT DATE
========================================================= */

const formatDate = (date: string): string => {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

/* =========================================================
   FORMAT TOOLTIP DATE
========================================================= */

const formatTooltipDate = (date: string): string => {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

/* =========================================================
   FORMAT VALUE
========================================================= */

const formatValue = (value: number): string => {
  return Number(value || 0).toLocaleString("en-IN");
};

/* =========================================================
   COMPONENT
========================================================= */

export default function LeadsPlatformChart({
  data,
  isLoading,
}: LeadsPlatformChartProps) {
  /* =======================================================
     STATE
  ======================================================= */

  const [period, setPeriod] = useState<Period>(7);

  const [isPeriodOpen, setIsPeriodOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  /* =======================================================
     CLOSE DROPDOWN ON OUTSIDE CLICK / ESCAPE
  ======================================================= */

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsPeriodOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsPeriodOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <LeadsPlatformChartSkeleton />;
  }

  /* =======================================================
     CHART DATA
  ======================================================= */

  const chartData = (data || [])
    .slice(-period)
    .map((item) => ({
      ...item,
      displayDate: formatDate(item.date),
    }));

  /* =======================================================
     TOTAL LEADS
  ======================================================= */

  const totalMeta = chartData.reduce(
    (total, item) =>
      total + Number(item.meta || 0),
    0
  );

  const totalGoogle = chartData.reduce(
    (total, item) =>
      total + Number(item.google || 0),
    0
  );

  const combinedTotal = totalMeta + totalGoogle;

  /* =======================================================
     PERIOD SELECT
  ======================================================= */

  const handlePeriodChange = (value: Period) => {
    setPeriod(value);
    setIsPeriodOpen(false);
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} group relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(46,49,146,0.07)] sm:p-5 lg:p-6`}
    >
      {/* TOP ACCENT */}

      <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-[#2E3192] via-indigo-500 to-sky-400 opacity-90" />

      {/* BACKGROUND DECORATION */}

      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-50/70 blur-3xl transition-all duration-500 group-hover:bg-indigo-100/70" />

      {/* HEADER */}

      <div className="relative mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        {/* TITLE */}

        <div className="flex min-w-0 items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-100 to-blue-50 text-[#2E3192] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <TrendingUp
              size={21}
              strokeWidth={1.9}
            />
          </div>

          <div className="min-w-0">

            <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              Leads by Platform
            </h2>

            <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
              Meta vs Google lead contribution
            </p>

          </div>
        </div>

        {/* PERIOD DROPDOWN */}

        <div
          ref={dropdownRef}
          className="relative z-30 w-full sm:w-fit sm:shrink-0"
        >
          <button
            type="button"
            aria-label="Select chart period"
            aria-haspopup="listbox"
            aria-expanded={isPeriodOpen}
            onClick={() => setIsPeriodOpen((prev) => !prev)}
            className={[
              "flex h-11 w-full sm:w-[145px] items-center justify-between gap-3 rounded-xl border px-3 transition-all duration-200",
              isPeriodOpen
                ? "border-[#2E3192] bg-white shadow-[0_0_0_3px_rgba(46,49,146,0.08)]"
                : "border-indigo-100 bg-indigo-50/50 hover:border-indigo-300 hover:bg-indigo-50",
            ].join(" ")}
          >
            <span className="flex items-center gap-2">

              <CalendarDays
                size={16}
                className="shrink-0 text-[#2E3192]"
              />

              <span className="text-xs font-semibold text-[#2E3192]">
                {period} Days
              </span>

            </span>

            <ChevronDown
              size={16}
              className={[
                "shrink-0 text-[#2E3192] transition-transform duration-300",
                isPeriodOpen ? "rotate-180" : "",
              ].join(" ")}
            />
          </button>

          {/* OPTIONS */}

          <div
            className={[
              "absolute left-0 right-0 top-[calc(100%+9px)] w-full origin-top rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_12px_35px_rgba(15,23,42,0.14)] transition-all duration-200 sm:left-auto sm:right-0 sm:w-[190px]",
              isPeriodOpen
                ? "visible translate-y-0 scale-100 opacity-100"
                : "invisible pointer-events-none -translate-y-2 scale-95 opacity-0",
            ].join(" ")}
          >
            <div
              role="listbox"
              aria-label="Chart period options"
              className="space-y-1"
            >
              <button
                type="button"
                role="option"
                aria-selected={period === 7}
                onClick={() => handlePeriodChange(7)}
                className={[
                  "flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-xs font-semibold transition-all duration-200",
                  period === 7
                    ? "bg-indigo-50 text-[#2E3192]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]",
                ].join(" ")}
              >
                <span>7 Days</span>

                {period === 7 && (
                  <Check
                    size={16}
                    strokeWidth={2.5}
                    className="text-[#2E3192]"
                  />
                )}
              </button>

              <button
                type="button"
                role="option"
                aria-selected={period === 30}
                onClick={() => handlePeriodChange(30)}
                className={[
                  "flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-xs font-semibold transition-all duration-200",
                  period === 30
                    ? "bg-indigo-50 text-[#2E3192]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]",
                ].join(" ")}
              >
                <span>30 Days</span>

                {period === 30 && (
                  <Check
                    size={16}
                    strokeWidth={2.5}
                    className="text-[#2E3192]"
                  />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* PLATFORM SUMMARY */}

      <div className="relative mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* META CARD */}

        <div className="group/card relative overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-white p-4 transition-all duration-300 hover:border-indigo-200 hover:shadow-md">

          <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-indigo-100/50 blur-2xl transition-transform duration-500 group-hover/card:scale-150" />

          <div className="relative">

            <div className="flex items-center justify-between gap-2">

              <div className="flex min-w-0 items-center gap-2">

                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#3730a3] shadow-sm shadow-indigo-300" />

                <p className="truncate text-xs font-semibold text-slate-600">
                  Meta Ads
                </p>

              </div>

              <span className="rounded-lg bg-indigo-100/80 p-2 text-[#3730a3]">
                <Globe2 size={15} />
              </span>

            </div>

            <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formatValue(totalMeta)}
            </p>

            <p className="mt-1 text-[11px] font-medium text-slate-500">
              Total leads generated
            </p>

            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-indigo-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-700 to-indigo-400 transition-all duration-500"
                style={{
                  width: `${combinedTotal > 0 ? (totalMeta / combinedTotal) * 100 : 0}%`,
                }}
              />
            </div>

          </div>
        </div>

        {/* GOOGLE CARD */}

        <div className="group/card relative overflow-hidden rounded-xl border border-sky-100 bg-gradient-to-br from-sky-50/80 via-white to-white p-4 transition-all duration-300 hover:border-sky-200 hover:shadow-md">

          <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-sky-100/50 blur-2xl transition-transform duration-500 group-hover/card:scale-150" />

          <div className="relative">

            <div className="flex items-center justify-between gap-2">

              <div className="flex min-w-0 items-center gap-2">

                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0EA5E9] shadow-sm shadow-sky-300" />

                <p className="truncate text-xs font-semibold text-slate-600">
                  Google Ads
                </p>

              </div>

              <span className="rounded-lg bg-sky-100/80 p-2 text-sky-600">
                <Search size={15} />
              </span>

            </div>

            <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formatValue(totalGoogle)}
            </p>

            <p className="mt-1 text-[11px] font-medium text-slate-500">
              Total leads generated
            </p>

            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-600 to-sky-400 transition-all duration-500"
                style={{
                  width: `${combinedTotal > 0 ? (totalGoogle / combinedTotal) * 100 : 0}%`,
                }}
              />
            </div>

          </div>
        </div>
      </div>

      {/* COMBINED SUMMARY */}

      <div className="relative mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white px-4 py-3.5">

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Combined platform leads
          </p>

          <p className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg">
            {formatValue(combinedTotal)}

            <span className="ml-1.5 text-xs font-medium text-slate-500">
              total leads
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2 text-[#2E3192]">

          <TrendingUp size={16} />

          <span className="text-xs font-bold">
            {chartData.length}
          </span>

          <span className="text-[10px] font-semibold">
            Days tracked
          </span>

        </div>
      </div>

      {/* CHART HEADER */}

      <div className="relative mb-3">

        <h3 className="text-xs font-bold text-slate-800 sm:text-sm">
          Daily Platform Leads Trend
        </h3>

        <p className="mt-1 text-[10px] text-slate-400">
          Day-wise comparison of Meta and Google leads
        </p>

      </div>

      {/* CHART */}

      {chartData.length === 0 ? (

        /* EMPTY STATE */

        <div className="relative flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">

          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <TrendingUp size={22} />
          </div>

          <p className="text-sm font-semibold text-slate-700">
            No platform leads data available
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Platform performance will appear here once data is available.
          </p>

        </div>

      ) : (

        <div className="relative h-[280px] w-full sm:h-[300px]">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <AreaChart
              data={chartData}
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
                  id="clientLeadsMetaGradient"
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
                  id="clientLeadsGoogleGradient"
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
                dataKey="displayDate"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 10,
                  fill: "#94a3b8",
                  fontFamily: "inherit",
                }}
                tickMargin={10}
                minTickGap={20}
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
                tickMargin={8}
              />

              {/* TOOLTIP */}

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
                    | LeadsPlatformChartData & {
                        displayDate: string;
                      }
                    | undefined;

                  if (!item) {
                    return null;
                  }

                  return (
                    <div className="min-w-[190px] rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-xl">

                      <p className="mb-3 border-b border-slate-100 pb-2 text-xs font-bold text-slate-800">
                        {formatTooltipDate(item.date)}
                      </p>

                      <div className="space-y-3">

                        <div className="flex items-center justify-between gap-5">

                          <span className="flex items-center gap-2 text-[10px] text-slate-500">
                            <span className="h-2 w-2 rounded-full bg-[#3730a3]" />
                            Meta Ads
                          </span>

                          <span className="text-xs font-bold text-slate-900">
                            {formatValue(item.meta)}
                          </span>

                        </div>

                        <div className="flex items-center justify-between gap-5">

                          <span className="flex items-center gap-2 text-[10px] text-slate-500">
                            <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" />
                            Google Ads
                          </span>

                          <span className="text-xs font-bold text-slate-900">
                            {formatValue(item.google)}
                          </span>

                        </div>

                      </div>
                    </div>
                  );
                }}
              />

              {/* META AREA */}

              <Area
                type="monotone"
                dataKey="meta"
                name="Meta"
                stroke="#3730a3"
                strokeWidth={2.5}
                fill="url(#clientLeadsMetaGradient)"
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

              {/* GOOGLE AREA */}

              <Area
                type="monotone"
                dataKey="google"
                name="Google"
                stroke="#0EA5E9"
                strokeWidth={2.5}
                fill="url(#clientLeadsGoogleGradient)"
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
            Meta Ads
          </span>

        </div>

        <div className="flex items-center gap-2">

          <span className="h-2.5 w-2.5 rounded-full bg-[#0EA5E9] shadow-sm shadow-sky-200" />

          <span className="text-[10px] font-medium text-slate-500 sm:text-xs">
            Google Ads
          </span>

        </div>

      </div>

    </section>
  );
}