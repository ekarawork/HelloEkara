
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Poppins } from "next/font/google";

import {
  ArrowUpRight,
  Users,
  Wallet,
  Target,
  MousePointerClick,
  Eye,
  Percent,
  CreditCard,
  BriefcaseBusiness,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
  DashboardClient,
  DashboardClientPerformance,
  DashboardStats,
} from "@/src/types/admin/dashboard.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface ClientItem {
  id: number;
  name: string;
  email: string;
  initials: string;
  services: string[];
}

interface PerformanceItem {
  label: string;
  value: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}

interface ClientOverviewProps {
  clients: DashboardClient[];
  clientPerformance: DashboardClientPerformance[];
  stats: DashboardStats | null;
  isLoading: boolean;
}

/* =========================================================
   SKELETON
========================================================= */

function ClientOverviewSkeleton() {
  return (
<section className="w-full min-w-0 px-0 pb-4 pt-2">
<div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {[1, 2].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />

              <div className="flex-1 space-y-2">
                <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-52 animate-pulse rounded bg-slate-100" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
              {[1, 2, 3, 4, 5, 6].map((index) => (
                <div
                  key={index}
                  className="h-[82px] animate-pulse rounded-xl bg-slate-50"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function ClientOverview({
  clients: dashboardClients,
  clientPerformance: _clientPerformance,
  stats,
  isLoading,
}: ClientOverviewProps) {
  const router = useRouter();

  const [clients, setClients] = useState<ClientItem[]>([]);

  /* =========================================================
     CLIENT DATA MAPPING
  ========================================================= */

  useEffect(() => {
    const formattedClients = dashboardClients.map((client) => {
      const name = client.name || "";

      const initials =
        name
          .trim()
          .split(/\s+/)
          .map((word) => word.charAt(0))
          .slice(0, 2)
          .join("")
          .toUpperCase() || "C";

const services = (client.clientServices || []).map((service) => {
  switch (service.service_name) {
    case "META_ADS":
      return "Meta Ads";

    case "GOOGLE_ADS":
      return "Google Ads";

    case "WEBSITE_SALES":
      return "Website Sales";

    case "ORGANIC_SOCIAL":
      return "Organic Social";

    default:
      return service.service_name;
  }
});

      return {
        id: client.id,
        name,
        email: client.email || "",
        initials,
        services,
      };
    });

    setClients(formattedClients);
  }, [dashboardClients]);

  /* =========================================================
     PERFORMANCE CALCULATIONS
  ========================================================= */

  const totalLeads = Number(stats?.totalLeads || 0);
  const totalClicks = Number(stats?.totalClicks || 0);

  const conversionRate =
    totalClicks > 0
      ? ((totalLeads / totalClicks) * 100).toFixed(2)
      : "0.00";

  const performanceDetails: PerformanceItem[] = [
    {
      label: "Total Ad Spend",
      value: `₹${Number(stats?.totalAdSpend || 0).toLocaleString("en-IN")}`,
      icon: Wallet,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      label: "Total Leads",
      value: totalLeads.toLocaleString("en-IN"),
      icon: Target,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
    },
    {
      label: "Total Clicks",
      value: totalClicks.toLocaleString("en-IN"),
      icon: MousePointerClick,
      iconColor: "text-amber-600",
      iconBg: "bg-amber-50",
    },
    {
      label: "Total Impressions",
      value: Number(stats?.totalImpressions || 0).toLocaleString("en-IN"),
      icon: Eye,
      iconColor: "text-violet-600",
      iconBg: "bg-violet-50",
    },
    {
      label: "Conversion Rate",
      value: `${conversionRate}%`,
      icon: Percent,
      iconColor: "text-indigo-600",
      iconBg: "bg-indigo-50",
    },
    {
      label: "Total Due Payment",
      value: `₹${Number(stats?.totalDuePayment || 0).toLocaleString("en-IN")}`,
      icon: CreditCard,
      iconColor: "text-rose-600",
      iconBg: "bg-rose-50",
    },
  ];

  /* =========================================================
     LOADING
  ========================================================= */

  if (isLoading) {
    return <ClientOverviewSkeleton />;
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <section
  className={`${poppins.className} w-full min-w-0 px-0 pb-4 pt-2`}
>
<div className="grid grid-cols-1 gap-3 xl:grid-cols-2">

        {/* =====================================================
            CLIENT OVERVIEW
        ===================================================== */}

        <div className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-300 hover:border-indigo-200 hover:shadow-[0_8px_24px_rgba(46,49,146,0.08)]">

          {/* Top Accent */}

          <div className="absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#2E3192] to-indigo-400 transition-transform duration-300 group-hover:scale-x-100" />

          {/* Decorative Background */}

          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-indigo-50/60 blur-2xl" />

          {/* Header */}

          <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2E3192] to-indigo-500 text-white shadow-md shadow-indigo-200/60">
                <Users size={19} strokeWidth={2.2} />
              </div>

              <div className="min-w-0">
                <h2 className="text-[15px] font-bold tracking-tight text-slate-800">
                  Client Overview
                </h2>

                <p className="mt-0.5 text-[11px] font-medium text-slate-400 sm:text-xs">
                  Current accounts and enabled services
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/admin/client")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[11px] font-semibold text-[#2E3192] transition-all duration-200 hover:border-[#2E3192] hover:bg-[#2E3192] hover:text-white sm:text-xs"
            >
              View Clients
              <ArrowUpRight size={14} />
            </button>
          </div>

          {/* Client List */}

<div className="relative flex-1 p-3 sm:p-4">

            {clients.length === 0 ? (
              <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
                  <BriefcaseBusiness size={22} />
                </div>

                <p className="text-sm font-semibold text-slate-600">
                  No active clients found
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Client accounts will appear here.
                </p>
              </div>
            ) : (
              <div className="max-h-[310px] space-y-2.5 overflow-y-auto pr-1 [scrollbar-color:#c7d2fe_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-indigo-100 [&::-webkit-scrollbar-track]:bg-transparent">

                {clients.map((client) => (
                  <div
                    key={client.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-white p-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    {/* Client Info */}

                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-indigo-100/70 text-sm font-bold text-[#2E3192]">
                        {client.initials}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-slate-800">
                          {client.name}
                        </p>

                        <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">
                          {client.email}
                        </p>
                      </div>
                    </div>

                    {/* Services */}

                    <div className="flex flex-wrap gap-1.5 sm:max-w-[48%] sm:justify-end">
                      {client.services.length > 0 ? (
                        client.services.map((service, index) => (
                          <span
                            key={`${client.id}-${service}-${index}`}
                            className="rounded-md border border-indigo-100/80 bg-indigo-50/70 px-2 py-1 text-[10px] font-semibold text-indigo-700"
                          >
                            {service}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] font-medium text-slate-400">
                          No services
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}

          <div className="relative flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5">
            <span className="text-[11px] font-medium text-slate-400">
              Registered Clients
            </span>

            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-[#2E3192]">
              {clients.length}
            </span>
          </div>
        </div>

        {/* =====================================================
            PERFORMANCE DETAILS
        ===================================================== */}

        <div className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-300 hover:border-indigo-200 hover:shadow-[0_8px_24px_rgba(46,49,146,0.08)]">

          {/* Top Accent */}

          <div className="absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#2E3192] to-indigo-400 transition-transform duration-300 group-hover:scale-x-100" />

          {/* Decorative Background */}

          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-indigo-50/60 blur-2xl" />

          {/* Header */}

          <div className="relative flex items-center gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2E3192] to-indigo-500 text-white shadow-md shadow-indigo-200/60">
              <BriefcaseBusiness size={19} strokeWidth={2.2} />
            </div>

            <div className="min-w-0">
              <h2 className="text-[15px] font-bold tracking-tight text-slate-800">
                Performance Details
              </h2>

              <p className="mt-0.5 text-[11px] font-medium text-slate-400 sm:text-xs">
                Agency-wide performance from saved daily records
              </p>
            </div>
          </div>

          {/* Performance Metrics */}

<div className="relative grid flex-1 grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4">

            {performanceDetails.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="group/metric relative flex min-w-0 items-center gap-3 overflow-hidden rounded-xl border border-slate-100 bg-white px-3.5 py-3.5 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20 hover:shadow-sm"
                >
                  {/* Metric Icon */}

                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor} transition-transform duration-200 group-hover/metric:scale-105`}
                  >
                    <Icon size={19} strokeWidth={2} />
                  </div>

                  {/* Metric Details */}

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.5px] text-slate-400 sm:text-[11px]">
                      {item.label}
                    </p>

                    <p
                      className="mt-1 truncate text-[17px] font-bold tracking-tight text-slate-800 sm:text-lg"
                      title={item.value}
                    >
                      {item.value}
                    </p>
                  </div>

                  {/* Hover Accent */}

                  <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[#2E3192] to-indigo-400 transition-all duration-300 group-hover/metric:w-full" />
                </div>
              );
            })}
          </div>

          {/* Footer */}

          <div className="relative flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5">
            <span className="text-[11px] font-medium text-slate-400">
              Total Performance Metrics
            </span>

            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-[#2E3192]">
              {performanceDetails.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
