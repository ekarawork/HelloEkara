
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
  useEffect,
  useRef,
  useState,
} from "react";

import { Poppins } from "next/font/google";

import {
  TrendingUp,
  CalendarDays,
  ChevronDown,
  Check,
} from "lucide-react";

import type {
  ClientPerformanceDailyLeads,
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
   PROPS
========================================================= */

interface ClientPerformanceDailyLeadsChartProps {
  dailyLeads: ClientPerformanceDailyLeads[];
}

type Period = 7 | 30;

/* =========================================================
   FORMAT DATE
========================================================= */

const formatDate = (date: string): string => {
  const parsedDate = new Date(date);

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
  const parsedDate = new Date(date);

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
   FORMAT CHART VALUE
========================================================= */

function formatNumberValue(value: number): string {
  return Number(value || 0).toLocaleString("en-IN");
}

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientPerformanceDailyLeadsChart({
  dailyLeads,
}: ClientPerformanceDailyLeadsChartProps) {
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
     CHART DATA
  ======================================================= */

  const chartData = dailyLeads
    .slice(-period)
    .map((item) => ({
      ...item,
      displayDate: formatDate(item.date),
    }));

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
      className={`
        ${poppins.className}
        group relative w-full min-w-0
        overflow-hidden rounded-2xl
        border border-slate-200 bg-white
        p-4
        shadow-[0_4px_20px_rgba(15,23,42,0.035)]
        transition-all duration-300
        hover:border-indigo-200
        hover:shadow-[0_12px_30px_rgba(46,49,146,0.07)]
        sm:p-5 lg:p-6
      `}
    >
      {/* TOP ACCENT */}

      <div className="
        absolute left-0 top-0
        h-[3px] w-full origin-left
        scale-x-0 bg-[#2E3192]
        transition-transform duration-300
        group-hover:scale-x-100
      " />

      {/* BACKGROUND DECORATION */}

      <div className="
        pointer-events-none absolute
        -right-12 -top-12
        h-36 w-36 rounded-full
        bg-indigo-50/70 blur-3xl
      " />

      {/* HEADER */}

      <div className="
        relative mb-6 flex flex-col gap-4
        sm:flex-row sm:items-center
        sm:justify-between
      ">

        {/* TITLE */}

        <div className="flex min-w-0 items-center gap-3">

          <div className="
            flex h-11 w-11 shrink-0
            items-center justify-center
            rounded-xl border border-indigo-100
            bg-gradient-to-br from-indigo-50 to-blue-50
            text-[#2E3192]
            transition-transform duration-300
            group-hover:scale-105
          ">
            <TrendingUp size={21} strokeWidth={1.9} />
          </div>

          <div className="min-w-0">

            <h2 className="
              text-sm font-bold tracking-tight
              text-slate-900 sm:text-base
            ">
              Daily Leads
            </h2>

            <p className="
              mt-1 text-[10px] font-medium
              text-slate-500 sm:text-xs
            ">
              Agency-wide lead performance trend
            </p>

          </div>

        </div>

        {/* PERIOD DROPDOWN */}

        <div
          ref={dropdownRef}
          className="relative z-30 w-full sm:w-fit sm:shrink-0"
        >

          {/* TRIGGER */}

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

          {/* DROPDOWN OPTIONS */}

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

              {/* 7 DAYS */}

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

              {/* 30 DAYS */}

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

      {/* CHART */}

      {chartData.length === 0 ? (

        /* EMPTY STATE */

        <div className="
          relative flex h-[280px]
          flex-col items-center justify-center
          rounded-xl border border-dashed
          border-slate-200 bg-slate-50/50
          px-4 text-center
        ">

          <div className="
            mb-3 flex h-12 w-12
            items-center justify-center
            rounded-xl bg-indigo-50
            text-[#2E3192]
          ">
            <TrendingUp size={22} />
          </div>

          <p className="text-sm font-semibold text-slate-700">
            No daily lead data available
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Lead performance will appear here once data is available.
          </p>

        </div>

      ) : (

        /* AREA CHART */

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

              {/* GRADIENT */}

              <defs>

                <linearGradient
                  id="clientPerformanceDailyLeadsGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >

                  <stop
                    offset="0%"
                    stopColor="#2E3192"
                    stopOpacity={0.22}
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
                vertical={false}
                stroke="#e8edf5"
                strokeDasharray="4 5"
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
                tickMargin={12}
                minTickGap={25}
              />

              {/* Y AXIS */}

              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                width={40}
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
                  stroke: "#c7d2fe",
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

                  const data = payload[0]?.payload;

                  if (!data) {
                    return null;
                  }

                  return (
                    <div className="
                      rounded-xl border border-indigo-100
                      bg-white px-4 py-3
                      shadow-[0_8px_25px_rgba(15,23,42,0.12)]
                    ">

                      <div className="mb-2 flex items-center gap-2">

                        <div className="h-2 w-2 rounded-full bg-[#2E3192]" />

                        <p className="text-[10px] font-semibold text-slate-500">
                          {formatTooltipDate(data.date)}
                        </p>

                      </div>

                      <p className="text-lg font-bold tracking-tight text-slate-900">

                        {formatNumberValue(data.leads)}

                        <span className="ml-1 text-xs font-medium text-slate-500">
                          {data.leads === 1 ? "Lead" : "Leads"}
                        </span>

                      </p>

                    </div>
                  );
                }}
              />

              {/* AREA */}

              <Area
                type="monotone"
                dataKey="leads"
                stroke="#2E3192"
                strokeWidth={2.5}
                fill="url(#clientPerformanceDailyLeadsGradient)"
                isAnimationActive={true}
                animationDuration={1000}
                animationEasing="ease-out"
                dot={{
                  r: 3,
                  fill: "#2E3192",
                  stroke: "#ffffff",
                  strokeWidth: 1.5,
                }}
                activeDot={{
                  r: 6,
                  strokeWidth: 2,
                  stroke: "#ffffff",
                  fill: "#2E3192",
                }}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      )}

    </section>
  );
}
