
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

import {
  DataEntryDashboardRecentEntry,
} from "@/src/types/dataEntry/dashboard.types";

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
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <section className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div className="space-y-2">
            <div className="h-5 w-40 animate-pulse rounded bg-zinc-200" />
            <div className="h-3 w-56 animate-pulse rounded bg-zinc-200" />
          </div>

          <div className="h-8 w-20 animate-pulse rounded-lg bg-zinc-200" />
        </div>

        <div className="space-y-4 p-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex animate-pulse items-center gap-4"
            >
              <div className="h-10 w-10 shrink-0 rounded-xl bg-zinc-200" />

              <div className="flex-1 space-y-2">
                <div className="h-4 w-36 rounded bg-zinc-200" />
                <div className="h-3 w-24 rounded bg-zinc-200" />
              </div>

              <div className="hidden h-4 w-16 rounded bg-zinc-200 sm:block" />
              <div className="hidden h-4 w-16 rounded bg-zinc-200 md:block" />
              <div className="h-4 w-12 rounded bg-zinc-200" />
            </div>
          ))}
        </div>

      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E3A8A]">
            <ClipboardList size={20} strokeWidth={1.8} />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900">
              Recent Entries
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              Your latest daily performance records
            </p>
          </div>

        </div>

        {entries.length > 0 && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A8A] transition-colors hover:text-blue-700"
          >
            View all
            <ArrowUpRight size={16} />
          </button>
        )}

      </div>

      {/* Entries */}

      {entries.length > 0 ? (

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left">

            {/* Table Header */}

            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Client / Service
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Date
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Ad Spend
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Impressions
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Clicks
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Leads
                </th>

              </tr>
            </thead>

            {/* Table Body */}

            <tbody className="divide-y divide-slate-100">

              {entries.map((entry) => (

                <tr
                  key={entry.uuid}
                  className="transition-colors hover:bg-slate-50/70"
                >

                  {/* Client / Service */}

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-3">

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1E3A8A]">
                        <ClipboardList size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="max-w-[190px] truncate text-sm font-semibold text-slate-800">
                          {entry.client?.name || "Unknown Client"}
                        </p>

                        <p className="mt-0.5 max-w-[190px] truncate text-xs text-slate-500">
                          {entry.clientService?.service_name || "No Service"}
                        </p>
                      </div>

                    </div>

                  </td>

                  {/* Date */}

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-2 whitespace-nowrap text-sm text-slate-600">
                      <CalendarDays
                        size={15}
                        className="text-slate-400"
                      />

                      {formatDate(entry.performance_date)}
                    </div>

                  </td>

                  {/* Ad Spend */}

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-slate-700">
                      <Wallet
                        size={14}
                        className="text-slate-400"
                      />

                      {formatCurrency(entry.daily_spend)}
                    </div>
                  </td>

                  {/* Impressions */}

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      <Eye
                        size={14}
                        className="text-slate-400"
                      />

                      {formatNumber(entry.impressions)}
                    </div>
                  </td>

                  {/* Clicks */}

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      <MousePointerClick
                        size={14}
                        className="text-slate-400"
                      />

                      {formatNumber(entry.clicks)}
                    </div>
                  </td>

                  {/* Leads */}

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                      <Target
                        size={14}
                        className="text-emerald-600"
                      />

                      {formatNumber(entry.leads)}
                    </div>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      ) : (

        /* Empty State */

        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">

          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <ClipboardList size={25} strokeWidth={1.7} />
          </div>

          <h4 className="text-sm font-semibold text-slate-800">
            No entries found
          </h4>

          <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
            Your recent daily performance entries will appear here once you start adding data.
          </p>

        </div>

      )}

    </section>
  );
}
