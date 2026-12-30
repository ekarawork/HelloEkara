
"use client";

import { useEffect, useState } from "react";
import { Poppins } from "next/font/google";

import {
  Users,
  Wallet,
  Target,
  MousePointerClick,
  Eye,
  Percent,
  CreditCard,
} from "lucide-react";

import {
  DashboardClientPerformance,
} from "@/src/types/admin/dashboard.types";

import IndividualClientPerformanceSkeleton from "./IndividualClientPerformanceSkeleton";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   CLIENT PERFORMANCE TYPE
========================================================= */

interface ClientPerformance {
  id: number;
  name: string;
  email: string;
  initials: string;
  adSpend: string;
  leads: string;
  clicks: string;
  impressions: string;
  conversion: string;
  duePayment: string;
}

/* =========================================================
   COMPONENT PROPS
========================================================= */

interface IndividualClientPerformanceProps {
  clientPerformance: DashboardClientPerformance[];
  isLoading: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function IndividualClientPerformance({
  clientPerformance: dashboardClientPerformance,
  isLoading,
}: IndividualClientPerformanceProps) {
  const [clients, setClients] = useState<ClientPerformance[]>([]);

  /* =======================================================
     FORMAT CLIENT PERFORMANCE DATA
  ======================================================= */

  useEffect(() => {
    const formattedClients: ClientPerformance[] =
      dashboardClientPerformance.map(
        (item: DashboardClientPerformance) => {
          const client = item.client;

          /* UNKNOWN CLIENT */

          if (!client) {
            return {
              id: item.clientId,
              name: "Unknown Client",
              email: "",
              initials: "C",

              adSpend: `₹${Number(
                item.totalAdSpend || 0
              ).toLocaleString("en-IN")}`,

              leads: Number(
                item.totalLeads || 0
              ).toLocaleString("en-IN"),

              clicks: Number(
                item.totalClicks || 0
              ).toLocaleString("en-IN"),

              impressions: Number(
                item.totalImpressions || 0
              ).toLocaleString("en-IN"),

              conversion: `${Number(
                item.conversionRate || 0
              ).toFixed(2)}%`,

              duePayment: `₹${Number(
                item.totalDuePayment || 0
              ).toLocaleString("en-IN")}`,
            };
          }

          /* CLIENT INITIALS */

          const initials = client.name
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => word.charAt(0))
            .join("")
            .slice(0, 2)
            .toUpperCase();

          /* FORMATTED CLIENT */

          return {
            id: client.id,
            name: client.name,
            email: client.email,
            initials: initials || "C",

            adSpend: `₹${Number(
              item.totalAdSpend || 0
            ).toLocaleString("en-IN")}`,

            leads: Number(
              item.totalLeads || 0
            ).toLocaleString("en-IN"),

            clicks: Number(
              item.totalClicks || 0
            ).toLocaleString("en-IN"),

            impressions: Number(
              item.totalImpressions || 0
            ).toLocaleString("en-IN"),

            conversion: `${Number(
              item.conversionRate || 0
            ).toFixed(2)}%`,

            duePayment: `₹${Number(
              item.totalDuePayment || 0
            ).toLocaleString("en-IN")}`,
          };
        }
      );

    setClients(formattedClients);
  }, [dashboardClientPerformance]);

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <IndividualClientPerformanceSkeleton />;
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
  className={`${poppins.className} w-full min-w-0 px-0 pb-1 pt-1`}
>
      <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-300 hover:border-indigo-200 hover:shadow-[0_8px_24px_rgba(46,49,146,0.07)]">

        {/* =================================================
            TOP ACCENT
        ================================================= */}

        <div className="absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#2E3192] to-indigo-400 transition-transform duration-300 group-hover:scale-x-100" />

        {/* =================================================
            DECORATIVE BACKGROUND
        ================================================= */}

        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-50/60 blur-2xl" />

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5 lg:px-6">

          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2E3192] to-indigo-500 text-white shadow-md shadow-indigo-200/60">
              <Users size={19} strokeWidth={2.2} />
            </div>

            <div className="min-w-0">
              <h2 className="text-[15px] font-bold tracking-tight text-slate-800 sm:text-base">
                Individual Client Performance
              </h2>

              <p className="mt-0.5 text-[11px] font-medium text-slate-400 sm:text-xs">
                Performance totals and outstanding payment balance for each client.
              </p>
            </div>
          </div>

          {/* Client Count */}

          <div className="flex shrink-0 items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2">
            <Users size={14} className="text-[#2E3192]" />

            <span className="text-[11px] font-semibold text-[#2E3192]">
              {clients.length} Clients
            </span>
          </div>
        </div>

        {/* =================================================
            DESKTOP / TABLET
        ================================================= */}

