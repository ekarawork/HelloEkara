"use client";

import { useState } from "react";

import {
  Plus,
  Search,
  Trash2,
  RefreshCw,
  ChevronDown,
  Check,
  ClipboardList,
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  ClientPerformanceServiceName,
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

interface DataEntryDailySearchProps {
  search: string;
  service: string;
  services: ClientPerformanceServiceName[];
  isRefreshing?: boolean;

  onAddPerformance?: () => void;
  onTrashPerformances?: () => void;
  onSearch?: (value: string) => void;
  onServiceChange?: (
    value: ClientPerformanceServiceName | ""
  ) => void;
  onRefresh?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DataEntryDailySearch({
  search,
  service,
  services,
  isRefreshing = false,
  onAddPerformance,
  onTrashPerformances,
  onSearch,
  onServiceChange,
  onRefresh,
}: DataEntryDailySearchProps) {
  const [isServiceOpen, setIsServiceOpen] = useState(false);

  const serviceOptions = [
    {
      label: "All Services",
      value: "",
    },
    ...services.map((serviceName) => ({
      label: serviceName,
      value: serviceName,
    })),
  ];

  const selectedService =
    serviceOptions.find((option) => option.value === service)?.label ||
    "All Services";

  const handleServiceSelect = (
    value: ClientPerformanceServiceName | ""
  ) => {
    onServiceChange?.(value);
    setIsServiceOpen(false);
  };

  return (
    <section className={`${poppins.className} w-full`}>
      {/* =====================================================
          HEADER
      ===================================================== */}

<div className="relative z-20 overflow-visible rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_10px_30px_rgba(46,49,146,0.05)] sm:p-5 lg:p-6">

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-indigo-50/70 blur-3xl" />

        {/* TOP ACCENT */}

        <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* HEADER CONTENT */}

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          {/* TITLE */}

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
              <ClipboardList size={21} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl lg:text-2xl">
                Add Daily Data
              </h1>

              <p className="mt-1 text-[10px] leading-5 text-slate-500 sm:text-xs sm:text-sm">
                Add and manage daily client performance records.
              </p>
            </div>

          </div>

          {/* ACTION BUTTONS */}

          <div className="flex items-center gap-2">

            {/* TRASH */}

            <button
              type="button"
              onClick={onTrashPerformances}
              title="Deleted performances"
              aria-label="Deleted performances"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-500 hover:shadow-md active:scale-95"
            >
              <Trash2 size={17} strokeWidth={1.8} />
            </button>

            {/* ADD DAILY DATA */}

            <button
              type="button"
              onClick={onAddPerformance}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4145ad] px-3.5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:scale-95 sm:px-4 sm:text-sm"
            >
              <Plus size={17} strokeWidth={2.2} />
              <span>Add Daily Data</span>
            </button>

          </div>
        </div>

        {/* =====================================================
            SEARCH + FILTERS
        ===================================================== */}

        <div className="relative mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]">

          {/* SEARCH */}

          <div className="group/search relative min-w-0">

            <Search
              size={17}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within/search:text-[#2E3192]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => {
                onSearch?.(event.target.value);
              }}
              placeholder="Search clients..."
              autoComplete="off"
              aria-label="Search clients"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 text-xs font-medium text-slate-700 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 sm:text-sm"
            />

          </div>

          {/* =================================================
              CUSTOM SERVICE DROPDOWN
          ================================================= */}

          <div className="relative min-w-0">

            {/* DROPDOWN TRIGGER */}

            <button
              type="button"
              onClick={() => setIsServiceOpen((prev) => !prev)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setIsServiceOpen(false);
                }
              }}
              aria-label="Filter by service"
              aria-haspopup="listbox"
              aria-expanded={isServiceOpen}
              className={`
                flex
                h-11
                w-full
                items-center
                justify-between
                gap-3
                rounded-xl
                border
                bg-slate-50/50
                px-4
                text-left
                text-xs
                font-semibold
                outline-none
                transition-all
                duration-200
                sm:text-sm
                ${
                  isServiceOpen
                    ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                    : "border-slate-200 hover:border-slate-300"
                }
              `}
            >

              <span className="truncate text-slate-600">
                {selectedService}
              </span>

              <ChevronDown
                size={17}
                strokeWidth={1.8}
                className={`
                  shrink-0
                  text-slate-400
                  transition-transform
                  duration-200
                  ${isServiceOpen ? "rotate-180 text-[#2E3192]" : ""}
                `}
              />

            </button>

            {/* DROPDOWN OPTIONS */}

            {isServiceOpen && (
              <>
                {/* OUTSIDE CLICK AREA */}

                <button
                  type="button"
                  aria-label="Close service dropdown"
                  onClick={() => setIsServiceOpen(false)}
                  className="fixed inset-0 z-30 cursor-default"
                />

                {/* OPTIONS PANEL */}

                <div
                  role="listbox"
                  aria-label="Service options"
                  className="
                    absolute
                    left-0
                    top-[calc(100%+10px)]
                    z-[100]
                    max-h-[320px]
                    w-full
                    min-w-[220px]
                    overflow-y-auto
                    rounded-[22px]
                    border
                    border-slate-200/90
                    bg-white
                    p-2.5
                    shadow-[0_18px_55px_rgba(15,23,42,0.16)]
                    ring-1
                    ring-black/[0.02]
                    animate-in
                    fade-in
                    slide-in-from-top-2
                    duration-200
                  "
                >

                  {serviceOptions.map((option) => {
                    const isSelected = option.value === service;

                    return (
                      <button
                        key={option.value || "all-services"}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() =>
                          handleServiceSelect(
                            option.value as ClientPerformanceServiceName | ""
                          )
                        }
                        className={`
                          flex
                          min-h-[52px]
                          w-full
                          items-center
                          gap-3
                          rounded-xl
                          px-4
                          text-left
                          text-sm
                          font-semibold
                          transition-all
                          duration-150
                          sm:min-h-[56px]
                          sm:px-5
                          sm:text-[15px]
                          ${
                            isSelected
                              ? "bg-indigo-50/80 text-[#2E3192]"
                              : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                          }
                        `}
                      >

                        {/* SELECTED CHECK */}

                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                          {isSelected && (
                            <Check
                              size={19}
                              strokeWidth={3}
                              className="text-[#2E3192]"
                            />
                          )}
                        </span>

                        {/* OPTION LABEL */}

                        <span className="min-w-0 flex-1 truncate">
                          {option.label}
                        </span>

                      </button>
                    );
                  })}

                </div>
              </>
            )}

          </div>

          {/* REFRESH */}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 text-xs font-semibold text-[#2E3192] transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-sm active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >

            <RefreshCw
              size={16}
              strokeWidth={1.9}
              className={isRefreshing ? "animate-spin" : ""}
            />

            <span>
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </span>

          </button>

        </div>

      </div>

    </section>
  );
}