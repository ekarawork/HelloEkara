
"use client";

import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { Poppins } from "next/font/google";

import ClientPerformanceActionMenu from "@/src/components/admin/client-performance/ClientPerformanceActionMenu";

import {
  ClientPerformance,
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

interface ClientPerformanceTableProps {
  performances: ClientPerformance[];
  onView?: (performance: ClientPerformance) => void;
  onEdit?: (performance: ClientPerformance) => void;
  onDelete?: (performance: ClientPerformance) => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientPerformanceTable({
  performances,
  onView,
  onEdit,
  onDelete,
}: ClientPerformanceTableProps) {
  const [openMenu, setOpenMenu] = useState<string | number | null>(null);

  const [menuAnchor, setMenuAnchor] =
    useState<HTMLButtonElement | null>(null);

  /* =======================================================
     CLIENT NAME
  ======================================================= */

  const getClientName = (
    performance: ClientPerformance
  ): string => {
    return performance.client?.name?.trim() || "Unnamed Client";
  };

  /* =======================================================
     CLIENT INITIALS
  ======================================================= */

  const getInitials = (
    performance: ClientPerformance
  ): string => {
    const name = getClientName(performance);
    const words = name.split(/\s+/).filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return name.slice(0, 2).toUpperCase();
  };

  /* =======================================================
     SERVICE LABEL
  ======================================================= */

  const getServiceLabel = (
    performance: ClientPerformance
  ): string => {
    switch (performance.clientService?.service_name) {
      case "META_ADS":
        return "Meta Ads";

      case "GOOGLE_ADS":
        return "Google Ads";

      case "WEBSITE_SALES":
        return "Website Sales";

      case "ORGANIC_SOCIAL":
        return "Organic Social";

      default:
        return "Unknown Service";
    }
  };

  /* =======================================================
     SERVICE COLOR
  ======================================================= */

  const getServiceClass = (
    performance: ClientPerformance
  ): string => {
    switch (performance.clientService?.service_name) {
      case "META_ADS":
        return "border-indigo-100 bg-indigo-50 text-[#2E3192]";

      case "GOOGLE_ADS":
        return "border-blue-100 bg-blue-50 text-blue-600";

      case "WEBSITE_SALES":
        return "border-emerald-100 bg-emerald-50 text-emerald-600";

      case "ORGANIC_SOCIAL":
        return "border-orange-100 bg-orange-50 text-orange-600";

      default:
        return "border-slate-200 bg-slate-100 text-slate-500";
    }
  };

  /* =======================================================
     PERFORMANCE DATE
  ======================================================= */

  const getPerformanceDate = (
    performance: ClientPerformance
  ): string => {
    if (!performance.performance_date) {
      return "-";
    }

    const date = new Date(performance.performance_date);

    if (Number.isNaN(date.getTime())) {
      return performance.performance_date;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* =======================================================
     DAILY SPEND
  ======================================================= */

  const getDailySpend = (
    performance: ClientPerformance
  ): string => {
    const spend = Number(performance.daily_spend || 0);

    return `₹${spend.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  /* =======================================================
     NUMBER FORMAT
  ======================================================= */

  const formatNumber = (
    value: number | string | null | undefined
  ): string => {
    const number = Number(value || 0);

    if (Number.isNaN(number)) {
      return "0";
    }

    return number.toLocaleString("en-IN");
  };

  /* =======================================================
     ACTION MENU
  ======================================================= */

  const handleMenuToggle = (
    performanceId: string | number,
    button: HTMLButtonElement
  ) => {
    if (openMenu === performanceId) {
      setOpenMenu(null);
      setMenuAnchor(null);
      return;
    }

    setOpenMenu(performanceId);
    setMenuAnchor(button);
  };

  const handleMenuClose = () => {
    setOpenMenu(null);
    setMenuAnchor(null);
  };

  const handleAction = (
    callback: ((performance: ClientPerformance) => void) | undefined,
    performance: ClientPerformance
  ) => {
    handleMenuClose();
    callback?.(performance);
  };

  /* =======================================================
     ACTION MENU RENDER
  ======================================================= */

  const renderActionMenu = (
    performance: ClientPerformance
  ) => {
    const performanceId =
      performance.uuid || performance.id;

    if (openMenu !== performanceId) {
      return null;
    }

    return (
      <ClientPerformanceActionMenu
        performance={performance}
        onView={(item) => handleAction(onView, item)}
        onEdit={(item) => handleAction(onEdit, item)}
        onDelete={(item) => handleAction(onDelete, item)}
        onClose={handleMenuClose}
        anchorElement={menuAnchor}
      />
    );
  };

  /* =======================================================
     ACTION BUTTON
  ======================================================= */

  const renderActionButton = (
    performance: ClientPerformance
  ) => {
    const performanceId =
      performance.uuid || performance.id;

    const clientName = getClientName(performance);

    return (
      <button
        type="button"
        onClick={(event) =>
          handleMenuToggle(
            performanceId,
            event.currentTarget
          )
        }
        aria-label={`Actions for ${clientName}`}
        aria-expanded={openMenu === performanceId}
        className={[
          "flex h-9 w-9 items-center justify-center rounded-xl",
          "border transition-all duration-200",
          openMenu === performanceId
            ? "border-indigo-200 bg-indigo-50 text-[#2E3192] shadow-sm"
            : "border-transparent text-slate-400 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-700",
        ].join(" ")}
      >
        <Ellipsis size={19} strokeWidth={1.8} />
      </button>
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} mt-5 w-full`}>

      <div className="group relative w-full overflow-visible rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_10px_30px_rgba(46,49,146,0.06)]">

        {/* TOP ACCENT */}

        <div className="absolute left-0 top-0 z-10 h-[3px] w-full origin-left scale-x-0 bg-[#2E3192] transition-transform duration-300 group-hover:scale-x-100" />

        {/* =====================================================
            DESKTOP TABLE
        ===================================================== */}

        <div className="hidden w-full overflow-x-auto lg:block">

          <table className="w-full min-w-[1000px] border-collapse text-left">

            {/* TABLE HEADER */}

            <thead>
              <tr className="border-b border-indigo-100/70 bg-indigo-50/40">

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Client
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Service
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Date
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Daily Spend
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Impressions
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Clicks
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Leads
                </th>

                <th className="w-16 px-5 py-4" />

              </tr>
            </thead>

            {/* TABLE BODY */}

            <tbody>

              {performances.map((performance) => {
                const performanceId =
                  performance.uuid || performance.id;

                const clientName = getClientName(performance);
                const serviceName = getServiceLabel(performance);

                return (
                  <tr
                    key={performanceId}
                    className="group/row border-b border-slate-100/80 transition-colors duration-200 last:border-b-0 hover:bg-indigo-50/25"
                  >

                    {/* CLIENT */}

                    <td className="px-5 py-4">

                      <div className="flex min-w-0 items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[11px] font-bold text-[#2E3192] shadow-sm transition-transform duration-200 group-hover/row:scale-105">
                          {getInitials(performance)}
                        </div>

                        <div className="min-w-0">

                          <p className="max-w-[180px] truncate text-xs font-semibold text-slate-800">
                            {clientName}
                          </p>

                          <p className="mt-1 text-[10px] font-medium text-slate-400">
                            Client Performance
                          </p>

                        </div>

                      </div>

                    </td>

                    {/* SERVICE */}

                    <td className="px-5 py-4">

                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getServiceClass(
                          performance
                        )}`}
                      >
                        {serviceName}
                      </span>

                    </td>

                    {/* DATE */}

                    <td className="px-5 py-4">

                      <span className="whitespace-nowrap text-xs font-medium text-slate-600">
                        {getPerformanceDate(performance)}
                      </span>

                    </td>

                    {/* DAILY SPEND */}

                    <td className="px-5 py-4">

                      <span className="whitespace-nowrap text-xs font-semibold text-slate-700">
                        {getDailySpend(performance)}
                      </span>

                    </td>

                    {/* IMPRESSIONS */}

                    <td className="px-5 py-4">

                      <span className="text-xs font-medium tabular-nums text-slate-600">
                        {formatNumber(performance.impressions)}
                      </span>

                    </td>

                    {/* CLICKS */}

                    <td className="px-5 py-4">

                      <span className="text-xs font-medium tabular-nums text-slate-600">
                        {formatNumber(performance.clicks)}
                      </span>

                    </td>

                    {/* LEADS */}

                    <td className="px-5 py-4">

                      <span className="inline-flex min-w-9 items-center justify-center rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-bold tabular-nums text-[#2E3192]">
                        {formatNumber(performance.leads)}
                      </span>

                    </td>

                    {/* ACTIONS */}

                    <td className="relative px-5 py-4">

                      <div className="flex justify-end">
                        {renderActionButton(performance)}
                      </div>

                      {renderActionMenu(performance)}

                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </div>

        {/* =====================================================
            MOBILE / TABLET CARDS
        ===================================================== */}

        <div className="divide-y divide-slate-100 lg:hidden">

          {performances.map((performance) => {
            const performanceId =
              performance.uuid || performance.id;

            const clientName = getClientName(performance);
            const serviceName = getServiceLabel(performance);

            return (
              <div
                key={performanceId}
                className="relative p-4 transition-colors duration-200 hover:bg-indigo-50/20 sm:p-5"
              >

                {/* CARD TOP */}

                <div className="flex items-start justify-between gap-3">

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-xs font-bold text-[#2E3192] shadow-sm">
                      {getInitials(performance)}
                    </div>

                    <div className="min-w-0">

                      <p className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                        {clientName}
                      </p>

                      <p className="mt-1 text-[10px] font-medium text-slate-400 sm:text-xs">
                        {getPerformanceDate(performance)}
                      </p>

                    </div>

                  </div>

                  {/* ACTIONS */}

                  <div className="relative shrink-0">

                    {renderActionButton(performance)}

                    {renderActionMenu(performance)}

                  </div>

                </div>

                {/* SERVICE */}

                <div className="mt-4">

                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                    Service
                  </p>

                  <div className="mt-2">

                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getServiceClass(
                        performance
                      )}`}
                    >
                      {serviceName}
                    </span>

                  </div>

                </div>

                {/* PERFORMANCE DETAILS */}

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">

                  {/* DAILY SPEND */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Daily Spend
                    </p>

                    <p className="mt-2 text-xs font-bold text-slate-700">
                      {getDailySpend(performance)}
                    </p>

                  </div>

                  {/* IMPRESSIONS */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Impressions
                    </p>

                    <p className="mt-2 text-xs font-bold tabular-nums text-slate-700">
                      {formatNumber(performance.impressions)}
                    </p>

                  </div>

                  {/* CLICKS */}

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Clicks
                    </p>

                    <p className="mt-2 text-xs font-bold tabular-nums text-slate-700">
                      {formatNumber(performance.clicks)}
                    </p>

                  </div>

                  {/* LEADS */}

                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-indigo-400">
                      Leads
                    </p>

                    <p className="mt-2 text-xs font-bold tabular-nums text-[#2E3192]">
                      {formatNumber(performance.leads)}
                    </p>

                  </div>

                </div>

              </div>
            );
          })}

        </div>

        {/* =====================================================
            EMPTY STATE
        ===================================================== */}

        {performances.length === 0 && (

          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">

            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
              <Ellipsis size={22} />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              No performance data found
            </p>

            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
              Try changing your search or service filter.
            </p>

          </div>

        )}

      </div>

    </section>
  );
}
