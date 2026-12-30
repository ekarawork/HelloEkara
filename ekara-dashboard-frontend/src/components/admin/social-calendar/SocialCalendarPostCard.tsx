"use client";

import type { ComponentType } from "react";

import {
  CalendarDays,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa";

import type {
  SocialCalendarPost,
  SocialCalendarContentType,
  SocialCalendarPlatform,
  SocialCalendarStatus,
} from "@/src/types/admin/socialCalendar.types";

/* =========================================================
   TYPES
========================================================= */

type PlatformIconComponent = ComponentType<{
  className?: string;
}>;

/* =========================================================
   PROPS
========================================================= */

interface SocialCalendarPostCardProps {
  post: SocialCalendarPost;
  onClick?: (post: SocialCalendarPost) => void;
  compact?: boolean;
}

/* =========================================================
   PLATFORM CONFIG
========================================================= */

const platformConfig: Record<
  SocialCalendarPlatform,
  {
    label: string;
    icon: PlatformIconComponent;
    iconClass: string;
    bgClass: string;
  }
> = {
  instagram: {
    label: "Instagram",
    icon: FaInstagram,
    iconClass: "text-pink-600",
    bgClass: "bg-pink-50",
  },

  facebook: {
    label: "Facebook",
    icon: FaFacebookF,
    iconClass: "text-blue-600",
    bgClass: "bg-blue-50",
  },

  linkedin: {
    label: "LinkedIn",
    icon: FaLinkedinIn,
    iconClass: "text-sky-700",
    bgClass: "bg-sky-50",
  },

  youtube: {
    label: "YouTube",
    icon: FaYoutube,
    iconClass: "text-red-600",
    bgClass: "bg-red-50",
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
    dotClass: string;
  }
> = {
  draft: {
    label: "Draft",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
    dotClass: "bg-slate-400",
  },

  approved: {
    label: "Approved",
    className: "bg-blue-50 text-blue-700 ring-blue-100",
    dotClass: "bg-blue-500",
  },

  scheduled: {
    label: "Scheduled",
    className: "bg-amber-50 text-amber-700 ring-amber-100",
    dotClass: "bg-amber-500",
  },

  published: {
    label: "Published",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    dotClass: "bg-emerald-500",
  },

  Overdue: {
    label: "Overdue",
    className: "bg-red-50 text-red-700 ring-red-100",
    dotClass: "bg-red-500",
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
  return (
    platformConfig[platform] || {
      label: platform,
      icon: CalendarDays,
      iconClass: "text-indigo-600",
      bgClass: "bg-indigo-50",
    }
  );
};

const getStatusConfig = (
  status: SocialCalendarStatus
) => {
  return (
    statusConfig[status] || {
      label: status,
      className: "bg-slate-100 text-slate-600 ring-slate-200",
      dotClass: "bg-slate-400",
    }
  );
};

const formatPostDate = (date: string): string => {
  if (!date) return "";

  const parsedDate = new Date(`${date}T00:00:00`);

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

  const contentType =
    contentTypeConfig[post.content_type] ||
    post.content_type;

  /* =======================================================
     CLICK HANDLER
  ======================================================= */

  const handleClick = () => {
    onClick?.(post);
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!onClick}
      aria-label={`${platform.label} ${contentType} - ${status.label}`}
      className={[
        "group relative w-full overflow-hidden rounded-2xl border border-slate-200/80",
        "bg-white text-left shadow-sm transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2",
        "disabled:cursor-default disabled:hover:translate-y-0 disabled:hover:border-slate-200 disabled:hover:shadow-sm",
        compact ? "p-2.5" : "p-3.5",
      ].join(" ")}
    >
      {/* TOP ACCENT */}

      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* HEADER */}

      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={[
              "flex shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105",
              platform.bgClass,
              compact ? "h-8 w-8" : "h-10 w-10",
            ].join(" ")}
          >
            <PlatformIcon
              className={[
                platform.iconClass,
                compact ? "h-3.5 w-3.5" : "h-[17px] w-[17px]",
              ].join(" ")}
            />
          </div>

          <div className="min-w-0">
            <p
              className={[
                "truncate font-semibold text-slate-800",
                compact ? "text-[11px]" : "text-xs",
              ].join(" ")}
            >
              {platform.label}
            </p>

            <div className="mt-0.5 flex items-center gap-1">
              <Sparkles className="h-2.5 w-2.5 text-indigo-400" />

              <p className="text-[10px] font-medium text-slate-400">
                {contentType}
              </p>
            </div>
          </div>
        </div>

        {/* STATUS */}

        <span
          className={[
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1",
            "text-[9px] font-semibold ring-1 ring-inset",
            status.className,
          ].join(" ")}
        >
          <span
            className={[
              "h-1.5 w-1.5 rounded-full",
              status.dotClass,
            ].join(" ")}
          />

          {status.label}
        </span>
      </div>

      {/* CLIENT */}

      {!compact && post.client && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-violet-100">
            <span className="text-[10px] font-bold text-indigo-700">
              {post.client.name?.charAt(0)?.toUpperCase() || "C"}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-medium uppercase tracking-wider text-slate-400">
              Client
            </p>

            <p className="truncate text-[11px] font-semibold text-slate-700">
              {post.client.name}
            </p>
          </div>
        </div>
      )}

      {/* NOTE */}

      {post.note?.trim() && (
        <div
          className={[
            "rounded-lg",
            compact ? "mt-2" : "mt-3",
          ].join(" ")}
        >
          <p
            className={[
              "leading-relaxed text-slate-600",
              compact
                ? "line-clamp-2 text-[10px]"
                : "line-clamp-3 text-[11px]",
            ].join(" ")}
          >
            {post.note}
          </p>
        </div>
      )}

      {/* FOOTER */}

      {!compact && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
              <CalendarDays className="h-3 w-3 text-indigo-500" />
            </div>

            <span className="truncate text-[10px] font-semibold text-slate-500">
              {formatPostDate(post.post_date)}
            </span>
          </div>

          {onClick && (
            <div className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-indigo-600 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100">
              View
              <ArrowUpRight className="h-3 w-3" />
            </div>
          )}
        </div>
      )}

      {/* COMPACT VIEW INDICATOR */}

      {compact && onClick && (
        <div className="mt-1 flex justify-end">
          <ArrowUpRight className="h-3 w-3 text-indigo-400 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
        </div>
      )}
    </button>
  );
}