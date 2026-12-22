"use client";

import {
  MessageSquareText,
  Star,
  CalendarDays,
  ThumbsUp,
  TrendingUp,
} from "lucide-react";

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
  const stats = [
    {
      title: "Total Reviews",
      value: totalReviews,
      description: "Total submitted client reviews",
      icon: MessageSquareText,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      accent: "bg-blue-500",
    },
    {
      title: "Average Rating",
      value: `${averageRating.toFixed(1)} / 10`,
      description: "Overall client satisfaction rating",
      icon: Star,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accent: "bg-amber-500",
    },
    {
      title: "This Month",
      value: currentMonthReviews,
      description: "Reviews submitted this month",
      icon: CalendarDays,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
      accent: "bg-violet-500",
    },
    {
      title: "High Rated Reviews",
      value: highRatedReviews,
      description: "Reviews with ratings between 8–10",
      icon: ThumbsUp,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      accent: "bg-emerald-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#2E3192]/20 hover:shadow-md"
          >
            {/* Top Accent */}
            <div
              className={`absolute left-0 top-0 h-1 w-full ${stat.accent} opacity-80`}
            />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                {isLoading ? (
                  <div
                    className="mt-3 h-8 w-20 animate-pulse rounded-md bg-gray-100"
                    aria-label={`Loading ${stat.title}`}
                  />
                ) : (
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
                    {typeof stat.value === "number"
                      ? stat.value.toLocaleString("en-IN")
                      : stat.value}
                  </h3>
                )}

                <p className="mt-2 text-xs text-gray-400">
                  {stat.description}
                </p>
              </div>

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon size={22} strokeWidth={2} />
              </div>
            </div>

            {/* Bottom Info */}
            <div className="mt-4 flex items-center gap-1.5 border-t border-gray-100 pt-3">
              <TrendingUp size={14} className="text-[#2E3192]" />

              <span className="text-xs font-medium text-gray-500">
                Client monthly review overview
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}