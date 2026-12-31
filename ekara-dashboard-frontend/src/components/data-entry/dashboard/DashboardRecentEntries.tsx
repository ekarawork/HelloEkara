"use client";

import {
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Eye,
  MousePointerClick,
  Target,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import { Poppins } from "next/font/google";

import {
  DataEntryDashboardRecentEntry,
} from "@/src/types/dataEntry/dashboard.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

/* =========================================================
   PROPS
========================================================= */

interface DashboardRecentEntriesProps {
  entries: DataEntryDashboardRecentEntry[];
  isLoading: boolean;
  onViewAll?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DashboardRecentEntries({
  entries,
  isLoading,
  onViewAll,
}: DashboardRecentEntriesProps) {

  /* =======================================================
     FORMAT DATE
  ======================================================= */

  const formatDate = (date: string): string => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* =======================================================
     FORMAT CURRENCY
  ======================================================= */

  const formatCurrency = (value: number): string => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

  /* =======================================================
     FORMAT NUMBER
  ======================================================= */

  const formatNumber = (value: number): string => {
    return Number(value || 0).toLocaleString("en-IN");
  };

  /* =======================================================
     CLIENT INITIALS
  ======================================================= */

  const getClientInitials = (name?: string): string => {
    if (!name) return "CL";

    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return name.slice(0, 2).toUpperCase();
  };

  /* =======================================================
     CLIENT AVATAR
  ======================================================= */

  const ClientAvatar = ({
    name,
    profilePhoto,
    size = 36,
  }: {
    name?: string;
    profilePhoto?: string | null;
    size?: number;
  }) => (
    <div
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-indigo-100 bg-indigo-50 text-xs font-bold text-[#2E3192]"
      style={{
        width: size,
        height: size,
      }}
    >
      {profilePhoto ? (
        <Image
          src={profilePhoto}
          alt={name || "Client"}
          width={size}
          height={size}
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : (
        getClientInitials(name)
      )}
    </div>
  );

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <section
        className={`${poppins.className} h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]`}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-200" />

          <div className="space-y-2">
            <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-44 animate-pulse rounded bg-slate-100" />
          </div>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-xl border border-slate-100 p-3"
            >
              <div className="mb-3 h-3 w-32 rounded bg-slate-200" />

              <div className="grid grid-cols-2 gap-3">
                <div className="h-8 rounded-lg bg-slate-100" />
                <div className="h-8 rounded-lg bg-slate-100" />
                <div className="h-8 rounded-lg bg-slate-100" />
                <div className="h-8 rounded-lg bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  /* =======================================================
     METRIC ITEM
  ======================================================= */

  const metrics = [
    {
      label: "Ad Spend",
      icon: Wallet,
      color: "text-blue-600",
      bg: "bg-blue-50",
      getValue: (entry: DataEntryDashboardRecentEntry) =>
        formatCurrency(entry.daily_spend),
    },
    {
      label: "Impressions",
      icon: Eye,
      color: "text-violet-600",
      bg: "bg-violet-50",
      getValue: (entry: DataEntryDashboardRecentEntry) =>
        formatNumber(entry.impressions),
    },
    {
      label: "Clicks",
      icon: MousePointerClick,
      color: "text-amber-600",
      bg: "bg-amber-50",
      getValue: (entry: DataEntryDashboardRecentEntry) =>
        formatNumber(entry.clicks),
    },
    {
      label: "Leads",
      icon: Target,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      getValue: (entry: DataEntryDashboardRecentEntry) =>
        formatNumber(entry.leads),
    },
  ];

  /* =======================================================
     HEADER
  ======================================================= */

  const Header = () => (
    <div className="relative flex flex-wrap items-center justify-between gap-3 overflow-hidden border-b border-slate-100 px-4 py-4 sm:px-5">
      <div className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full bg-indigo-50/70 blur-2xl" />

      <div className="relative flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
          <ClipboardList size={19} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Recent Entries
          </h3>

          <p className="mt-0.5 text-[10px] leading-4 text-slate-500 sm:text-xs">
            Your latest daily performance records
          </p>
        </div>
      </div>

      {entries.length > 0 && onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="relative inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[10px] font-semibold text-[#2E3192] transition-all duration-200 hover:border-indigo-200 hover:bg-[#2E3192] hover:text-white active:scale-95 sm:text-xs"
        >
          View all
          <ArrowUpRight size={14} />
        </button>
      )}
    </div>
  );

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (entries.length === 0) {
    return (
      <section
        className={`${poppins.className} flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]`}
      >
        <Header />

        <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
            <ClipboardList size={25} strokeWidth={1.6} />
          </div>

          <h4 className="text-sm font-bold text-slate-800">
            No entries found
          </h4>

          <p className="mt-1.5 max-w-xs text-[11px] leading-5 text-slate-500">
            Your recent daily performance entries will appear here once you
            start adding data.
          </p>
        </div>
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_28px_rgba(15,23,42,0.07)]`}
    >
      <Header />

      {/* ===================================================
          MOBILE + TABLET + SMALL LAPTOP CARDS
      =================================================== */}

      <div className="flex flex-1 flex-col gap-2.5 p-3 sm:gap-3 sm:p-4 xl:hidden">
        {entries.map((entry) => (
          <div
            key={entry.uuid}
            className="rounded-xl border border-slate-100 bg-white p-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20 sm:p-3.5"
          >
            {/* Client and Date */}

            <div className="flex min-w-0 items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <ClientAvatar
                  name={entry.client?.name}
                  profilePhoto={entry.client?.profile_photo}
                  size={36}
                />

                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                    {entry.client?.name || "Unknown Client"}
                  </p>

                  <p className="mt-0.5 truncate text-[10px] font-medium text-slate-500">
                    {entry.clientService?.service_name || "No Service"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1 text-[9px] font-medium text-slate-500 sm:text-[10px]">
                <CalendarDays size={12} className="text-indigo-400" />
                {formatDate(entry.performance_date)}
              </div>
            </div>

            {/* Metrics */}

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                  <div
                    key={metric.label}
                    className="min-w-0 rounded-lg bg-slate-50 px-2 py-2 sm:px-2.5"
                  >
                    <div className="flex items-center gap-1.5">
                      <Icon
                        size={12}
                        className={`shrink-0 ${metric.color}`}
                      />

                      <span className="truncate text-[9px] font-medium text-slate-500">
                        {metric.label}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-[11px] font-bold text-slate-800 sm:text-xs">
                      {metric.getValue(entry)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* ===================================================
          LARGE DESKTOP TABLE
      =================================================== */}

      <div className="hidden flex-1 overflow-x-auto xl:block">
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="w-[25%] px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Client / Service
              </th>

              <th className="w-[17%] px-2 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Date
              </th>

              <th className="w-[14%] px-2 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Ad Spend
              </th>

              <th className="w-[18%] px-2 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Impressions
              </th>

              <th className="w-[13%] px-2 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Clicks
              </th>

              <th className="w-[13%] px-2 py-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                Leads
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => (
              <tr
                key={entry.uuid}
                className="group/row transition-colors duration-200 hover:bg-indigo-50/30"
              >
                {/* Client / Service */}

                <td className="px-3 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <ClientAvatar
                      name={entry.client?.name}
                      profilePhoto={entry.client?.profile_photo}
                      size={36}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {entry.client?.name || "Unknown Client"}
                      </p>

                      <p className="mt-0.5 truncate text-[10px] text-slate-500">
                        {entry.clientService?.service_name || "No Service"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Date */}

                <td className="whitespace-nowrap px-2 py-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <CalendarDays size={14} className="shrink-0 text-indigo-400" />
                    {formatDate(entry.performance_date)}
                  </div>
                </td>

                {/* Ad Spend */}

                <td className="whitespace-nowrap px-2 py-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    <Wallet size={14} className="shrink-0 text-blue-500" />
                    {formatCurrency(entry.daily_spend)}
                  </div>
                </td>

                {/* Impressions */}

                <td className="whitespace-nowrap px-2 py-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <Eye size={14} className="shrink-0 text-violet-500" />
                    {formatNumber(entry.impressions)}
                  </div>
                </td>

                {/* Clicks */}

                <td className="whitespace-nowrap px-2 py-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <MousePointerClick size={14} className="shrink-0 text-amber-500" />
                    {formatNumber(entry.clicks)}
                  </div>
                </td>

                {/* Leads */}

                <td className="whitespace-nowrap px-2 py-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                    <Target size={14} className="shrink-0 text-emerald-500" />
                    {formatNumber(entry.leads)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}