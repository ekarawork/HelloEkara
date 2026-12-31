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
  Clock3,
  Clapperboard
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  ClientSocialCalendarPost,
  SocialCalendarPlatform,
  SocialCalendarStatus,
  SocialCalendarContentType,
} from "@/src/types/client/socialCalendar.types";
import type {
  ClientShootSchedule,
} from "@/src/types/client/shootSchedule.types";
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

  shootSchedules: ClientShootSchedule[];

  onViewPost?: (post: ClientSocialCalendarPost) => void;

  onApprovePost?: (uuid: string) => void;

  onViewShootSchedule?: (
    schedule: ClientShootSchedule
  ) => void;

  isApproving?: boolean;

  approvingPostUuid?: string | null;
  onApproveShootSchedule?: (schedule: ClientShootSchedule) => void;

isApprovingShoot?: boolean;

approvingShootUuid?: string | null;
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
  shootSchedules = [],
  onViewPost,
  onApprovePost,
  onViewShootSchedule,
  isApproving = false,
  approvingPostUuid = null,
  onApproveShootSchedule,
isApprovingShoot = false,
approvingShootUuid = null,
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
   CALENDAR CELLS - HORIZONTAL GRID
========================================================= */

const calendarCells = useMemo(() => {
  const firstDay = calendarDays[0]?.getDay() ?? 0;

  const cells: (Date | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...calendarDays,
  ];

  const remainingCells = cells.length % 7;

  if (remainingCells !== 0) {
    cells.push(
      ...Array.from(
        { length: 7 - remainingCells },
        () => null
      )
    );
  }

  return cells;
}, [calendarDays]);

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
   SHOOT SCHEDULES BY DATE
========================================================= */

const shootsByDate = useMemo(() => {
  const grouped: Record<string, ClientShootSchedule[]> = {};

  calendarDays.forEach((date) => {
    const dateString = formatDate(date);

    grouped[dateString] = shootSchedules.filter(
      (schedule) => {
        if (!schedule.start_date) return false;

        const startDate = schedule.start_date.slice(0, 10);

        const endDate = schedule.end_date
          ? schedule.end_date.slice(0, 10)
          : startDate;

        return (
          dateString >= startDate &&
          dateString <= endDate
        );
      }
    );
  });

  return grouped;
}, [calendarDays, shootSchedules]);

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
    HORIZONTAL MONTHLY CALENDAR
===================================================== */}

