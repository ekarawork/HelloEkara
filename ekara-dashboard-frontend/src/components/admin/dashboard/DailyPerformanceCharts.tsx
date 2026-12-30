
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Poppins } from "next/font/google";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  TrendingUp,
  Wallet,
  CalendarDays,
  ChevronDown,
  Check,
} from "lucide-react";

import DailyPerformanceChartsSkeleton from "./DailyPerformanceChartsSkeleton";

import {
  DashboardDailyPerformance,
  DashboardDailyAdSpend,
  DashboardDailyLead,
} from "@/src/types/admin/dashboard.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   CHART DATA TYPES
========================================================= */

interface LeadsChartItem {
  day: string;
  fullDate: string;
  leads: number;
}

interface AdSpendChartItem {
  day: string;
  fullDate: string;
  adSpend: number;
}

type Period = 7 | 30;

/* =========================================================
   PROPS
========================================================= */

interface DailyPerformanceChartsProps {
  dailyPerformance: DashboardDailyPerformance | null;
  isLoading: boolean;
}

/* =========================================================
   DATE FORMATTERS
========================================================= */

const formatChartDate = (dateString: string): string => {
  if (!dateString) return "";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const formatTooltipDate = (dateString: string): string => {
  if (!dateString) return "";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

/* =========================================================
   CUSTOM PERIOD DROPDOWN
========================================================= */

interface PeriodDropdownProps {
  period: Period;
  onChange: (value: Period) => void;
}

function PeriodDropdown({
  period,
  onChange,
}: PeriodDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleChange = (value: Period) => {
    onChange(value);
    setIsOpen(false);
  };

  return (
    <div
      ref={dropdownRef}
      className="relative z-30 w-full sm:w-fit sm:shrink-0"
    >
      <button
        type="button"
        aria-label="Select chart period"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={[
          "flex h-11 w-full sm:w-[145px] items-center justify-between gap-3 rounded-xl border px-3 transition-all duration-200",
          isOpen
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
            isOpen ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>

      <div
        className={[
          "absolute left-0 right-0 top-[calc(100%+9px)] w-full origin-top rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_12px_35px_rgba(15,23,42,0.14)] transition-all duration-200 sm:left-auto sm:right-0 sm:w-[190px]",
          isOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible pointer-events-none -translate-y-2 scale-95 opacity-0",
        ].join(" ")}
      >
        <div
          role="listbox"
          aria-label="Chart period options"
          className="space-y-1"
        >
          {[7, 30].map((value) => (
            <button
              key={value}
              type="button"
              role="option"
              aria-selected={period === value}
              onClick={() => handleChange(value as Period)}
              className={[
                "flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-xs font-semibold transition-all duration-200",
                period === value
                  ? "bg-indigo-50 text-[#2E3192]"
                  : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]",
              ].join(" ")}
            >
              <span>{value} Days</span>

              {period === value && (
                <Check
                  size={16}
                  strokeWidth={2.5}
                  className="text-[#2E3192]"
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   TOOLTIP
========================================================= */

function LeadsTooltip({
  active,
  payload,
}: any) {
  if (!active || !payload?.length) {
    return null;
  }

  const data = payload[0]?.payload as LeadsChartItem | undefined;

  if (!data) return null;

  return (
    <div className="rounded-xl border border-indigo-100 bg-white px-4 py-3 shadow-[0_8px_25px_rgba(15,23,42,0.12)]">
      <div className="mb-2 flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-[#2E3192]" />

        <p className="text-[10px] font-semibold text-slate-500">
          {formatTooltipDate(data.fullDate)}
        </p>
      </div>

      <p className="text-lg font-bold tracking-tight text-slate-900">
        {Number(data.leads || 0).toLocaleString("en-IN")}

        <span className="ml-1 text-xs font-medium text-slate-500">
          {data.leads === 1 ? "Lead" : "Leads"}
        </span>
      </p>
    </div>
  );
}

function SpendTooltip({
  active,
  payload,
}: any) {
  if (!active || !payload?.length) {
    return null;
  }

  const data = payload[0]?.payload as AdSpendChartItem | undefined;

  if (!data) return null;

  return (
    <div className="rounded-xl border border-indigo-100 bg-white px-4 py-3 shadow-[0_8px_25px_rgba(15,23,42,0.12)]">
      <div className="mb-2 flex items-center gap-2">
        <div className="h-2 w-2 rounded-full bg-[#2E3192]" />

        <p className="text-[10px] font-semibold text-slate-500">
          {formatTooltipDate(data.fullDate)}
        </p>
      </div>

      <p className="text-lg font-bold tracking-tight text-slate-900">
        ₹{Number(data.adSpend || 0).toLocaleString("en-IN")}

        <span className="ml-1 text-xs font-medium text-slate-500">
          Ad Spend
        </span>
      </p>
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function ChartEmptyState({
  type,
}: {
  type: "leads" | "spend";
}) {
  const isLeads = type === "leads";

  const Icon = isLeads ? TrendingUp : Wallet;

  return (
    <div className="relative flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
        <Icon size={22} />
      </div>

      <p className="text-sm font-semibold text-slate-700">
        {isLeads
          ? "No daily lead data available"
          : "No daily ad spend data available"}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        Performance data will appear here once records are available.
      </p>
    </div>
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DailyPerformanceCharts({
  dailyPerformance,
  isLoading,
}: DailyPerformanceChartsProps) {
  /* =======================================================
     CHART STATES
  ======================================================= */

  const [leadsPeriod, setLeadsPeriod] = useState<Period>(7);

  const [spendPeriod, setSpendPeriod] = useState<Period>(7);

  const [leadsData, setLeadsData] = useState<LeadsChartItem[]>([]);

  const [adSpendData, setAdSpendData] = useState<AdSpendChartItem[]>([]);

  const [totalAdSpend, setTotalAdSpend] = useState<number>(0);

  /* =======================================================
     FORMAT DASHBOARD DATA
  ======================================================= */

  useEffect(() => {
    if (!dailyPerformance) {
      setLeadsData([]);
      setAdSpendData([]);
      setTotalAdSpend(0);

      return;
    }

    const formattedLeads: LeadsChartItem[] =
      dailyPerformance.dailyLeads.map(
        (item: DashboardDailyLead) => ({
          day: formatChartDate(item.performance_date),
          fullDate: item.performance_date,
          leads: Number(item.leads || 0),
        })
      );

    const formattedAdSpend: AdSpendChartItem[] =
      dailyPerformance.dailyAdSpend.map(
        (item: DashboardDailyAdSpend) => ({
          day: formatChartDate(item.performance_date),
          fullDate: item.performance_date,
          adSpend: Number(item.adSpend || 0),
        })
      );

    setLeadsData(formattedLeads);
    setAdSpendData(formattedAdSpend);

    const totalSpend = formattedAdSpend.reduce(
      (total, item) => total + Number(item.adSpend || 0),
      0
    );

    setTotalAdSpend(totalSpend);
  }, [dailyPerformance]);

  /* =======================================================
     PERIOD FILTERING
  ======================================================= */

  const filteredLeadsData = leadsData.slice(-leadsPeriod);

  const filteredAdSpendData = adSpendData.slice(-spendPeriod);

  const filteredTotalAdSpend = filteredAdSpendData.reduce(
    (total, item) => total + Number(item.adSpend || 0),
    0
  );

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <DailyPerformanceChartsSkeleton />;
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
  className={`${poppins.className} w-full min-w-0 px-0 pb-4 pt-2`}
>
<div className="grid grid-cols-1 gap-3 xl:grid-cols-2">

        {/* =================================================
            DAILY LEADS
        ================================================= */}

        <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 lg:p-4">

          {/* TOP ACCENT */}

          <div className="absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 bg-[#2E3192] transition-transform duration-300 group-hover:scale-x-100" />

          {/* BACKGROUND DECORATION */}

          <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-50/70 blur-3xl" />

          {/* HEADER */}

          <div className="relative mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] transition-transform duration-300 group-hover:scale-105">
                <TrendingUp size={21} strokeWidth={1.9} />
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                  Daily Leads
                </h2>

                <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                  Agency-wide lead performance trend
                </p>
              </div>
            </div>

            <PeriodDropdown
              period={leadsPeriod}
              onChange={setLeadsPeriod}
            />
          </div>

          {/* CHART */}

          {filteredLeadsData.length === 0 ? (
            <ChartEmptyState type="leads" />
          ) : (
            <div className="relative h-[280px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={filteredLeadsData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -15,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="adminDailyLeadsGradient"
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

                  <CartesianGrid
                    vertical={false}
                    stroke="#e8edf5"
                    strokeDasharray="4 5"
                  />

                  <XAxis
                    dataKey="day"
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

                  <YAxis
                    domain={[0, "auto"]}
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

                  <Tooltip
                    cursor={{
                      stroke: "#c7d2fe",
                      strokeWidth: 1.5,
                      strokeDasharray: "4 4",
                    }}
                    content={<LeadsTooltip />}
                  />

                  <Area
                    type="monotone"
                    dataKey="leads"
                    stroke="#2E3192"
                    strokeWidth={2.5}
                    fill="url(#adminDailyLeadsGradient)"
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
        </div>

        {/* =================================================
            DAILY AD SPEND
        ================================================= */}

        <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 lg:p-4">

          {/* TOP ACCENT */}

          <div className="absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 bg-[#2E3192] transition-transform duration-300 group-hover:scale-x-100" />

          {/* BACKGROUND DECORATION */}

          <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-50/70 blur-3xl" />

          {/* HEADER */}

          <div className="relative mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] transition-transform duration-300 group-hover:scale-105">
                <Wallet size={21} strokeWidth={1.9} />
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                  Daily Ad Spend
                </h2>

                <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                  Total recorded spend ₹
                  {filteredTotalAdSpend.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <PeriodDropdown
              period={spendPeriod}
              onChange={setSpendPeriod}
            />
          </div>

          {/* CHART */}

          {filteredAdSpendData.length === 0 ? (
            <ChartEmptyState type="spend" />
          ) : (
            <div className="relative h-[280px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={filteredAdSpendData}
                  barCategoryGap="45%"
                  margin={{
                    top: 10,
                    right: 10,
                    left: -10,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#e8edf5"
                    strokeDasharray="4 5"
                  />

                  <XAxis
                    dataKey="day"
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

                  <YAxis
                    domain={[0, "auto"]}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    width={50}
                    tick={{
                      fontSize: 10,
                      fill: "#94a3b8",
                      fontFamily: "inherit",
                    }}
                    tickMargin={8}
                    tickFormatter={(value: number) =>
                      `₹${Number(value).toLocaleString("en-IN")}`
                    }
                  />

                  <Tooltip
                    cursor={{
                      fill: "rgba(148,163,184,0.08)",
                    }}
                    content={<SpendTooltip />}
                  />

                  <Bar
                    dataKey="adSpend"
                    name="Total Ad Spend"
                    fill="#2E3192"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={true}
                    animationDuration={1000}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
