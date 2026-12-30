
"use client";

import { Poppins } from "next/font/google";

import {
  MessageSquareText,
  Star,
  CalendarDays,
  ThumbsUp,
  TrendingUp,
} from "lucide-react";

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

interface ClientReviewStatsProps {
  totalReviews?: number;
  averageRating?: number;
  currentMonthReviews?: number;
  highRatedReviews?: number;
  isLoading?: boolean;
}

interface StatItem {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  accent: string;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientReviewStats({
  totalReviews = 0,
  averageRating = 0,
  currentMonthReviews = 0,
  highRatedReviews = 0,
  isLoading = false,
}: ClientReviewStatsProps) {

  /* =======================================================
     STATS
  ======================================================= */

  const stats: StatItem[] = [
    {
      title: "Total Reviews",
      value: totalReviews.toLocaleString("en-IN"),
      description: "Total submitted client reviews",
      icon: MessageSquareText,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      accent: "bg-blue-600",
    },
    {
      title: "Average Rating",
      value: `${averageRating.toFixed(1)} / 10`,
      description: "Overall client satisfaction rating",
      icon: Star,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "bg-amber-500",
    },
    {
      title: "This Month",
      value: currentMonthReviews.toLocaleString("en-IN"),
      description: "Reviews submitted this month",
      icon: CalendarDays,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
      accent: "bg-violet-500",
    },
    {
      title: "High Rated Reviews",
      value: highRatedReviews.toLocaleString("en-IN"),
      description: "Reviews with ratings between 8–10",
      icon: ThumbsUp,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },
  ];

  /* =======================================================
     SKELETON
  ======================================================= */

  if (isLoading) {
    return (
      <section className={`${poppins.className} w-full min-w-0`}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="
                relative overflow-hidden
                rounded-2xl border border-slate-200
                bg-white p-4
                shadow-[0_4px_20px_rgba(15,23,42,0.035)]
              "
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="h-3 w-28 animate-pulse rounded bg-slate-100" />
                  <div className="mt-4 h-8 w-24 animate-pulse rounded-md bg-slate-100" />
                  <div className="mt-3 h-3 w-36 max-w-full animate-pulse rounded bg-slate-100" />
                </div>

                <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-slate-100" />
              </div>

              <div className="mt-5 h-1 w-full rounded-full bg-slate-100" />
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
    <section
      className={`
        ${poppins.className}
        w-full
        min-w-0
      `}
    >
      {/* STATS GRID */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="
                group
                relative
                overflow-hidden
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-4
                shadow-[0_4px_20px_rgba(15,23,42,0.035)]
                transition-all
                duration-300
                hover:-translate-y-1
                hover:border-indigo-200
                hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]
              "
            >
              {/* TOP ACCENT */}

              <div
                className={`
                  absolute
                  left-0
                  top-0
                  h-[3px]
                  w-full
                  origin-left
                  scale-x-0
                  transition-transform
                  duration-300
                  group-hover:scale-x-100
                  ${stat.accent}
                `}
              />

              {/* BACKGROUND DECORATION */}

              <div
                className="
                  pointer-events-none
                  absolute
                  -right-10
                  -top-10
                  h-28
                  w-28
                  rounded-full
                  bg-slate-100/70
                  blur-2xl
                  transition-all
                  duration-300
                  group-hover:bg-indigo-100/60
                "
              />

              <div className="relative flex items-start justify-between gap-3">

                {/* STAT INFORMATION */}

                <div className="min-w-0">

                  <p
                    className="
                      text-[11px]
                      font-semibold
                      uppercase
                      tracking-[0.08em]
                      text-slate-400
                      sm:text-xs
                    "
                  >
                    {stat.title}
                  </p>

                  <h3
                    className="
                      mt-3
                      text-2xl
                      font-bold
                      tracking-tight
                      text-slate-900
                      sm:text-[30px]
                    "
                  >
                    {stat.value}
                  </h3>

                  <p
                    className="
                      mt-2
                      text-[11px]
                      font-medium
                      leading-5
                      text-slate-500
                      sm:text-xs
                    "
                  >
                    {stat.description}
                  </p>

                </div>

                {/* STAT ICON */}

                <div
                  className={`
                    flex
                    h-11
                    w-11
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    ${stat.iconBg}
                    ${stat.iconColor}
                    transition-all
                    duration-300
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

              {/* BOTTOM INFO */}

              <div className="
                mt-5
                flex
                items-center
                gap-1.5
                border-t
                border-slate-100
                pt-3
              ">
                <TrendingUp
                  size={14}
                  className="shrink-0 text-[#2E3192]"
                />

                <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                  Client monthly review overview
                </span>
              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div
                className="
                  mt-3
                  h-1
                  w-full
                  overflow-hidden
                  rounded-full
                  bg-slate-100
                "
              >
                <div
                  className={`
                    h-full
                    w-1/3
                    rounded-full
                    opacity-70
                    transition-all
                    duration-500
                    group-hover:w-2/3
                    ${stat.accent}
                  `}
                />
              </div>

            </div>
          );
        })}

      </div>
    </section>
  );
}
