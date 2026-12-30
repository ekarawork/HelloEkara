
"use client";

import type { ReactNode } from "react";

import {
  CalendarDays,
  User,
  BriefcaseBusiness,
  Wallet,
  Eye,
  MousePointerClick,
  Users,
  Pencil,
  Database,
  Clock3,
  FileText,
} from "lucide-react";

import { Poppins } from "next/font/google";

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

interface ClientPerformanceDetailsProps {
  performance: ClientPerformance;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientPerformanceDetails({
  performance,
}: ClientPerformanceDetailsProps) {
  const clientName =
    performance.client?.name?.trim() || "Unknown Client";

  const serviceName =
    performance.clientService?.service_name || "Unknown Service";

  /* =======================================================
     FORMAT DATE
  ======================================================= */

  const formatDate = (
    date: string | null | undefined
  ): string => {
    if (!date) return "Not available";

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
     FORMAT NUMBER
  ======================================================= */

  const formatNumber = (
    value: number | string | null | undefined
  ): string => {
    const number = Number(value || 0);

    if (!Number.isFinite(number)) return "0";

    return number.toLocaleString("en-IN");
  };

  /* =======================================================
     FORMAT CURRENCY
  ======================================================= */

  const formatCurrency = (
    value: number | string | null | undefined
  ): string => {
    const number = Number(value || 0);

    if (!Number.isFinite(number)) return "₹0";

    return `₹${number.toLocaleString("en-IN")}`;
  };

  /* =======================================================
     SERVICE LABEL
  ======================================================= */

  const getServiceLabel = (service: string): string => {
    switch (service) {
      case "META_ADS":
        return "Meta Ads";

      case "GOOGLE_ADS":
        return "Google Ads";

      case "WEBSITE_SALES":
        return "Website Sales";

      case "ORGANIC_SOCIAL":
        return "Organic Social";

      default:
        return service;
    }
  };

  /* =======================================================
     CLIENT INITIALS
  ======================================================= */

  const getClientInitials = (): string => {
    const words = clientName
      .split(/\s+/)
      .filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return clientName.slice(0, 2).toUpperCase();
  };

  /* =======================================================
     CREATED / UPDATED BY
  ======================================================= */

  const createdByName = [
    performance.createdBy?.first_name,
    performance.createdBy?.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  const updatedByName = [
    performance.updatedBy?.first_name,
    performance.updatedBy?.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`
        ${poppins.className}
        box-border
        w-full min-w-0 max-w-full
        space-y-5
        overflow-x-clip
      `}
    >

      {/* =====================================================
          CLIENT PROFILE HEADER
      ===================================================== */}

      <div
        className="
          relative box-border
          w-full min-w-0 max-w-full
          overflow-hidden
          rounded-2xl
          border border-indigo-100
          bg-gradient-to-br
          from-indigo-50/80 via-white to-blue-50/60
          p-3
          sm:p-5
        "
      >

        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative flex w-full min-w-0 items-center gap-2.5 sm:gap-3">

          {/* AVATAR */}

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-sm font-bold text-[#2E3192] shadow-sm sm:h-14 sm:w-14">
            {getClientInitials()}
          </div>

          {/* CLIENT DETAILS */}

          <div className="min-w-0 flex-1">

            <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
              {clientName}
            </h3>

            <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">

              <span className="break-words text-[10px] font-medium text-slate-500 sm:text-[11px]">
                {getServiceLabel(serviceName)}
              </span>

              <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />

              <span className="text-[10px] font-medium text-[#2E3192]">
                Client Performance
              </span>

            </div>

          </div>

          {/* HEADER ICON */}

          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm sm:flex">
            <FileText size={19} strokeWidth={1.8} />
          </div>

        </div>

      </div>

      {/* =====================================================
          PERFORMANCE INFORMATION
      ===================================================== */}

      <DetailSection
        title="Performance Information"
        icon={<Database size={16} />}
      >

        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<User size={16} />}
            label="Client"
            value={clientName}
          />

          <DetailItem
            icon={<BriefcaseBusiness size={16} />}
            label="Service"
            value={getServiceLabel(serviceName)}
          />

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="Performance Date"
            value={formatDate(performance.performance_date)}
          />

          <DetailItem
            icon={<Database size={16} />}
            label="Performance ID"
            value={performance.uuid || "Not available"}
          />

        </div>

      </DetailSection>

      {/* =====================================================
          PERFORMANCE METRICS
      ===================================================== */}

      <DetailSection
        title="Performance Metrics"
        icon={<MousePointerClick size={16} />}
      >

        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <MetricCard
            icon={<Wallet size={17} />}
            label="Daily Spend"
            value={formatCurrency(performance.daily_spend)}
            iconColor="text-emerald-600"
            iconBg="bg-emerald-50"
          />

          <MetricCard
            icon={<Eye size={17} />}
            label="Impressions"
            value={formatNumber(performance.impressions)}
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
          />

          <MetricCard
            icon={<MousePointerClick size={17} />}
            label="Clicks"
            value={formatNumber(performance.clicks)}
            iconColor="text-violet-600"
            iconBg="bg-violet-50"
          />

          <MetricCard
            icon={<Users size={17} />}
            label="Leads"
            value={formatNumber(performance.leads)}
            iconColor="text-amber-600"
            iconBg="bg-amber-50"
          />

          <MetricCard
            icon={<Pencil size={17} />}
            label="Edit Count"
            value={formatNumber(performance.edit_count)}
            iconColor="text-indigo-600"
            iconBg="bg-indigo-50"
          />

        </div>

      </DetailSection>

      {/* =====================================================
          SERVICE INFORMATION
      ===================================================== */}

      <DetailSection
        title="Service Information"
        icon={<BriefcaseBusiness size={16} />}
      >

        {performance.clientService ? (

          <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

            <DetailItem
              icon={<BriefcaseBusiness size={16} />}
              label="Service"
              value={getServiceLabel(
                performance.clientService.service_name
              )}
            />

            <DetailItem
              icon={<Wallet size={16} />}
              label="Monthly Budget"
              value={formatCurrency(
                performance.clientService.monthly_budget
              )}
            />

            <DetailItem
              icon={<Database size={16} />}
              label="Service ID"
              value={
                performance.clientService.uuid ||
                "Not available"
              }
            />

          </div>

        ) : (

          <div className="flex w-full min-w-0 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-3 py-8 text-center">

            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
              <BriefcaseBusiness size={19} />
            </div>

            <p className="text-xs font-medium text-slate-500">
              Service information is not available.
            </p>

          </div>

        )}

      </DetailSection>

      {/* =====================================================
          RECORD INFORMATION
      ===================================================== */}

      <DetailSection
        title="Record Information"
        icon={<Clock3 size={16} />}
      >

        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<User size={16} />}
            label="Created By"
            value={createdByName || "Unknown"}
          />

          <DetailItem
            icon={<User size={16} />}
            label="Updated By"
            value={updatedByName || "Not updated"}
          />

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="Created At"
            value={formatDate(performance.createdAt)}
          />

          <DetailItem
            icon={<Clock3 size={16} />}
            label="Updated At"
            value={formatDate(performance.updatedAt)}
          />

        </div>

      </DetailSection>

    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="w-full min-w-0 max-w-full">

      {/* SECTION HEADING */}

      <div className="mb-3 flex min-w-0 items-center gap-2">

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <h4 className="min-w-0 break-words text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600">
          {title}
        </h4>

      </div>

      {/* SECTION CONTENT */}

      <div
        className="
          box-border
          w-full min-w-0 max-w-full
          rounded-2xl
          border border-slate-200/80
          bg-white
          p-2
          shadow-[0_2px_10px_rgba(15,23,42,0.025)]
          transition-all duration-200
          hover:border-indigo-100
          sm:p-3
        "
      >
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        group box-border
        flex w-full min-w-0 max-w-full
        items-start gap-2
        overflow-hidden
        rounded-xl
        border border-transparent
        bg-slate-50/70
        px-2.5 py-3
        transition-all duration-200
        hover:border-indigo-100
        hover:bg-indigo-50/40
        sm:gap-3 sm:px-3
      "
    >

      {/* ICON */}

      {icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm transition-colors duration-200 group-hover:border-indigo-100 group-hover:text-[#2E3192]">
          {icon}
        </div>
      )}

      {/* CONTENT */}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-medium text-slate-400">
          {label}
        </p>

        <p
          title={value}
          className="
            mt-1
            text-xs font-semibold leading-5
            text-slate-700
            [overflow-wrap:anywhere]
          "
        >
          {value}
        </p>

      </div>

    </div>
  );
}

/* =========================================================
   METRIC CARD
========================================================= */

function MetricCard({
  icon,
  label,
  value,
  iconColor,
  iconBg,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  iconColor: string;
  iconBg: string;
}) {
  return (
    <div
      className="
        group box-border
        w-full min-w-0 max-w-full
        overflow-hidden
        rounded-xl
        border border-slate-200/80
        bg-white
        p-3
        transition-all duration-200
        hover:-translate-y-0.5
        hover:border-indigo-100
        hover:shadow-[0_5px_16px_rgba(46,49,146,0.07)]
        sm:p-3.5
      "
    >

      {/* ICON + LABEL */}

      <div className="flex min-w-0 items-center gap-2">

        <div
          className={`
            flex h-8 w-8 shrink-0
            items-center justify-center
            rounded-lg
            ${iconBg} ${iconColor}
          `}
        >
          {icon}
        </div>

        <p className="min-w-0 flex-1 break-words text-[10px] font-medium text-slate-500 sm:text-[11px]">
          {label}
        </p>

      </div>

      {/* VALUE */}

      <p
        title={value}
        className="
          mt-3
          max-w-full
          break-words
          text-base font-bold tracking-tight
          text-slate-800
          sm:text-lg
        "
      >
        {value}
      </p>

      {/* BOTTOM ACCENT */}

      <div className="mt-2 h-0.5 w-7 rounded-full bg-indigo-100 transition-all duration-200 group-hover:w-12 group-hover:bg-[#2E3192]" />

    </div>
  );
}
