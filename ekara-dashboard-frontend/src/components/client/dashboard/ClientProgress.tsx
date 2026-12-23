"use client";

import { Poppins } from "next/font/google";

import {
  TrendingUp,
} from "lucide-react";

import ClientProgressCard from "./ClientProgressCard";
import ClientProgressSkeleton from "./ClientProgressSkeleton";

import {
  ClientDashboardProgress,
} from "@/src/types/client/dashboard.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface ClientProgressProps {
  progress: ClientDashboardProgress | null;
  isLoading: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientProgress({
  progress,
  isLoading,
}: ClientProgressProps) {

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <div className={poppins.className}>
        <ClientProgressSkeleton />
      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full`}>

      {/* HEADER */}

      <div className="group relative mb-5 flex items-center gap-3">

        {/* ICON */}

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm transition-transform duration-300 group-hover:scale-105">
          <TrendingUp
            size={21}
            strokeWidth={1.9}
          />
        </div>

        {/* TITLE */}

        <div className="min-w-0">
          <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Client Progress
          </h2>

          <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
            Advertising budget usage across your active services
          </p>
        </div>

      </div>

      {/* PROGRESS CARD */}

      <ClientProgressCard
        progress={progress}
      />

    </section>
  );
}