<div className="task-scroll min-h-0 flex-1 overflow-auto overscroll-contain p-3 sm:p-4">

  <div className="min-w-[840px]">

    {/* WEEK HEADER */}

    <div className="mb-2 grid grid-cols-7 gap-2">

      {WEEK_DAYS.map((day) => (
        <div
          key={day}
          className="flex items-center justify-center rounded-lg border border-slate-100 bg-slate-50 px-2 py-3"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {day}
          </span>
        </div>
      ))}

    </div>

    {/* CALENDAR DATE GRID */}

    <div className="grid grid-cols-7 gap-2">

      {calendarCells.map((date, index) => {

        {/* EMPTY CELLS */}

        if (!date) {
          return (
            <div
              key={`empty-${index}`}
              className="min-h-[155px] rounded-xl border border-dashed border-slate-100 bg-slate-50/40"
            />
          );
        }

        const dateString = formatDate(date);

        const dayPosts = postsByDate[dateString] || [];

const dayShoots = shootsByDate[dateString] || [];

const totalItems = dayPosts.length + dayShoots.length;

        const isToday = isSameDate(date, today);

        const isExpanded =
          expandedDates[dateString] || false;

        const visiblePosts = isExpanded
          ? dayPosts
          : dayPosts.slice(0, 2);

          const visibleShoots = isExpanded
  ? dayShoots
  : dayShoots.slice(
      0,
      Math.max(0, 2 - visiblePosts.length)
    );

        return (
          <div
            key={dateString}
            ref={(element) => {
              dateRefs.current[dateString] = element;
            }}
            className={[
              "group/day relative flex min-h-[155px] min-w-0 flex-col",
              "scroll-mt-4 overflow-hidden rounded-xl border p-2",
              "transition-all duration-200",
              isToday
                ? "border-[#2E3192]/40 bg-indigo-50/50 shadow-[0_3px_12px_rgba(46,49,146,0.08)]"
                : "border-slate-200/80 bg-white hover:border-indigo-200 hover:bg-indigo-50/20 hover:shadow-sm",
            ].join(" ")}
          >

            {/* DATE HEADER */}

            <div className="mb-2 flex min-w-0 items-center justify-between gap-1">

              <span
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                  "text-[10px] font-bold transition-colors",
                  isToday
                    ? "bg-[#2E3192] text-white shadow-sm"
                    : "bg-slate-50 text-slate-700 group-hover/day:bg-indigo-50 group-hover/day:text-[#2E3192]",
                ].join(" ")}
              >
                {date.getDate()}
              </span>

              <div className="flex min-w-0 items-center gap-1">

                {isToday && (
                  <span className="rounded-md bg-[#2E3192]/10 px-1.5 py-1 text-[7px] font-bold text-[#2E3192]">
                    TODAY
                  </span>
                )}

                {!isToday && dayPosts.length > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-indigo-50 px-1 text-[8px] font-bold text-[#2E3192]">
                    {dayPosts.length}
                  </span>
                )}

              </div>

            </div>

              {/* DAY CONTENT */}

              {totalItems > 0 ? (
                <div className="flex min-w-0 flex-1 flex-col gap-2">

                  {visiblePosts.map((post) => (
                    <SocialCalendarPostPreview
                      key={post.uuid}
                      post={post}
                      onView={() => onViewPost?.(post)}
                      onApprove={() => onApprovePost?.(post.uuid)}
                      isApproving={
                        isApproving &&
                        approvingPostUuid === post.uuid
                      }
                    />
                  ))}

                  {visibleShoots.map((schedule) => (
                    <SocialCalendarShootPreview
                      key={schedule.uuid}
                      schedule={schedule}
                      onView={() => onViewShootSchedule?.(schedule)}
                      onApprove={() => onApproveShootSchedule?.(schedule)}
                      isApproving={
                        isApprovingShoot &&
                        approvingShootUuid === schedule.uuid
                      }
                    />
                  ))}

                </div>
              ) : (
                <div className="flex min-h-[85px] flex-1 items-center justify-center rounded-lg bg-slate-50/50">
                  <span className="text-center text-[8px] text-slate-300">
                    No scheduled content
                  </span>
                </div>
              )}

            {/* SHOW MORE / LESS */}

            {totalItems > 2 && (
              <button
                type="button"
                onClick={() =>
                  toggleDatePosts(dateString)
                }
                className={[
                  "mt-2 inline-flex w-full items-center justify-center gap-1",
                  "rounded-lg border border-[#2E3192]/15",
                  "bg-[#2E3192]/[0.05] px-1 py-1.5",
                  "text-[8px] font-semibold text-[#2E3192]",
                  "transition-colors hover:bg-[#2E3192]/10",
                ].join(" ")}
              >
                {isExpanded ? (
                  <>
                    Show less
                    <ChevronUp size={10} />
                  </>
                ) : (
                  <>
                    +{totalItems - 2} more
                    <ChevronDown size={10} />
                  </>
                )}
              </button>
            )}

          </div>
        );

      })}

    </div>

  </div>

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

  /* DARK CONTENT TYPE COLORS */

  const contentTypeStyles: Record<
    SocialCalendarContentType,
    {
      background: string;
      border: string;
      badge: string;
      dot: string;
    }
  > = {
    post: {
      background: "bg-[#555CCB]",
      border: "border-[#454BB0]",
      badge: "bg-white/15 text-white",
      dot: "#AEB2FF",
    },

    reel: {
      background: "bg-[#7135B5]",
      border: "border-[#5D2999]",
      badge: "bg-white/15 text-white",
      dot: "#D4AEFF",
    },

    carousel: {
      background: "bg-[#087F74]",
      border: "border-[#06695F]",
      badge: "bg-white/15 text-white",
      dot: "#8BE8DC",
    },

    story: {
      background: "bg-[#B87908]",
      border: "border-[#996207]",
      badge: "bg-white/15 text-white",
      dot: "#FFE09A",
    },
  };

  /* STATUS COLORS */

  const statusStyles: Record<SocialCalendarStatus, string> = {
    draft: "bg-amber-400/15 text-amber-100 border-amber-300/30",
    approved: "bg-emerald-400/15 text-emerald-100 border-emerald-300/30",
    scheduled: "bg-blue-400/15 text-blue-100 border-blue-300/30",
    published: "bg-indigo-300/20 text-indigo-100 border-indigo-200/30",
    Overdue: "bg-rose-400/15 text-rose-100 border-rose-300/30",
  };

  const typeStyle = contentTypeStyles[post.content_type];

  return (
    <div
      className={[
        "group/card relative flex w-full min-w-0 flex-col",
        "overflow-hidden rounded-xl border p-2",
        "shadow-sm transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-lg",
        typeStyle.background,
        typeStyle.border,
      ].join(" ")}
    >

      {/* =====================================================
          PLATFORM + STATUS
      ===================================================== */}

      <div className="flex min-w-0 flex-col items-start gap-1.5">

        <div className="flex w-full min-w-0 items-center gap-1.5">

          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: typeStyle.dot }}
          />

          <span className="min-w-0 flex-1 truncate text-[9px] font-bold text-white">
            {platformLabel[post.platform]}
          </span>

        </div>

        <span
          className={[
            "inline-flex max-w-full items-center rounded-md border",
            "px-1.5 py-1 text-[8px] font-bold leading-none",
            statusStyles[post.status],
          ].join(" ")}
        >
          {statusLabel[post.status]}
        </span>

      </div>

      {/* =====================================================
          POST CONTENT
      ===================================================== */}

      <button
        type="button"
        onClick={onView}
        title={post.note || "View post details"}
        className={[
          "mt-2.5 flex w-full min-w-0 flex-col items-start",
          "gap-1.5 rounded-lg border border-white/15",
          "bg-black/10 p-2 text-left",
          "transition-colors hover:bg-black/20",
          "focus:outline-none focus-visible:ring-2",
          "focus-visible:ring-white/60",
        ].join(" ")}
      >

        <span className="text-[8px] font-bold uppercase tracking-wider text-white/65">
          Content
        </span>

        <span className="line-clamp-3 w-full break-words text-[9px] font-medium leading-[1.6] text-white">
          {post.note || "View post details"}
        </span>

        <span className="mt-0.5 inline-flex items-center gap-1 text-[8px] font-semibold text-white/75">
          View details
          <Eye size={10} />
        </span>

      </button>

      {/* =====================================================
          ACTIONS
      ===================================================== */}

      <div className="mt-2.5 flex min-w-0 items-center gap-1.5 border-t border-white/20 pt-2">

        {post.status === "draft" && (
          <button
            type="button"
            onClick={onApprove}
            disabled={isApproving}
            aria-label="Approve post"
            title="Approve post"
            className={[
              "inline-flex h-7 min-w-0 flex-1 items-center",
              "justify-center gap-1 rounded-lg",
              "bg-white px-1.5 text-[9px] font-bold",
              "text-emerald-700 shadow-sm",
              "transition-all hover:bg-emerald-50",
              "active:scale-95",
              "disabled:cursor-not-allowed disabled:opacity-50",
            ].join(" ")}
          >

            {isApproving ? (
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
            ) : (
              <>
                <CheckCircle2 size={11} strokeWidth={2.5} />
                <span className="truncate">Approve</span>
              </>
            )}

          </button>
        )}

      </div>

    </div>
  );
};

