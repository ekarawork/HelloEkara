
"use client";

import {
  Plus,
  Search,
  Trash2,
  RefreshCw,
} from "lucide-react";

import {
  ClientPerformanceServiceName,
} from "@/src/types/admin/clientPerformance.types";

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
  return (
    <section className="w-full">

      {/* ========================= HEADER ========================= */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Add Daily Data
          </h1>

          <p className="mt-1.5 text-sm text-slate-500 sm:text-[15px]">
            Add and manage daily client performance records.
          </p>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex items-center gap-2">

          {/* Trash */}
          <button
            type="button"
            onClick={onTrashPerformances}
            title="Deleted performances"
            aria-label="Deleted performances"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-500 active:scale-[0.98]"
          >
            <Trash2 size={17} strokeWidth={1.8} />
          </button>

          {/* Add Daily Data */}
          <button
            type="button"
            onClick={onAddPerformance}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#27297f] hover:shadow-md active:scale-[0.98]"
          >
            <Plus size={17} strokeWidth={2} />
            <span>Add Daily Data</span>
          </button>

        </div>

      </div>

      {/* ========================= SEARCH + FILTERS ========================= */}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">

        {/* SEARCH */}
        <div className="relative w-full sm:max-w-[295px]">

          <Search
            size={17}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => {
              onSearch?.(event.target.value);
            }}
            placeholder="Search clients..."
            autoComplete="off"
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
          />

        </div>

        {/* SERVICE FILTER */}
        <div className="relative min-w-0 flex-1">

          <select
            value={service}
            onChange={(event) => {
              onServiceChange?.(
                event.target.value as ClientPerformanceServiceName | ""
              );
            }}
            className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 pr-10 text-sm font-medium text-slate-700 outline-none transition-all focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
          >
            <option value="">
              All Services
            </option>

            {services.map((serviceName) => (
              <option
                key={serviceName}
                value={serviceName}
              >
                {serviceName}
              </option>
            ))}
          </select>

          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>

        </div>

        {/* REFRESH */}
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-[#2E3192]/30 hover:bg-[#2E3192]/5 hover:text-[#2E3192] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            strokeWidth={1.8}
            className={isRefreshing ? "animate-spin" : ""}
          />

          <span>
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </span>
        </button>

      </div>

    </section>
  );
}
