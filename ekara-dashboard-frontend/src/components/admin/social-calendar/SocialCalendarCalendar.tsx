"use client";

import { useMemo, useRef, useState } from "react";

import {
  Eye,
  Pencil,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  Radio,
  CalendarDays,
  ArrowDown,
  MoveRight,
  Clock3,
  FileText,
  Video,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  SocialCalendarPost,
  SocialCalendarPlatform,
  SocialCalendarStatus,
  SocialCalendarContentType,
} from "@/src/types/admin/socialCalendar.types";

import type {
  SocialCalendarLive,
  SocialCalendarLiveStatus,
} from "@/src/types/admin/socialCalendarLive.types";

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

interface SocialCalendarCalendarProps {
  currentDate: Date;

  posts: SocialCalendarPost[];
  lives?: SocialCalendarLive[];

  onAddPost?: (postDate: string) => void;
  onAddLive?: (liveDate: string) => void;

  onViewPost?: (post: SocialCalendarPost) => void;
  onEditPost?: (post: SocialCalendarPost) => void;
  onDeletePost?: (post: SocialCalendarPost) => void;

  onViewLive?: (live: SocialCalendarLive) => void;
  onEditLive?: (live: SocialCalendarLive) => void;
  onDeleteLive?: (live: SocialCalendarLive) => void;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

type CalendarItem =
  | {
      type: "post";
      data: SocialCalendarPost;
    }
  | {
      type: "live";
      data: SocialCalendarLive;
    };

/* =========================================================
   CONSTANTS
========================================================= */

const WEEK_DAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isSameDate = (
  firstDate: Date,
  secondDate: Date
): boolean => {
  return (
    firstDate.getFullYear() === secondDate.getFullYear() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getDate() === secondDate.getDate()
  );
};

const formatPostTime = (dateString: string): string => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* =========================================================
   PLATFORM CONFIG
========================================================= */

const platformLabels: Record<SocialCalendarPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

/* =========================================================
   POST STATUS CONFIG
========================================================= */

const postStatusLabels: Record<SocialCalendarStatus, string> = {
  draft: "Draft",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  Overdue: "Overdue",
};

const postStatusClasses: Record<SocialCalendarStatus, string> = {
  draft: "bg-amber-400/15 text-amber-100 border-amber-300/30",
  approved: "bg-emerald-400/15 text-emerald-100 border-emerald-300/30",
  scheduled: "bg-blue-400/15 text-blue-100 border-blue-300/30",
  published: "bg-indigo-300/20 text-indigo-100 border-indigo-200/30",
  Overdue: "bg-rose-400/15 text-rose-100 border-rose-300/30",
};

/* =========================================================
   CONTENT TYPE CONFIG
========================================================= */

const contentTypeLabels: Record<SocialCalendarContentType, string> = {
  post: "Post",
  reel: "Reel",
  carousel: "Carousel",
  story: "Story",
};

const contentTypeStyles: Record<
  SocialCalendarContentType,
  {
    background: string;
    border: string;
    dot: string;
    badge: string;
  }
> = {
  post: {
    background: "bg-[#555CCB]",
    border: "border-[#454BB0]",
    dot: "#AEB2FF",
    badge: "bg-white/15 text-white",
  },

  reel: {
    background: "bg-[#7135B5]",
    border: "border-[#5D2999]",
    dot: "#D4AEFF",
    badge: "bg-white/15 text-white",
  },

  carousel: {
    background: "bg-[#087F74]",
    border: "border-[#06695F]",
    dot: "#8BE8DC",
    badge: "bg-white/15 text-white",
  },

  story: {
    background: "bg-[#B87908]",
    border: "border-[#996207]",
    dot: "#FFE09A",
    badge: "bg-white/15 text-white",
  },
};

/* =========================================================
   LIVE STATUS CONFIG
========================================================= */

const liveStatusLabels: Record<SocialCalendarLiveStatus, string> = {
  planned: "Planned",
  live: "Live",
  completed: "Completed",
  cancelled: "Cancelled",
  Overdue: "Overdue",
};

const liveStatusClasses: Record<SocialCalendarLiveStatus, string> = {
  planned: "bg-blue-400/15 text-blue-100 border-blue-300/30",
  live: "bg-emerald-400/15 text-emerald-100 border-emerald-300/30",
  completed: "bg-green-400/15 text-green-100 border-green-300/30",
  cancelled: "bg-slate-300/15 text-slate-200 border-slate-300/30",
  Overdue: "bg-rose-400/15 text-rose-100 border-rose-300/30",
};

/* =========================================================
   COMPONENT
========================================================= */

const SocialCalendarCalendar = ({
  currentDate,
  posts,
  lives = [],
  onAddPost,
  onAddLive,
  onViewPost,
  onEditPost,
  onDeletePost,
  onViewLive,
  onEditLive,
  onDeleteLive,
}: SocialCalendarCalendarProps) => {
  const today = new Date();

  const [expandedDates, setExpandedDates] = useState<
    Record<string, boolean>
  >({});

  const dateRefs = useRef<Record<string, HTMLDivElement | null>>({});

  /* =======================================================
     CALENDAR DAYS
  ======================================================= */

  const calendarDays = useMemo<CalendarDay[]>(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

    const firstDayWeekIndex = firstDayOfMonth.getDay();

    const previousMonthLastDate = new Date(
      year,
      month,
      0
    ).getDate();

    const days: CalendarDay[] = [];

    /* PREVIOUS MONTH */

    for (
      let index = firstDayWeekIndex - 1;
      index >= 0;
      index--
    ) {
      days.push({
        date: new Date(
          year,
          month - 1,
          previousMonthLastDate - index
        ),
        isCurrentMonth: false,
      });
    }

    /* CURRENT MONTH */

    for (
      let day = 1;
      day <= totalDaysInMonth;
      day++
    ) {
      days.push({
        date: new Date(year, month, day),
        isCurrentMonth: true,
      });
    }

    /* NEXT MONTH */

    while (days.length < 42) {
      const nextDay = days.length -
        firstDayWeekIndex -
        totalDaysInMonth +
        1;

      days.push({
        date: new Date(year, month + 1, nextDay),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentDate]);

  /* =======================================================
     POSTS BY DATE
  ======================================================= */

  const postsByDate = useMemo(() => {
    const groupedPosts: Record<string, SocialCalendarPost[]> = {};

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

  /* =======================================================
     LIVES BY DATE
  ======================================================= */

  const livesByDate = useMemo(() => {
    const groupedLives: Record<string, SocialCalendarLive[]> = {};

    lives.forEach((live) => {
      if (!live.post_date) return;

      const dateString = live.post_date.slice(0, 10);

      if (!groupedLives[dateString]) {
        groupedLives[dateString] = [];
      }

      groupedLives[dateString].push(live);
    });

    return groupedLives;
  }, [lives]);

  /* =======================================================
     MONTH SUMMARY
  ======================================================= */

  const monthLabel = currentDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const currentMonthDates = calendarDays.filter(
    (day) => day.isCurrentMonth
  );

  const totalMonthPosts = currentMonthDates.reduce(
    (total, day) => {
      return (
        total +
        (postsByDate[formatDate(day.date)]?.length || 0)
      );
    },
    0
  );

  const totalMonthLives = currentMonthDates.reduce(
    (total, day) => {
      return (
        total +
        (livesByDate[formatDate(day.date)]?.length || 0)
      );
    },
    0
  );

  const activeDays = currentMonthDates.filter((day) => {
    const dateString = formatDate(day.date);

    return (
      (postsByDate[dateString]?.length || 0) > 0 ||
      (livesByDate[dateString]?.length || 0) > 0
    );
  }).length;

  const datesWithItems = currentMonthDates.filter((day) => {
    const dateString = formatDate(day.date);

    return (
      (postsByDate[dateString]?.length || 0) > 0 ||
      (livesByDate[dateString]?.length || 0) > 0
    );
  });

  /* =======================================================
     SCROLL TO DATE
  ======================================================= */

  const scrollToDate = (dateString: string) => {
    dateRefs.current[dateString]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  /* =======================================================
     TOGGLE DATE ITEMS
  ======================================================= */

  const toggleDatePosts = (dateString: string) => {
    setExpandedDates((previous) => ({
      ...previous,
      [dateString]: !previous[dateString],
    }));
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`${poppins.className} relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.045)]`}
    >
      {/* TOP ACCENT */}

      <div className="h-1 w-full shrink-0 bg-gradient-to-r from-[#2E3192] via-indigo-500 to-blue-400" />

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="relative shrink-0 overflow-hidden border-b border-slate-100 px-3 py-4 sm:px-5">
        <div className="pointer-events-none absolute -right-10 -top-16 h-32 w-32 rounded-full bg-indigo-100/50 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2E3192] text-white shadow-md shadow-indigo-200/70">
              <CalendarDays size={18} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <h3 className="text-[13px] font-semibold tracking-tight text-slate-800 sm:text-sm">
                Social Calendar
              </h3>

              <p className="mt-0.5 text-[9px] text-slate-400 sm:text-[10px]">
                Manage posts and ads live activities
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />

              <span className="text-[9px] font-medium text-slate-500">
                {totalMonthPosts + totalMonthLives} Activities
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

      <div className="grid shrink-0 grid-cols-3 gap-2 border-b border-slate-100 bg-slate-50/60 px-3 py-3 sm:px-5">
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
            Ads Lives
          </p>

          <p className="mt-0.5 text-base font-semibold text-emerald-600 sm:text-lg">
            {totalMonthLives}
          </p>
        </div>

        <div className="rounded-xl border border-[#2E3192]/15 bg-[#2E3192]/[0.06] px-2.5 py-2">
          <p className="text-[8px] font-medium text-[#2E3192]/70 sm:text-[9px]">
            Active Days
          </p>

          <p className="mt-0.5 text-base font-semibold text-[#2E3192] sm:text-lg">
            {activeDays}
          </p>
        </div>
      </div>

      {/* =====================================================
          JUMP TO ACTIVITIES
      ===================================================== */}

      {datesWithItems.length > 0 && (
        <div className="shrink-0 border-b border-[#2E3192]/10 bg-gradient-to-r from-[#2E3192]/[0.06] via-white to-[#2E3192]/[0.025] px-3 py-3 sm:px-5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E3192]/[0.07] text-[#2E3192] shadow-sm ring-1 ring-[#2E3192]/10">
                <ArrowDown size={13} />
              </div>

              <div>
                <h4 className="text-[10px] font-semibold text-slate-800 sm:text-[11px]">
                  Jump to Activities
                </h4>

                <p className="text-[8px] text-slate-400 sm:text-[9px]">
                  Select a date to view scheduled content
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-full border border-[#2E3192]/15 bg-white px-2 py-1 text-[8px] font-semibold text-[#2E3192]">
              {datesWithItems.length} Active Dates
            </span>
          </div>

          <div className="jump-posts-scroll flex gap-2 overflow-x-auto pb-3">
            {datesWithItems.map(({ date }) => {
              const dateString = formatDate(date);

              const postCount =
                postsByDate[dateString]?.length || 0;

              const liveCount =
                livesByDate[dateString]?.length || 0;

              const count = postCount + liveCount;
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
          MONTHLY CALENDAR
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

          {/* CALENDAR GRID */}

          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map(({ date, isCurrentMonth }, index) => {
              const dateString = formatDate(date);

              const dayPosts = postsByDate[dateString] || [];
              const dayLives = livesByDate[dateString] || [];

              const calendarItems: CalendarItem[] = [
                ...dayPosts.map((post) => ({
                  type: "post" as const,
                  data: post,
                })),
                ...dayLives.map((live) => ({
                  type: "live" as const,
                  data: live,
                })),
              ];

              const totalItems = calendarItems.length;

              const isToday = isSameDate(date, today);

              const isExpanded =
                expandedDates[dateString] || false;

              const visibleItems = isExpanded
                ? calendarItems
                : calendarItems.slice(0, 2);

              return (
                <div
                  key={`${dateString}-${index}`}
                  ref={(element) => {
                    dateRefs.current[dateString] = element;
                  }}
                  className={[
                    "group/day relative flex min-h-[155px] min-w-0 flex-col",
                    "scroll-mt-4 overflow-hidden rounded-xl border p-2",
                    "transition-all duration-200",
                    isToday
                      ? "border-[#2E3192]/40 bg-indigo-50/50 shadow-[0_3px_12px_rgba(46,49,146,0.08)]"
                      : isCurrentMonth
                        ? "border-slate-200/80 bg-white hover:border-indigo-200 hover:bg-indigo-50/20 hover:shadow-sm"
                        : "border-slate-100 bg-slate-50/60 opacity-70",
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
                          : isCurrentMonth
                            ? "bg-slate-50 text-slate-700 group-hover/day:bg-indigo-50 group-hover/day:text-[#2E3192]"
                            : "bg-slate-100 text-slate-400",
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

                      {!isToday && totalItems > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-indigo-50 px-1 text-[8px] font-bold text-[#2E3192]">
                          {totalItems}
                        </span>
                      )}

                      {/* ADD POST */}

                      <button
                        type="button"
                        onClick={() => onAddPost?.(dateString)}
                        disabled={!onAddPost}
                        aria-label={`Add post for ${dateString}`}
                        title="Add post"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus size={13} />
                      </button>

                      {/* ADD LIVE */}

                      <button
                        type="button"
                        onClick={() => onAddLive?.(dateString)}
                        disabled={!onAddLive}
                        aria-label={`Add ads live for ${dateString}`}
                        title="Add ads live"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50 text-emerald-600 transition-all hover:border-emerald-300 hover:bg-white hover:text-emerald-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Radio size={12} />
                      </button>
                    </div>
                  </div>

                  {/* DAY CONTENT */}

                  {totalItems > 0 ? (
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      {visibleItems.map((item) => {
                        if (item.type === "post") {
                          const post = item.data;

                          return (
                            <SocialCalendarPostPreview
                              key={`post-${post.uuid}`}
                              post={post}
                              onView={
                                onViewPost
                                  ? () => onViewPost(post)
                                  : undefined
                              }
                              onEdit={
                                onEditPost
                                  ? () => onEditPost(post)
                                  : undefined
                              }
                              onDelete={
                                onDeletePost
                                  ? () => onDeletePost(post)
                                  : undefined
                              }
                            />
                          );
                        }

                        const live = item.data;

                        return (
                          <SocialCalendarLivePreview
                            key={`live-${live.uuid}`}
                            live={live}
                            onView={
                              onViewLive
                                ? () => onViewLive(live)
                                : undefined
                            }
                            onEdit={
                              onEditLive
                                ? () => onEditLive(live)
                                : undefined
                            }
                            onDelete={
                              onDeleteLive
                                ? () => onDeleteLive(live)
                                : undefined
                            }
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex min-h-[85px] flex-1 items-center justify-center rounded-lg bg-slate-50/60">
                      <span className="text-center text-[8px] text-slate-300">
                        No activities
                      </span>
                    </div>
                  )}

                  {/* SHOW MORE / LESS */}

                  {totalItems > 2 && (
                    <button
                      type="button"
                      onClick={() => toggleDatePosts(dateString)}
                      aria-expanded={isExpanded}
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

      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 bg-slate-50/70 px-3 py-3 sm:px-5">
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

            <span className="text-[9px] text-slate-500">
              {label}
            </span>
          </div>
        ))}

        <span className="ml-auto flex items-center gap-1.5 text-[9px] text-slate-500">
          <span className="h-2 w-2 rounded-sm bg-emerald-500" />
          Ads Live
        </span>
      </div>
    </div>
  );
};

/* =========================================================
   POST PREVIEW TYPES
========================================================= */

interface SocialCalendarPostPreviewProps {
  post: SocialCalendarPost;

  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

/* =========================================================
   POST PREVIEW
========================================================= */

const SocialCalendarPostPreview = ({
  post,
  onView,
  onEdit,
  onDelete,
}: SocialCalendarPostPreviewProps) => {
  const typeStyle = contentTypeStyles[post.content_type];

  const platformName =
    platformLabels[post.platform] || post.platform;

  const typeName =
    contentTypeLabels[post.content_type] || post.content_type;

  const statusName =
    postStatusLabels[post.status] || post.status;

  const statusClass =
    postStatusClasses[post.status] ||
    "bg-slate-400/15 text-slate-100 border-slate-300/30";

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
      {/* PLATFORM + CONTENT TYPE */}

      <div className="flex min-w-0 items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: typeStyle.dot }}
          />

          <span className="truncate text-[9px] font-bold text-white">
            {platformName}
          </span>
        </div>

        <span
          className={`shrink-0 rounded-md px-1.5 py-1 text-[7px] font-bold ${typeStyle.badge}`}
        >
          {typeName}
        </span>
      </div>

      {/* CLIENT */}

      {post.client?.name && (
        <p className="mt-1 truncate text-[8px] font-medium text-white/65">
          {post.client.name}
        </p>
      )}

      {/* POST CONTENT */}

      <button
        type="button"
        onClick={onView}
        disabled={!onView}
        title={post.note || "View post details"}
        className={[
          "mt-2 flex w-full min-w-0 flex-col items-start gap-1.5",
          "rounded-lg border border-white/15 bg-black/10 p-2 text-left",
          "transition-colors hover:bg-black/20",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
          "disabled:cursor-default",
        ].join(" ")}
      >
        <span className="text-[8px] font-bold uppercase tracking-wider text-white/65">
          Content
        </span>

        <span className="line-clamp-3 w-full break-words text-[9px] font-medium leading-[1.6] text-white">
          {post.note || "No content description"}
        </span>

        {onView && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[8px] font-semibold text-white/75">
            View details
            <Eye size={10} />
          </span>
        )}
      </button>

      {/* SCHEDULED TIME */}

      {post.status === "scheduled" && post.scheduled_at && (
        <div className="mt-2 flex items-center gap-1 text-[8px] text-white/80">
          <Clock3 size={10} />

          <span className="truncate">
            {formatPostTime(post.scheduled_at)}
          </span>
        </div>
      )}

      {/* PUBLISHED TIME */}

      {post.status === "published" && post.published_at && (
        <div className="mt-2 flex items-center gap-1 text-[8px] text-white/80">
          <CheckCircle2 size={10} />

          <span className="truncate">
            Published · {formatPostTime(post.published_at)}
          </span>
        </div>
      )}

      {/* STATUS + ACTIONS */}

      <div className="mt-2.5 flex min-w-0 items-center justify-between gap-1 border-t border-white/20 pt-2">
        <span
          className={`inline-flex max-w-[65%] shrink-0 truncate rounded-md border px-1.5 py-1 text-[7px] font-bold ${statusClass}`}
        >
          {statusName}
        </span>

        <div className="flex shrink-0 items-center gap-0.5">
          {onView && (
            <button
              type="button"
              onClick={onView}
              aria-label="View post"
              title="View post"
              className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-white/15 hover:text-white active:scale-95"
            >
              <Eye size={11} />
            </button>
          )}

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label="Edit post"
              title="Edit post"
              className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-white/15 hover:text-white active:scale-95"
            >
              <Pencil size={11} />
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Delete post"
              title="Delete post"
              className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-red-500/30 hover:text-white active:scale-95"
            >
              <Trash2 size={11} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   LIVE PREVIEW TYPES
========================================================= */

interface SocialCalendarLivePreviewProps {
  live: SocialCalendarLive;

  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

/* =========================================================
   LIVE PREVIEW
========================================================= */

const SocialCalendarLivePreview = ({
  live,
  onView,
  onEdit,
  onDelete,
}: SocialCalendarLivePreviewProps) => {
  const platformName =
    live.platform === "meta" ? "Meta" : "Google";

  const employeeName = [
    live.employee?.first_name,
    live.employee?.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  const statusName =
    liveStatusLabels[live.status] || live.status;

  const statusClass =
    liveStatusClasses[live.status] ||
    "bg-slate-400/15 text-slate-100 border-slate-300/30";

  return (
    <div className="group/card relative flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#06695F] bg-[#087F74] p-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      {/* PLATFORM + LIVE LABEL */}

      <div className="flex min-w-0 items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <Radio size={11} className="shrink-0 text-[#8BE8DC]" />

          <span className="truncate text-[9px] font-bold text-white">
            {platformName}
          </span>
        </div>

        <span className="shrink-0 rounded-md bg-white/15 px-1.5 py-1 text-[7px] font-bold text-white">
          ADS LIVE
        </span>
      </div>

      {/* EMPLOYEE */}

      {employeeName && (
        <p className="mt-1 truncate text-[8px] font-medium text-white/65">
          {employeeName}
        </p>
      )}

      {/* LIVE CONTENT */}

      <button
        type="button"
        onClick={onView}
        disabled={!onView}
        title={live.notes || "View live details"}
        className={[
          "mt-2 flex w-full min-w-0 flex-col items-start gap-1.5",
          "rounded-lg border border-white/15 bg-black/10 p-2 text-left",
          "transition-colors hover:bg-black/20",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
          "disabled:cursor-default",
        ].join(" ")}
      >
        <span className="text-[8px] font-bold uppercase tracking-wider text-white/65">
          Live Details
        </span>

        <span className="line-clamp-3 w-full break-words text-[9px] font-medium leading-[1.6] text-white">
          {live.notes || "No live description"}
        </span>

        {onView && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[8px] font-semibold text-white/75">
            View details
            <Eye size={10} />
          </span>
        )}
      </button>

      {/* STATUS + ACTIONS */}

      <div className="mt-2.5 flex min-w-0 items-center justify-between gap-1 border-t border-white/20 pt-2">
        <span
          className={`inline-flex max-w-[65%] shrink-0 truncate rounded-md border px-1.5 py-1 text-[7px] font-bold ${statusClass}`}
        >
          {statusName}
        </span>

        <div className="flex shrink-0 items-center gap-0.5">
          {onView && (
            <button
              type="button"
              onClick={onView}
              aria-label="View live"
              title="View live"
              className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-white/15 hover:text-white active:scale-95"
            >
              <Eye size={11} />
            </button>
          )}

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label="Edit live"
              title="Edit live"
              className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-white/15 hover:text-white active:scale-95"
            >
              <Pencil size={11} />
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Delete live"
              title="Delete live"
              className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-red-500/30 hover:text-white active:scale-95"
            >
              <Trash2 size={11} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SocialCalendarCalendar;