<div className="relative hidden px-3 pb-4 pt-3 sm:block sm:px-4 sm:pb-4">

          <div className="max-h-[420px] overflow-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-300 hover:scrollbar-thumb-slate-400">

            {clients.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="min-w-[1000px]">

                {/* TABLE HEADER */}

                <div className="sticky top-0 z-10 grid grid-cols-[2.2fr_repeat(6,1fr)] items-center gap-6 rounded-xl border border-slate-100 bg-slate-50/95 px-3 py-3 backdrop-blur-sm">

                  <p className="text-[10px] font-bold uppercase tracking-[0.7px] text-slate-400">
                    Client
                  </p>

                  {[
                    "Ad Spend",
                    "Leads",
                    "Clicks",
                    "Impressions",
                    "Conversion",
                    "Due Payment",
                  ].map((heading) => (
                    <p
                      key={heading}
                      className="text-[10px] font-bold uppercase tracking-[0.5px] text-slate-400"
                    >
                      {heading}
                    </p>
                  ))}
                </div>

                {/* TABLE ROWS */}

                <div className="mt-2 space-y-1.5">

                  {clients.map((client) => (
                    <div
                      key={client.id}
                      className="grid grid-cols-[2.2fr_repeat(6,1fr)] items-center gap-6 rounded-xl border border-transparent px-3 py-3.5 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/30"
                    >

                      {/* CLIENT */}

                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-indigo-100/70 text-xs font-bold text-[#2E3192]">
                          {client.initials}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-slate-800">
                            {client.name}
                          </p>

                          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">
                            {client.email || "No email available"}
                          </p>
                        </div>
                      </div>

                      {/* AD SPEND */}

                      <TableMetric
                        value={client.adSpend}
                        icon={Wallet}
                        color="text-blue-600"
                      />

                      {/* LEADS */}

                      <TableMetric
                        value={client.leads}
                        icon={Target}
                        color="text-emerald-600"
                      />

                      {/* CLICKS */}

                      <TableMetric
                        value={client.clicks}
                        icon={MousePointerClick}
                        color="text-amber-600"
                      />

                      {/* IMPRESSIONS */}

                      <TableMetric
                        value={client.impressions}
                        icon={Eye}
                        color="text-violet-600"
                      />

                      {/* CONVERSION */}

                      <TableMetric
                        value={client.conversion}
                        icon={Percent}
                        color="text-indigo-600"
                      />

                      {/* DUE PAYMENT */}

                      <TableMetric
                        value={client.duePayment}
                        icon={CreditCard}
                        color="text-rose-600"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* =================================================
            MOBILE
        ================================================= */}

<div className="relative px-3 pb-4 pt-3 sm:hidden">

          <div className="max-h-[500px] space-y-3 overflow-y-auto pr-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-300">

            {clients.length === 0 ? (
              <EmptyState />
            ) : (
              clients.map((client) => (
                <div
                  key={client.id}
                  className="rounded-xl border border-slate-100 bg-white p-3.5 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20 hover:shadow-sm"
                >

                  {/* CLIENT HEADER */}

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-indigo-100/70 text-xs font-bold text-[#2E3192]">
                      {client.initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-slate-800">
                        {client.name}
                      </p>

                      <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">
                        {client.email || "No email available"}
                      </p>
                    </div>
                  </div>

                  {/* DIVIDER */}

                  <div className="my-3 border-t border-slate-100" />

                  {/* METRICS */}

                  <div className="grid grid-cols-2 gap-3">

                    <MobileMetric
                      label="Ad Spend"
                      value={client.adSpend}
                      icon={Wallet}
                      color="text-blue-600"
                      bg="bg-blue-50"
                    />

                    <MobileMetric
                      label="Leads"
                      value={client.leads}
                      icon={Target}
                      color="text-emerald-600"
                      bg="bg-emerald-50"
                    />

                    <MobileMetric
                      label="Clicks"
                      value={client.clicks}
                      icon={MousePointerClick}
                      color="text-amber-600"
                      bg="bg-amber-50"
                    />

                    <MobileMetric
                      label="Impressions"
                      value={client.impressions}
                      icon={Eye}
                      color="text-violet-600"
                      bg="bg-violet-50"
                    />

                    <MobileMetric
                      label="Conversion"
                      value={client.conversion}
                      icon={Percent}
                      color="text-indigo-600"
                      bg="bg-indigo-50"
                    />

                    <MobileMetric
                      label="Due Payment"
                      value={client.duePayment}
                      icon={CreditCard}
                      color="text-rose-600"
                      bg="bg-rose-50"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="relative flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5 lg:px-6">
          <span className="text-[10px] font-medium text-slate-400 sm:text-[11px]">
            Client performance records
          </span>

          <span className="text-[10px] font-semibold text-slate-500 sm:text-[11px]">
            {clients.length} Records
          </span>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   TABLE METRIC
========================================================= */

interface TableMetricProps {
  value: string;
  icon: typeof Wallet;
  color: string;
}

function TableMetric({
  value,
  icon: Icon,
  color,
}: TableMetricProps) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <Icon size={13} className={color} strokeWidth={2.2} />

        <p
          className="truncate text-[12px] font-bold text-slate-700"
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   MOBILE METRIC
========================================================= */

interface MobileMetricProps {
  label: string;
  value: string;
  icon: typeof Wallet;
  color: string;
  bg: string;
}

function MobileMetric({
  label,
  value,
  icon: Icon,
  color,
  bg,
}: MobileMetricProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50/60 p-2.5">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bg} ${color}`}
      >
        <Icon size={15} strokeWidth={2.1} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-medium text-slate-400">
          {label}
        </p>

        <p
          className="mt-0.5 truncate text-[12px] font-bold text-slate-800"
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState() {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
        <Users size={22} />
      </div>

      <p className="text-sm font-semibold text-slate-600">
        No client performance data found
      </p>

      <p className="mt-1 text-xs text-slate-400">
        Client performance records will appear here.
      </p>
    </div>
  );
}
