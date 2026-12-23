"use client";

import { useMemo, useRef, useState } from "react";
import {
  Eye,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  CalendarDays,
  ArrowDown,
  MoveRight,
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  ClientSocialCalendarPost,
  SocialCalendarPlatform,
  SocialCalendarStatus,
  SocialCalendarContentType,
} from "@/src/types/client/socialCalendar.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarCalendarProps {
  currentDate: Date;
  posts: ClientSocialCalendarPost[];

  onViewPost?: (post: ClientSocialCalendarPost) => void;
  onApprovePost?: (uuid: string) => void;

  isApproving?: boolean;
  approvingPostUuid?: string | null;
}

/* =========================================================
   CONSTANTS
========================================================= */

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CONTENT_TYPE_COLORS: Record<SocialCalendarContentType, string> = {
  post: "#7C83F5",
  reel: "#9254DE",
  carousel: "#16B5A5",
  story: "#F2A51A",
};

const CONTENT_TYPE_BACKGROUNDS: Record<SocialCalendarContentType, string> = {
  post: "#F1F2FF",
  reel: "#F6F0FF",
  carousel: "#ECFAF8",
  story: "#FFF7E8",
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isSameDate = (firstDate: Date, secondDate: Date): boolean => {
  return (
    firstDate.getFullYear() === secondDate.getFullYear() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getDate() === secondDate.getDate()
  );
};

/* =========================================================
   COMPONENT
========================================================= */

const SocialCalendarCalendar = ({
  currentDate,
  posts,
  onViewPost,
  onApprovePost,
  isApproving = false,
  approvingPostUuid = null,
}: SocialCalendarCalendarProps) => {
  const today = new Date();

  const [expandedDates, setExpandedDates] = useState<
    Record<string, boolean>
  >({});

  const dateRefs = useRef<Record<string, HTMLDivElement | null>>({});

  /* =========================================================
     MONTH DAYS
  ========================================================= */

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const totalDays = new Date(year, month + 1, 0).getDate();

    return Array.from({ length: totalDays }, (_, index) => {
      return new Date(year, month, index + 1);
    });
  }, [currentDate]);

  /* =========================================================
     POSTS BY DATE
  ========================================================= */

  const postsByDate = useMemo(() => {
    const groupedPosts: Record<string, ClientSocialCalendarPost[]> = {};

    posts.forEach((post) => {
      if (!post.post_date) return;

      const dateString = post.post_date.slice(0, 10);

      if (!groupedPosts[dateString]) {
        groupedPosts[dateString] = [];
      }

      groupedPosts[dateString].push(post);
    });

    return groupedPosts;
  }, [posts]);

  /* =========================================================
     MONTH SUMMARY
  ========================================================= */

  const monthLabel = currentDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const totalMonthPosts = calendarDays.reduce((total, date) => {
    return total + (postsByDate[formatDate(date)]?.length || 0);
  }, 0);

  const activeDays = calendarDays.filter((date) => {
    return (postsByDate[formatDate(date)]?.length || 0) > 0;
  }).length;

  const datesWithPosts = calendarDays.filter((date) => {
    return (postsByDate[formatDate(date)]?.length || 0) > 0;
  });

  /* =========================================================
     SCROLL TO DATE
  ========================================================= */

  const scrollToDate = (dateString: string) => {
    dateRefs.current[dateString]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  /* =========================================================
     TOGGLE POSTS
  ========================================================= */

  const toggleDatePosts = (dateString: string) => {
    setExpandedDates((previous) => ({
      ...previous,
      [dateString]: !previous[dateString],
    }));
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div
className={`${poppins.className} relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.045)]`}
    >
      {/* TOP ACCENT */}

      <div className="h-1 w-full bg-gradient-to-r from-[#2E3192] via-[#2E3192] to-indigo-800" />

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="relative overflow-hidden border-b border-slate-100 px-3 py-4 sm:px-5">
        <div className="pointer-events-none absolute -right-10 -top-16 h-32 w-32 rounded-full bg-indigo-100/50 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2E3192] text-white shadow-md shadow-indigo-200/70">
              <CalendarDays size={18} strokeWidth={1.8} />
            </div>

            <div>
              <h3 className="text-[13px] font-semibold tracking-tight text-slate-800 sm:text-sm">
                Social Calendar
              </h3>

              <p className="mt-0.5 text-[9px] text-slate-400 sm:text-[10px]">
                Your monthly social media timeline
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              <span className="text-[9px] font-medium text-slate-500">
                {totalMonthPosts} Posts
              </span>
            </div>

            <div className="rounded-xl border border-[#2E3192]/15 bg-[#2E3192]/[0.06] px-3 py-2">
  <span className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                {monthLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          MONTH SUMMARY
      ===================================================== */}

      <div className="grid grid-cols-3 gap-2 border-b border-slate-100 bg-slate-50/60 px-3 py-3 sm:px-5">
        <div className="rounded-xl border border-slate-100 bg-white px-2.5 py-2">
          <p className="text-[8px] font-medium text-slate-400 sm:text-[9px]">
            Total Posts
          </p>
          <p className="mt-0.5 text-base font-semibold text-slate-800 sm:text-lg">
            {totalMonthPosts}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white px-2.5 py-2">
          <p className="text-[8px] font-medium text-slate-400 sm:text-[9px]">
            Active Days
          </p>
          <p className="mt-0.5 text-base font-semibold text-slate-800 sm:text-lg">
            {activeDays}
          </p>
        </div>

        <div className="rounded-xl border border-[#2E3192]/15 bg-[#2E3192]/[0.06] px-2.5 py-2">
          <p className="text-[8px] font-medium text-[#2E3192]/70 sm:text-[9px]">
            Scheduled Month
          </p>
          <p className="mt-0.5 truncate text-[11px] font-semibold text-[#2E3192] sm:text-sm">
            {currentDate.toLocaleDateString("en-IN", {
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* =====================================================
          JUMP TO POSTS
      ===================================================== */}

      {datesWithPosts.length > 0 && (
<div className="border-b border-[#2E3192]/10 bg-gradient-to-r from-[#2E3192]/[0.06] via-white to-[#2E3192]/[0.025] px-3 py-3 sm:px-5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
<div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E3192]/[0.07] text-[#2E3192] shadow-sm ring-1 ring-[#2E3192]/10">
                <ArrowDown size={13} />
              </div>

              <div>
                <h4 className="text-[10px] font-semibold text-slate-800 sm:text-[11px]">
                  Jump to Posts
                </h4>
                <p className="text-[8px] text-slate-400 sm:text-[9px]">
                  Select a date to view its scheduled content
                </p>
              </div>
            </div>

<span className="shrink-0 rounded-full border border-[#2E3192]/15 bg-white px-2 py-1 text-[8px] font-semibold text-[#2E3192]">
              {datesWithPosts.length} Active Dates
            </span>
          </div>

          <div className="jump-posts-scroll flex gap-2 overflow-x-auto pb-3">
            {datesWithPosts.map((date) => {
              const dateString = formatDate(date);
              const count = postsByDate[dateString]?.length || 0;
              const isToday = isSameDate(date, today);

              return (
                <button
                  key={dateString}
                  type="button"
                  onClick={() => scrollToDate(dateString)}
                  title={`Jump to ${date.toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}`}
                  className={[
                    "group/jump flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all duration-200",
                    isToday
                      ? "border-[#2E3192] bg-[#2E3192] text-white shadow-md shadow-indigo-200"
                      : "border-slate-200/80 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 hover:shadow-sm",
                  ].join(" ")}
                >
                  <span className="flex flex-col">
                    <span
                      className={[
                        "text-[8px] font-medium uppercase",
                        isToday ? "text-indigo-100" : "text-slate-400",
                      ].join(" ")}
                    >
                      {WEEK_DAYS[date.getDay()]}
                    </span>

                    <span className="text-[12px] font-semibold leading-4">
                      {String(date.getDate()).padStart(2, "0")}
                    </span>
                  </span>

                  <span
                    className={[
                      "flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[8px] font-semibold",
                      isToday
                        ? "bg-white/20 text-white"
                        : "bg-indigo-50 text-indigo-600 group-hover/jump:bg-indigo-100",
                    ].join(" ")}
                  >
                    {count}
                  </span>

                  <MoveRight
                    size={11}
                    className={
                      isToday
                        ? "text-indigo-100"
                        : "text-slate-300 transition-transform group-hover/jump:translate-x-0.5 group-hover/jump:text-indigo-500"
                    }
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================
          VERTICAL TIMELINE
      ===================================================== */}

<div className="task-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-5 sm:py-5">
              {calendarDays.map((date, index) => {
          const dateString = formatDate(date);
          const dayPosts = postsByDate[dateString] || [];

          const isToday = isSameDate(date, today);
          const isExpanded = expandedDates[dateString] || false;

          const visiblePosts = isExpanded
            ? dayPosts
            : dayPosts.slice(0, 3);

          return (
            <div
              key={dateString}
              ref={(element) => {
                dateRefs.current[dateString] = element;
              }}
              className="group/day relative grid scroll-mt-6 grid-cols-[58px_minmax(0,1fr)] gap-2.5 sm:grid-cols-[76px_minmax(0,1fr)] sm:gap-4"
            >
              {/* DATE TIMELINE */}

              <div className="relative flex flex-col items-center">
                {index !== calendarDays.length - 1 && (
                  <div className="absolute bottom-0 top-0 w-px bg-gradient-to-b from-indigo-200 via-slate-200 to-slate-100" />
                )}

                <div className="relative z-10 flex w-full flex-col items-center pt-2">
                  <span
                    className={[
                      "text-[8px] font-semibold uppercase tracking-wider sm:text-[9px]",
                      isToday ? "text-[#2E3192]" : "text-slate-400",
                    ].join(" ")}
                  >
                    {WEEK_DAYS[date.getDay()]}
                  </span>

                  <span
                    className={[
                      "mt-1 flex h-8 w-8 items-center justify-center rounded-xl text-[11px] font-semibold transition-all duration-200 sm:h-9 sm:w-9 sm:text-[12px]",
                      isToday
                        ? "bg-gradient-to-br from-[#2E3192] to-indigo-700 text-white shadow-md shadow-indigo-200"
: "border border-slate-100 bg-white text-slate-700 group-hover/day:border-[#2E3192]/25 group-hover/day:bg-[#2E3192]/[0.05]",
                    ].join(" ")}
                  >
                    {String(date.getDate()).padStart(2, "0")}
                  </span>

                  {isToday && (
<span className="mt-1 rounded-full bg-[#2E3192]/[0.07] px-1.5 py-0.5 text-[7px] font-semibold tracking-wide text-[#2E3192] sm:text-[8px]">
                      TODAY
                    </span>
                  )}

                  {dayPosts.length > 0 && (
<span className="mt-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-[#2E3192]/15 bg-white px-1 text-[8px] font-semibold text-[#2E3192] shadow-sm">
                      {dayPosts.length}
                    </span>
                  )}
                </div>
              </div>

              {/* DAY CONTENT */}

              <div
                className={[
                  "mb-3 min-w-0 rounded-xl border p-2.5 transition-all duration-200 sm:mb-4 sm:p-3.5",
                  isToday
                    ? "border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white shadow-[0_3px_14px_rgba(46,49,146,0.10)]"
                    : "border-slate-100 bg-white hover:border-slate-200 hover:shadow-[0_3px_12px_rgba(15,23,42,0.035)]",
                  dayPosts.length === 0 ? "min-h-[58px]" : "",
                ].join(" ")}
              >
                {/* DAY HEADER */}

                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <h4 className="text-[10px] font-semibold text-slate-800 sm:text-[11px]">
                      {date.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </h4>

                    {isToday && (
<span className="rounded-md border border-[#2E3192]/15 bg-[#2E3192]/[0.06] px-1.5 py-0.5 text-[8px] font-semibold text-[#2E3192]">
                        Today
                      </span>
                    )}
                  </div>

                  <span
                    className={[
                      "shrink-0 rounded-full px-2 py-1 text-[8px] font-medium",
                      dayPosts.length > 0
                        ? "bg-[#2E3192]/[0.07] text-[#2E3192]"
                        : "bg-slate-50 text-slate-400",
                    ].join(" ")}
                  >
                    {dayPosts.length === 0
                      ? "No posts"
                      : `${dayPosts.length} ${dayPosts.length === 1 ? "post" : "posts"}`}
                  </span>
                </div>

                {/* POST CARDS */}

                {dayPosts.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 2xl:grid-cols-3">
                    {visiblePosts.map((post) => (
                      <SocialCalendarPostPreview
                        key={post.uuid}
                        post={post}
                        onView={() => onViewPost?.(post)}
                        onApprove={() => onApprovePost?.(post.uuid)}
                        isApproving={
                          isApproving && approvingPostUuid === post.uuid
                        }
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex min-h-[22px] items-center rounded-lg bg-slate-50/70 px-2.5">
                    <span className="text-[9px] text-slate-400">
                      No scheduled content for this day
                    </span>
                  </div>
                )}

                {/* MORE / LESS */}

                {dayPosts.length > 3 && (
                  <button
                    type="button"
                    onClick={() => toggleDatePosts(dateString)}
className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#2E3192]/15 bg-[#2E3192]/[0.05] px-2.5 py-1.5 text-[8px] font-semibold text-[#2E3192] transition-all hover:border-[#2E3192]/30 hover:bg-[#2E3192]/10"
                  >
                    {isExpanded ? (
                      <>
                        Show less
                        <ChevronUp size={11} />
                      </>
                    ) : (
                      <>
                        Show {dayPosts.length - 3} more
                        <ChevronDown size={11} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================
          FOOTER LEGEND
      ===================================================== */}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 bg-slate-50/70 px-3 py-3 sm:px-5">
        <span className="text-[9px] font-semibold text-slate-600">
          Content Types
        </span>

        {(
          [
            ["Post", "#7C83F5"],
            ["Reel", "#9254DE"],
            ["Carousel", "#16B5A5"],
            ["Story", "#F2A51A"],
          ] as const
        ).map(([label, color]) => (
          <div key={label} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-sm"
              style={{ backgroundColor: color }}
            />
            <span className="text-[9px] text-slate-500">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* =========================================================
   POST PREVIEW
========================================================= */

interface SocialCalendarPostPreviewProps {
  post: ClientSocialCalendarPost;
  onView: () => void;
  onApprove: () => void;
  isApproving?: boolean;
}

const SocialCalendarPostPreview = ({
  post,
  onView,
  onApprove,
  isApproving = false,
}: SocialCalendarPostPreviewProps) => {
  const platformLabel: Record<SocialCalendarPlatform, string> = {
    instagram: "Instagram",
    facebook: "Facebook",
    linkedin: "LinkedIn",
    youtube: "YouTube",
  };

  const statusLabel: Record<SocialCalendarStatus, string> = {
    draft: "Draft",
    approved: "Approved",
    scheduled: "Scheduled",
    published: "Published",
    Overdue: "Overdue",
  };

  const contentTypeLabel: Record<SocialCalendarContentType, string> = {
    post: "Post",
    reel: "Reel",
    carousel: "Carousel",
    story: "Story",
  };

  const statusStyles: Record<SocialCalendarStatus, string> = {
    draft: "border-amber-200 bg-amber-50 text-amber-700",
    approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
    scheduled: "border-blue-200 bg-blue-50 text-blue-700",
    published: "border-indigo-200 bg-indigo-50 text-indigo-700",
    Overdue: "border-rose-200 bg-rose-50 text-rose-700",
  };

  const typeColor = CONTENT_TYPE_COLORS[post.content_type];
  const typeBackground = CONTENT_TYPE_BACKGROUNDS[post.content_type];

  return (
    <div className="group/card relative min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2E3192]/25 hover:shadow-[0_8px_22px_rgba(46,49,146,0.10)]">

      {/* TOP ROW */}

      <div className="flex items-center justify-between gap-2">

        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#2E3192]" />

          <span className="truncate text-[10px] font-semibold text-slate-700">
            {platformLabel[post.platform]}
          </span>
        </div>

        <span
          className={[
            "shrink-0 rounded-full border px-2 py-1 text-[8px] font-semibold",
            statusStyles[post.status],
          ].join(" ")}
        >
          {statusLabel[post.status]}
        </span>
      </div>

      {/* POST CONTENT */}

      <button
        type="button"
        onClick={onView}
        className="mt-2.5 block w-full rounded-xl bg-slate-50/80 px-3 py-2 text-left transition-colors duration-200 hover:bg-[#2E3192]/[0.045] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E3192]/30"
      >
        <div className="flex items-center gap-2">

          <span className="shrink-0 text-[8px] font-semibold uppercase tracking-wider text-slate-400">
            Content
          </span>

          <span
            className="line-clamp-2 min-w-0 flex-1 break-words text-[10px] font-medium leading-[1.6] text-slate-600"
            title={post.note || "View post details"}
          >
            {post.note || "View post details"}
          </span>

          <Eye
            size={12}
            className="shrink-0 text-slate-400 transition-colors group-hover/card:text-[#2E3192]"
          />
        </div>
      </button>

      {/* BOTTOM ROW */}

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">

        {/* CONTENT TYPE */}

        <span
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-[9px] font-semibold"
          style={{
            color: typeColor,
            backgroundColor: typeBackground,
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: typeColor }}
          />

          {contentTypeLabel[post.content_type]}
        </span>

        {/* ACTIONS */}

        <div className="flex shrink-0 items-center gap-1.5">

          {post.status === "draft" && (
            <button
              type="button"
              onClick={onApprove}
              disabled={isApproving}
              aria-label="Approve post"
              title="Approve post"
              className="inline-flex h-7 items-center justify-center gap-1 rounded-lg bg-emerald-50 px-2.5 text-[9px] font-semibold text-emerald-700 transition-all hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isApproving ? (
                <span className="h-2.5 w-2.5 animate-spin rounded-full border border-emerald-600 border-t-transparent" />
              ) : (
                <>
                  <CheckCircle2 size={11} strokeWidth={2} />
                  Approve
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onView}
            aria-label="View post"
            title="View post"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:border-[#2E3192]/20 hover:bg-[#2E3192] hover:text-white active:scale-95"
          >
            <Eye size={12} strokeWidth={1.8} />
          </button>

        </div>
      </div>
    </div>
  );
};

export default SocialCalendarCalendar;