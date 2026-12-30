
"use client";

import { Poppins } from "next/font/google";

import {
  CircleCheck,
  Clock3,
} from "lucide-react";

import type {
  Payment,
} from "@/src/types/admin/payment.types";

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

interface PaymentDashboardStatsProps {
  payments: Payment[];
  isLoading?: boolean;
}

/* =========================================================
   STAT ITEM
========================================================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  count: number;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  accent: string;
}

/* =========================================================
   FORMATTERS
========================================================= */

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("en-IN").format(value);
};

const formatAmount = (value: number): string => {
  return `₹${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentDashboardStats({
  payments,
  isLoading = false,
}: PaymentDashboardStatsProps) {

  /* =======================================================
     CALCULATE STATS
  ======================================================= */

  const totalDuePayments = payments.filter(
    (payment) =>
      payment.status === "due" ||
      payment.status === "overdue"
  );

  const totalPaidPayments = payments.filter(
    (payment) =>
      payment.status === "paid"
  );

  const totalDue = totalDuePayments.reduce(
    (total, payment) =>
      total + Number(payment.amount ?? 0),
    0
  );

  const paidAmount = totalPaidPayments.reduce(
    (total, payment) =>
      total + Number(payment.amount ?? 0),
    0
  );

  /* =======================================================
     STAT ITEMS
  ======================================================= */

  const statItems: StatItem[] = [
    {
      title: "Total Due",
      value: formatAmount(totalDue),
      description: "Outstanding payment amount",
      count: totalDuePayments.length,
      icon: Clock3,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "bg-amber-500",
    },
    {
      title: "Paid",
      value: formatAmount(paidAmount),
      description: "Successfully received payments",
      count: totalPaidPayments.length,
      icon: CircleCheck,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },
  ];

  /* =======================================================
     LOADING SKELETON
  ======================================================= */

  if (isLoading) {
    return (
      <section
        className={`
          ${poppins.className}
          grid w-full min-w-0
          grid-cols-1 gap-3 sm:grid-cols-2
        `}
      >
        {[1, 2].map((item) => (
          <div
            key={item}
            className="
              relative overflow-hidden
              rounded-2xl border border-slate-200
              bg-white p-4
              shadow-[0_4px_20px_rgba(15,23,42,0.035)]
              sm:p-5
            "
          >
            {/* TOP ACCENT */}

            <div className="absolute left-0 top-0 h-[3px] w-full bg-slate-100" />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />

                <div className="mt-4 h-8 w-36 animate-pulse rounded-lg bg-slate-100" />

                <div className="mt-3 h-3 w-40 animate-pulse rounded bg-slate-100" />
              </div>

              <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-slate-100" />
            </div>

            <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-slate-200" />
            </div>
          </div>
        ))}
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`
        ${poppins.className}
        grid w-full min-w-0
        grid-cols-1 gap-3 sm:grid-cols-2
      `}
    >
      {statItems.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="
              group relative overflow-hidden
              rounded-2xl border border-slate-200
              bg-white p-4 sm:p-5
              shadow-[0_4px_20px_rgba(15,23,42,0.035)]
              transition-all duration-300
              hover:-translate-y-1
              hover:border-indigo-200
              hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]
            "
          >
            {/* TOP ACCENT */}

            <div
              className={`
                absolute left-0 top-0
                h-[3px] w-full origin-left
                scale-x-0
                transition-transform duration-300
                group-hover:scale-x-100
                ${stat.accent}
              `}
            />

            {/* BACKGROUND DECORATION */}

            <div
              className="
                pointer-events-none
                absolute -right-10 -top-10
                h-28 w-28 rounded-full
                bg-slate-100/70 blur-2xl
                transition-all duration-300
                group-hover:bg-indigo-100/60
              "
            />

            <div className="relative flex items-start justify-between gap-3">

              {/* STAT INFORMATION */}

              <div className="min-w-0 flex-1">

                <p
                  className="
                    text-[11px] font-semibold
                    uppercase tracking-[0.08em]
                    text-slate-400 sm:text-xs
                  "
                >
                  {stat.title}
                </p>

                <h3
                  className="
                    mt-3 break-words
                    text-2xl font-bold
                    tracking-tight text-slate-900
                    sm:text-[30px]
                  "
                >
                  {stat.value}
                </h3>

                <p
                  className="
                    mt-2 text-[11px] font-medium
                    leading-5 text-slate-500
                    sm:text-xs
                  "
                >
                  {stat.description}
                </p>

                {/* PAYMENT COUNT */}

                <p
                  className="
                    mt-2 text-xs font-semibold
                    text-slate-600
                  "
                >
                  {formatNumber(stat.count)}{" "}
                  {stat.count === 1 ? "payment" : "payments"}
                </p>

              </div>

              {/* STAT ICON */}

              <div
                className={`
                  flex h-11 w-11 shrink-0
                  items-center justify-center
                  rounded-xl
                  ${stat.iconBg}
                  ${stat.iconColor}
                  transition-all duration-300
                  group-hover:scale-110
                  group-hover:rotate-3
                `}
              >
                <Icon
                  size={21}
                  strokeWidth={1.9}
                />
              </div>

            </div>

            {/* BOTTOM DECORATIVE LINE */}

            <div
              className="
                relative mt-5 h-1 w-full
                overflow-hidden rounded-full
                bg-slate-100
              "
            >
              <div
                className={`
                  h-full w-1/3
                  rounded-full opacity-70
                  transition-all duration-500
                  group-hover:w-2/3
                  ${stat.accent}
                `}
              />
            </div>

          </div>
        );
      })}
    </section>
  );
}
