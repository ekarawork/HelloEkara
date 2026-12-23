"use client";

import { CalendarDays, ArrowUpRight } from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa";

import { Poppins } from "next/font/google";

import {
  ClientSocialCalendarPost,
  SocialCalendarContentType,
  SocialCalendarPlatform,
  SocialCalendarStatus,
} from "@/src/types/client/socialCalendar.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarPostCardProps {
  post: ClientSocialCalendarPost;
  onClick?: (post: ClientSocialCalendarPost) => void;
  compact?: boolean;
}

/* =========================================================
   PLATFORM CONFIG
========================================================= */

const platformConfig: Record<
  SocialCalendarPlatform,
  {
    label: string;
    icon: typeof FaInstagram;
  }
> = {
  instagram: {
    label: "Instagram",
    icon: FaInstagram,
  },

  facebook: {
    label: "Facebook",
    icon: FaFacebookF,
  },

  linkedin: {
    label: "LinkedIn",
    icon: FaLinkedinIn,
  },

  youtube: {
    label: "YouTube",
    icon: FaYoutube,
  },
};

/* =========================================================
   STATUS CONFIG
========================================================= */

const statusConfig: Record<
  SocialCalendarStatus,
  {
    label: string;
    className: string;
  }
> = {
  draft: {
    label: "Draft",
    className: "border-slate-200 bg-slate-50 text-slate-600",
  },

  approved: {
    label: "Approved",
    className: "border-blue-100 bg-blue-50 text-blue-700",
  },

  scheduled: {
    label: "Scheduled",
    className: "border-amber-100 bg-amber-50 text-amber-700",
  },

  published: {
    label: "Published",
    className: "border-emerald-100 bg-emerald-50 text-emerald-700",
  },

  Overdue: {
    label: "Overdue",
    className: "border-red-100 bg-red-50 text-red-700",
  },
};

/* =========================================================
   CONTENT TYPE CONFIG
========================================================= */

const contentTypeConfig: Record<
  SocialCalendarContentType,
  string
> = {
  post: "Post",
  reel: "Reel",
  carousel: "Carousel",
  story: "Story",
};

/* =========================================================
   HELPERS
========================================================= */

const getPlatformConfig = (
  platform: SocialCalendarPlatform
) => {
  return platformConfig[platform];
};

const getStatusConfig = (
  status: SocialCalendarStatus
) => {
  return statusConfig[status];
};

const formatPostDate = (date: string): string => {
  if (!date) return "";

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarPostCard({
  post,
  onClick,
  compact = false,
}: SocialCalendarPostCardProps) {
  const platform = getPlatformConfig(post.platform);

  const status = getStatusConfig(post.status);

  const PlatformIcon = platform.icon;

  const contentType = contentTypeConfig[post.content_type];

  const handleClick = () => {
    onClick?.(post);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={[
        poppins.className,
        "group relative box-border w-full min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white text-left",
        "transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_5px_16px_rgba(46,49,146,0.09)]",
        "focus:outline-none focus:ring-2 focus:ring-[#2E3192]/15 focus:ring-offset-2",
        compact ? "p-2.5" : "p-3.5",
      ].join(" ")}
    >
      {/* TOP ACCENT */}

      <div className="absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r from-[#2E3192] via-indigo-400 to-violet-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex min-w-0 items-start justify-between gap-2.5">

        {/* PLATFORM */}

        <div className="flex min-w-0 items-center gap-2.5">

          <div
            className={[
              "flex shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white text-[#2E3192] shadow-sm transition-all duration-200 group-hover:border-indigo-200 group-hover:bg-indigo-50",
              compact ? "h-8 w-8" : "h-10 w-10",
            ].join(" ")}
          >
            <PlatformIcon
              className={compact ? "h-3.5 w-3.5" : "h-4 w-4"}
            />
          </div>

          <div className="min-w-0">

            <p className="truncate text-xs font-bold text-slate-800">
              {platform.label}
            </p>

            <p className="mt-0.5 text-[10px] font-medium text-slate-400">
              {contentType}
            </p>

          </div>

        </div>

        {/* STATUS */}

        <span
          className={[
            "shrink-0 rounded-full border px-2 py-1 text-[9px] font-semibold",
            status.className,
          ].join(" ")}
        >
          {status.label}
        </span>

      </div>

      {/* =====================================================
          NOTE
      ===================================================== */}

      {post.note?.trim() && (
        <div
          className={[
            "min-w-0 rounded-lg border border-slate-100 bg-slate-50/70",
            compact ? "mt-2 px-2 py-1.5" : "mt-3 px-3 py-2.5",
          ].join(" ")}
        >
          <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.06em] text-slate-400">
            Content
          </p>

          <p
            className={[
              "break-words font-medium text-slate-600",
              compact
                ? "line-clamp-2 text-[10px] leading-4"
                : "line-clamp-3 text-[11px] leading-5",
            ].join(" ")}
          >
            {post.note}
          </p>
        </div>
      )}

      {/* =====================================================
          FOOTER
      ===================================================== */}

      {!compact && (
        <div className="mt-3 flex min-w-0 items-center justify-between gap-2 border-t border-slate-100 pt-2.5">

          <div className="flex min-w-0 items-center gap-1.5">

            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
              <CalendarDays size={12} />
            </div>

            <span className="truncate text-[10px] font-semibold text-slate-500">
              {formatPostDate(post.post_date)}
            </span>

          </div>

          <span className="flex shrink-0 items-center gap-1 text-[9px] font-semibold text-[#2E3192] transition-all duration-200 group-hover:gap-1.5">
            View post
            <ArrowUpRight
              size={12}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>

        </div>
      )}

      {/* COMPACT VIEW INDICATOR */}

      {compact && (
        <div className="mt-1.5 flex justify-end">
          <span className="flex items-center gap-1 text-[9px] font-semibold text-[#2E3192] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            View post
            <ArrowUpRight size={11} />
          </span>
        </div>
      )}

    </button>
  );
}