interface SocialCalendarShootPreviewProps {
  schedule: ClientShootSchedule;
  onView: () => void;
  onApprove: () => void;
  isApproving?: boolean;
}

const SocialCalendarShootPreview = ({
  schedule,
  onView,
  onApprove,
  isApproving = false,
}: SocialCalendarShootPreviewProps) => {
  return (
    <div
      className="
        group flex w-full min-w-0 flex-col
        gap-2 rounded-xl border border-[#5B21B6]
        bg-[#6D28D9] p-2 text-left text-white
        shadow-sm transition-all duration-200
        hover:-translate-y-0.5 hover:shadow-lg
      "
    >
      <div className="flex items-center gap-1.5">
        <Clapperboard size={12} className="shrink-0" />

        <span className="truncate text-[9px] font-bold">
          Client Shoot
        </span>
      </div>

      <span
        className="
          self-start rounded-md bg-white/15
          px-1.5 py-1 text-[8px] font-semibold
          capitalize
        "
      >
        {schedule.status}
      </span>

      {(schedule.start_time || schedule.end_time) && (
        <div className="flex items-center gap-1 text-[9px]">
          <Clock3 size={11} className="shrink-0" />

          <span className="truncate">
            {schedule.start_time || "--:--"}
            {" - "}
            {schedule.end_time || "--:--"}
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={onView}
        className="
          flex items-center gap-1 border-t
          border-white/20 pt-2 text-[8px]
          font-semibold text-white/80
          hover:text-white
        "
      >
        <Eye size={10} />
        View details
      </button>

      {/* CLIENT APPROVAL */}

      {schedule.status === "pending" && (
        <button
          type="button"
          onClick={onApprove}
          disabled={isApproving}
          className="
            inline-flex h-7 w-full items-center
            justify-center gap-1 rounded-lg
            bg-white px-1.5 text-[9px] font-bold
            text-emerald-700 shadow-sm
            transition-all hover:bg-emerald-50
            active:scale-95
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {isApproving ? (
            <span
              className="
                h-3 w-3 animate-spin rounded-full
                border-2 border-emerald-600
                border-t-transparent
              "
            />
          ) : (
            <>
              <CheckCircle2 size={11} strokeWidth={2.5} />
              Confirm
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default SocialCalendarCalendar;