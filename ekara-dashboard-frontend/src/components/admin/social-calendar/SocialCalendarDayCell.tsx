"use client";

import type { ComponentType } from "react";

import {
  CalendarDays,
  Plus,
  Radio,
  MoreHorizontal,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa";

import type {
  SocialCalendarPost,
  SocialCalendarPlatform,
  SocialCalendarStatus,
  SocialCalendarContentType,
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

interface SocialCalendarDayCellProps {
  date: Date;
  posts: SocialCalendarPost[];
  isCurrentMonth: boolean;
  isToday: boolean;
  onDateClick?: (date: Date) => void;
  onAddLiveClick?: (date: Date) => void;
  onPostClick?: (post: SocialCalendarPost) => void;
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
    className: "bg-slate-100 text-slate-600",
    dotClass: "bg-slate-400",
  },

  approved: {
    label: "Approved",
    className: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },

  scheduled: {
    label: "Scheduled",
    className: "bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
  },

  published: {
    label: "Published",
    className: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },

  Overdue: {
    label: "Overdue",
    className: "bg-red-50 text-red-700",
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
   DATE KEY
========================================================= */

const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

/* =========================================================
   PLATFORM HELPERS
========================================================= */

const getPlatformIcon = (
  platform: SocialCalendarPlatform
): PlatformIconComponent => {
  return platformConfig[platform]?.icon || CalendarDays;
};

const getPlatformLabel = (
  platform: SocialCalendarPlatform
): string => {
  return platformConfig[platform]?.label || platform;
};

const getPlatformStyles = (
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

/* =========================================================
   STATUS HELPER
========================================================= */

const getStatusConfig = (
  status: SocialCalendarStatus
) => {
  return (
    statusConfig[status] || {
      label: status,
      className: "bg-slate-100 text-slate-600",
      dotClass: "bg-slate-400",
    }
  );
};

/* =========================================================
   POST PREVIEW
========================================================= */

const getPostPreview = (
  post: SocialCalendarPost
): string => {
  if (post.note?.trim()) {
    return post.note.trim();
  }

  return (
    contentTypeConfig[post.content_type] ||
    post.content_type
  );
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarDayCell({
  date,
  posts,
  isCurrentMonth,
  isToday,
  onDateClick,
  onAddLiveClick,
  onPostClick,
}: SocialCalendarDayCellProps) {
  const dateKey = formatDateKey(date);
  const dayNumber = date.getDate();

  const visiblePosts = posts.slice(0, 3);

  const remainingPosts = Math.max(
    posts.length - 3,
    0
  );

  /* =======================================================
     DATE CLICK
  ======================================================= */

  const handleDateClick = () => {
    onDateClick?.(date);
  };

  /* =======================================================
     ADD LIVE CLICK
  ======================================================= */

  const handleAddLiveClick = () => {
    onAddLiveClick?.(date);
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={[
        "group relative min-h-[155px] border-b border-r border-slate-200/80 p-2 transition-all duration-200 sm:p-2.5",
        isCurrentMonth
          ? "bg-white hover:bg-indigo-50/20"
          : "bg-slate-50/70 hover:bg-slate-100/70",
        isToday
          ? "bg-indigo-50/30"
          : "",
      ].join(" ")}
      data-date={dateKey}
    >
      {/* TODAY ACCENT */}

      {isToday && (
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#2E3192] to-violet-400" />
      )}

      {/* =================================================
          DAY HEADER
      ================================================= */}

      <div className="mb-2.5 flex items-center justify-between gap-1.5">
        {/* DAY NUMBER */}

        <button
          type="button"
          onClick={handleDateClick}
          className={[
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-all duration-200",
            isToday
              ? "bg-gradient-to-br from-[#2E3192] to-[#5559C9] text-white shadow-md shadow-indigo-200"
              : isCurrentMonth
                ? "text-slate-700 hover:bg-indigo-100 hover:text-[#2E3192]"
                : "text-slate-400 hover:bg-slate-200",
          ].join(" ")}
          aria-label={`Select date ${date.toLocaleDateString()}`}
        >
          {dayNumber}
        </button>

        {/* ADD ACTIONS */}

        <div className="flex items-center gap-1">
          {/* ADD POST */}

          <button
            type="button"
            onClick={handleDateClick}
            disabled={!onDateClick}
            className="inline-flex h-6 items-center gap-0.5 rounded-md border border-indigo-100 bg-indigo-50 px-1.5 text-[9px] font-bold text-indigo-700 transition-all hover:border-indigo-200 hover:bg-indigo-100 disabled:cursor-default disabled:opacity-50"
            aria-label={`Add post for ${date.toLocaleDateString()}`}
          >
            <Plus className="h-3 w-3" />
            Post
          </button>

          {/* ADD LIVE */}

          <button
            type="button"
            onClick={handleAddLiveClick}
            disabled={!onAddLiveClick}
            className="inline-flex h-6 items-center gap-0.5 rounded-md border border-emerald-100 bg-emerald-50 px-1.5 text-[9px] font-bold text-emerald-700 transition-all hover:border-emerald-200 hover:bg-emerald-100 disabled:cursor-default disabled:opacity-50"
            aria-label={`Add live for ${date.toLocaleDateString()}`}
          >
            <Radio className="h-3 w-3" />
            Live
          </button>
        </div>
      </div>

      {/* =================================================
          POSTS
      ================================================= */}

      <div className="space-y-1.5">
        {visiblePosts.map((post) => {
          const PlatformIcon = getPlatformIcon(post.platform);
          const platform = getPlatformStyles(post.platform);
          const status = getStatusConfig(post.status);

          return (
            <button
              key={post.uuid}
              type="button"
              onClick={() => onPostClick?.(post)}
              disabled={!onPostClick}
              aria-label={`View ${getPlatformLabel(post.platform)} ${post.content_type} post, status ${status.label}`}
              className={[
                "block w-full rounded-xl border border-slate-200/80 bg-white p-2 text-left shadow-sm transition-all duration-200",
                "hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-100/50",
                "disabled:cursor-default disabled:hover:translate-y-0 disabled:hover:border-slate-200 disabled:hover:shadow-sm",
              ].join(" ")}
            >
              {/* PLATFORM + STATUS */}

              <div className="flex items-center justify-between gap-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <div
                    className={[
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg",
                      platform.bgClass,
                    ].join(" ")}
                  >
                    <PlatformIcon
                      className={[
                        "h-3 w-3",
                        platform.iconClass,
                      ].join(" ")}
                    />
                  </div>

                  <span className="truncate text-[10px] font-bold text-slate-700">
                    {getPlatformLabel(post.platform)}
                  </span>
                </div>

                <span
                  className={[
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-1 text-[8px] font-bold",
                    status.className,
                  ].join(" ")}
                >
                  <span
                    className={[
                      "h-1 w-1 rounded-full",
                      status.dotClass,
                    ].join(" ")}
                  />

                  {status.label}
                </span>
              </div>

              {/* CONTENT TYPE */}

              <div className="mt-1.5">
                <span className="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-slate-500">
                  {contentTypeConfig[post.content_type] ||
                    post.content_type}
                </span>
              </div>

              {/* POST PREVIEW */}

              <p className="mt-1.5 line-clamp-2 text-[10px] leading-[16px] text-slate-500">
                {getPostPreview(post)}
              </p>
            </button>
          );
        })}

        {/* =================================================
            MORE POSTS
        ================================================= */}

        {remainingPosts > 0 && (
          <button
            type="button"
            onClick={handleDateClick}
            className="flex w-full items-center gap-1.5 rounded-lg border border-dashed border-indigo-200 bg-indigo-50/50 px-2 py-1.5 text-left text-[9px] font-bold text-indigo-600 transition-all hover:border-indigo-300 hover:bg-indigo-50"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />

            +{remainingPosts} more{" "}
            {remainingPosts === 1 ? "post" : "posts"}
          </button>
        )}

        {/* =================================================
            EMPTY DAY
        ================================================= */}

        {posts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100">
              <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
            </div>

            <span className="mt-1.5 text-[9px] font-medium text-slate-400">
              No posts
            </span>
          </div>
        )}
      </div>
    </div>
  );
}