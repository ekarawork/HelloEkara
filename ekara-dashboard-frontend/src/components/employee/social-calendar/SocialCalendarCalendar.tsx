"use client";

import { useMemo, useRef, useState } from "react";

import {
  Eye,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  CalendarDays,
  ArrowDown,
  MoveRight,
  Radio,
  Clock3,
  Clapperboard
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  EmployeeShootSchedule,
  EmployeeShootScheduleStatus,
} from "@/src/types/employee/shootSchedule.types";
import type {
  SocialCalendarPost,
  SocialCalendarPlatform,
  SocialCalendarStatus,
  SocialCalendarContentType,
} from "@/src/types/admin/socialCalendar.types";

import type {
  EmployeeSocialCalendarLive,
  SocialCalendarLiveStatus,
} from "@/src/types/employee/socialCalendarLive.types";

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

  posts: SocialCalendarPost[];
  lives?: EmployeeSocialCalendarLive[];
  shoots?: EmployeeShootSchedule[];

  onAddLive?: (liveDate: string) => void;

  onViewPost?: (post: SocialCalendarPost) => void;
  onEditPost?: (post: SocialCalendarPost) => void;
  onDeletePost?: (post: SocialCalendarPost) => void;

  onViewLive?: (live: EmployeeSocialCalendarLive) => void;
  onEditLive?: (live: EmployeeSocialCalendarLive) => void;

  onViewShoot?: (shoot: EmployeeShootSchedule) => void;
}

type CalendarItem =
  | {
      type: "post";
      data: SocialCalendarPost;
    }
  | {
      type: "live";
      data: EmployeeSocialCalendarLive;
    }
  | {
      type: "shoot";
      data: EmployeeShootSchedule;
    };

/* =========================================================
   CONSTANTS
========================================================= */

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CONTENT_TYPE_STYLES: Record<
  SocialCalendarContentType,
  {
    background: string;
    border: string;
    dot: string;
  }
> = {
  post: {
    background: "bg-[#555CCB]",
    border: "border-[#454BB0]",
    dot: "#AEB2FF",
  },
  reel: {
    background: "bg-[#7135B5]",
    border: "border-[#5D2999]",
    dot: "#D4AEFF",
  },
  carousel: {
    background: "bg-[#087F74]",
    border: "border-[#06695F]",
    dot: "#8BE8DC",
  },
  story: {
    background: "bg-[#B87908]",
    border: "border-[#996207]",
    dot: "#FFE09A",
  },
};

const CONTENT_TYPE_LABELS: Record<SocialCalendarContentType, string> = {
  post: "Post",
  reel: "Reel",
  carousel: "Carousel",
  story: "Story",
};

const PLATFORM_LABELS: Record<SocialCalendarPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

const POST_STATUS_LABELS: Record<SocialCalendarStatus, string> = {
  draft: "Draft",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  Overdue: "Overdue",
};

const POST_STATUS_STYLES: Record<SocialCalendarStatus, string> = {
  draft: "bg-amber-400/15 text-amber-100 border-amber-300/30",
  approved: "bg-emerald-400/15 text-emerald-100 border-emerald-300/30",
  scheduled: "bg-blue-400/15 text-blue-100 border-blue-300/30",
  published: "bg-indigo-300/20 text-indigo-100 border-indigo-200/30",
  Overdue: "bg-rose-400/15 text-rose-100 border-rose-300/30",
};

const LIVE_STATUS_LABELS: Record<SocialCalendarLiveStatus, string> = {
  planned: "Planned",
  live: "Live",
  completed: "Completed",
  cancelled: "Cancelled",
  Overdue: "Overdue",
};

const LIVE_STATUS_STYLES: Record<
  SocialCalendarLiveStatus,
  {
    dot: string;
    background: string;
    border: string;
    text: string;
  }
> = {
  planned: {
    dot: "bg-[#AEB2FF]",
    background: "bg-[#555CCB]",
    border: "border-[#454BB0]",
    text: "text-indigo-100",
  },
  live: {
    dot: "bg-[#8BE8DC]",
    background: "bg-[#087F74]",
    border: "border-[#06695F]",
    text: "text-teal-100",
  },
  completed: {
    dot: "bg-[#9BE7BD]",
    background: "bg-[#167A50]",
    border: "border-[#126642]",
    text: "text-emerald-100",
  },
  cancelled: {
    dot: "bg-[#CBD5E1]",
    background: "bg-[#475569]",
    border: "border-[#334155]",
    text: "text-slate-100",
  },
  Overdue: {
    dot: "bg-[#FDA4AF]",
    background: "bg-[#BE3144]",
    border: "border-[#9F2638]",
    text: "text-rose-100",
  },
};

const SHOOT_STATUS_LABELS: Record<
  EmployeeShootScheduleStatus,
  string
> = {
  pending: "Pending",
  confirmed: "Confirmed",
  delayed: "Delayed",
  completed: "Completed",
  cancelled: "Cancelled",
};

const SHOOT_STATUS_STYLES: Record<
  EmployeeShootScheduleStatus,
  {
    background: string;
    border: string;
    dot: string;
  }
> = {
  pending: {
    background: "bg-[#B87908]",
    border: "border-[#996207]",
    dot: "bg-amber-200",
  },
  confirmed: {
    background: "bg-[#2563A6]",
    border: "border-[#1D4F89]",
    dot: "bg-blue-200",
  },
  delayed: {
    background: "bg-[#C2410C]",
    border: "border-[#9A3412]",
    dot: "bg-orange-200",
  },
  completed: {
    background: "bg-[#167A50]",
    border: "border-[#126642]",
    dot: "bg-emerald-200",
  },
  cancelled: {
    background: "bg-[#475569]",
    border: "border-[#334155]",
    dot: "bg-slate-300",
  },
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

const formatPostTime = (dateString?: string | null): string => {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

const SocialCalendarCalendar = ({
  currentDate,
  posts,
  lives = [],
  shoots = [],

  onAddLive,

  onViewPost,
  onEditPost,
  onDeletePost,

  onViewLive,
  onEditLive,

  onViewShoot,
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
     CALENDAR CELLS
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
        ...Array.from({ length: 7 - remainingCells }, () => null)
      );
    }

    return cells;
  }, [calendarDays]);

  /* =========================================================
     POSTS BY DATE
  ========================================================= */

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

  /* =========================================================
     LIVES BY DATE
  ========================================================= */

  const livesByDate = useMemo(() => {
    const groupedLives: Record<
      string,
      EmployeeSocialCalendarLive[]
    > = {};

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

  /* =========================================================
   SHOOTS BY DATE
========================================================= */

const shootsByDate = useMemo(() => {
  const groupedShoots: Record<
    string,
    EmployeeShootSchedule[]
  > = {};

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthStart = formatDate(
    new Date(year, month, 1)
  );

  const monthEnd = formatDate(
    new Date(year, month + 1, 0)
  );

  shoots.forEach((shoot) => {
    if (!shoot.start_date) return;

    const startDate = shoot.start_date.slice(0, 10);

    const endDate =
      shoot.end_date?.slice(0, 10) || startDate;

    calendarDays.forEach((date) => {
      const dateString = formatDate(date);

      if (
        dateString < monthStart ||
        dateString > monthEnd ||
        dateString < startDate ||
        dateString > endDate
      ) {
        return;
      }

      if (!groupedShoots[dateString]) {
        groupedShoots[dateString] = [];
      }

      groupedShoots[dateString].push(shoot);
    });
  });

  return groupedShoots;
}, [shoots, currentDate, calendarDays]);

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

  const totalMonthLives = calendarDays.reduce((total, date) => {
    return total + (livesByDate[formatDate(date)]?.length || 0);
  }, 0);

const totalMonthShoots = calendarDays.reduce(
  (total, date) => {
    return (
      total +
      (shootsByDate[formatDate(date)]?.length || 0)
    );
  },
  0
);

const totalMonthItems =
  totalMonthPosts +
  totalMonthLives +
  totalMonthShoots;

const activeDays = calendarDays.filter((date) => {
  const dateString = formatDate(date);

  return (
    (postsByDate[dateString]?.length || 0) +
      (livesByDate[dateString]?.length || 0) +
      (shootsByDate[dateString]?.length || 0) >
    0
  );
}).length;

const datesWithItems = calendarDays.filter((date) => {
  const dateString = formatDate(date);

  return (
    (postsByDate[dateString]?.length || 0) +
      (livesByDate[dateString]?.length || 0) +
      (shootsByDate[dateString]?.length || 0) >
    0
  );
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
     TOGGLE POSTS / LIVES
  ========================================================= */

  const toggleDateItems = (dateString: string) => {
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
                {totalMonthItems} Activities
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

      <div className="grid grid-cols-4 gap-2 border-b border-slate-100 bg-slate-50/60 px-3 py-3 sm:px-5">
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

        <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 px-2.5 py-2">
          <p className="text-[8px] font-medium text-emerald-700/70 sm:text-[9px]">
            Live Activities
          </p>

          <p className="mt-0.5 text-base font-semibold text-emerald-700 sm:text-lg">
            {totalMonthLives}
          </p>
        </div>
        <div className="rounded-xl border border-orange-200/70 bg-orange-50/50 px-2.5 py-2">
      <p className="text-[8px] font-medium text-orange-700/70 sm:text-[9px]">
        Shoot Schedules
      </p>

      <p className="mt-0.5 text-base font-semibold text-orange-700 sm:text-lg">
        {totalMonthShoots}
      </p>
    </div>
      </div>

      {/* =====================================================
          JUMP TO POSTS & LIVES
      ===================================================== */}

      {datesWithItems.length > 0 && (
        <div className="border-b border-[#2E3192]/10 bg-gradient-to-r from-[#2E3192]/[0.06] via-white to-[#2E3192]/[0.025] px-3 py-3 sm:px-5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E3192]/[0.07] text-[#2E3192] shadow-sm ring-1 ring-[#2E3192]/10">
                <ArrowDown size={13} />
              </div>

              <div>
                <h4 className="text-[10px] font-semibold text-slate-800 sm:text-[11px]">
                  Jump to Posts, Lives & Shoots
                </h4>

                <p className="text-[8px] text-slate-400 sm:text-[9px]">
                  Select a date to view its scheduled activities
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-full border border-[#2E3192]/15 bg-white px-2 py-1 text-[8px] font-semibold text-[#2E3192]">
              {datesWithItems.length} Active Dates
            </span>
          </div>

          <div className="jump-posts-scroll flex gap-2 overflow-x-auto pb-3">
            {datesWithItems.map((date) => {
              const dateString = formatDate(date);

              const postCount = postsByDate[dateString]?.length || 0;
              const liveCount = livesByDate[dateString]?.length || 0;
              const shootCount =
  shootsByDate[dateString]?.length || 0;

const count =
  postCount + liveCount + shootCount;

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
              const dayLives = livesByDate[dateString] || [];
              const dayShoots = shootsByDate[dateString] || [];

             const calendarItems: CalendarItem[] = [
                ...dayPosts.map((post) => ({
                  type: "post" as const,
                  data: post,
                })),

                ...dayLives.map((live) => ({
                  type: "live" as const,
                  data: live,
                })),

                ...dayShoots.map((shoot) => ({
                  type: "shoot" as const,
                  data: shoot,
                })),
              ];

              const totalItems = calendarItems.length;

              const isToday = isSameDate(date, today);

              const isExpanded = expandedDates[dateString] || false;

              const visibleItems = isExpanded
                ? calendarItems
                : calendarItems.slice(0, 2);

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

                      {!isToday && totalItems > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-indigo-50 px-1 text-[8px] font-bold text-[#2E3192]">
                          {totalItems}
                        </span>
                      )}

                      {onAddLive && (
                        <button
                          type="button"
                          onClick={() => onAddLive(dateString)}
                          aria-label={`Add live for ${dateString}`}
                          title="Add live"
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-100 bg-emerald-50 text-emerald-600 transition-all hover:border-emerald-300 hover:bg-emerald-100 hover:text-emerald-700 active:scale-95"
                        >
                          <Radio size={12} strokeWidth={1.8} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* DAY CONTENT */}

                  {totalItems > 0 ? (
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      {visibleItems.map((item) => {
                        if (item.type === "post") {
                          const post = item.data as SocialCalendarPost;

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

                        if (item.type === "shoot") {
                          const shoot = item.data;

                          return (
                            <SocialCalendarShootPreview
                              key={`shoot-${shoot.uuid}`}
                              shoot={shoot}
                              onView={
                                onViewShoot
                                  ? () => onViewShoot(shoot)
                                  : undefined
                              }
                            />
                          );
                        }

                        const live =
                          item.data as EmployeeSocialCalendarLive;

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
                          />
                        );
                      })}
                    </div>
                  ) : (
                    /* EMPTY DAY */

                    <div className="flex min-h-[85px] flex-1 items-center justify-center rounded-lg bg-slate-50/50">
                      <span className="text-center text-[8px] text-slate-300">
                        No activities
                      </span>
                    </div>
                  )}

                  {/* SHOW MORE / LESS */}

                  {totalItems > 2 && (
                    <button
                      type="button"
                      onClick={() => toggleDateItems(dateString)}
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

<div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 bg-slate-50/70 px-3 py-3 sm:px-5">

  <span className="text-[9px] font-semibold text-slate-600">
    Live Status
  </span>

  {(
    [
      {
        label: "Planned",
        dot: "bg-[#7C83F5]",
      },
      {
        label: "Live",
        dot: "bg-[#16B5A5]",
      },
      {
        label: "Completed",
        dot: "bg-[#22A06B]",
      },
      {
        label: "Cancelled",
        dot: "bg-[#94A3B8]",
      },
      {
        label: "Overdue",
        dot: "bg-[#EF4444]",
      },
    ] as const
  ).map((item) => (
    <div
      key={item.label}
      className="flex items-center gap-1.5"
    >
      <span
        className={`h-2 w-2 rounded-full ${item.dot}`}
      />

      <span className="text-[9px] font-medium text-slate-500">
        {item.label}
      </span>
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
  post: SocialCalendarPost;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const SocialCalendarPostPreview = ({
  post,
  onView,
  onEdit,
  onDelete,
}: SocialCalendarPostPreviewProps) => {
  const typeStyle =
    CONTENT_TYPE_STYLES[post.content_type] ||
    CONTENT_TYPE_STYLES.post;

  const platformName =
    PLATFORM_LABELS[post.platform] || post.platform;

  const statusName =
    POST_STATUS_LABELS[post.status] || post.status;

  const statusStyle =
    POST_STATUS_STYLES[post.status] ||
    "bg-slate-300/15 text-slate-100 border-slate-300/30";

  const contentTypeName =
    CONTENT_TYPE_LABELS[post.content_type] || post.content_type;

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

      <div className="flex min-w-0 flex-col items-start gap-1.5">
        <div className="flex w-full min-w-0 items-center gap-1.5">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: typeStyle.dot }}
          />

          <span className="min-w-0 flex-1 truncate text-[9px] font-bold text-white">
            {platformName}
          </span>

          <span className="shrink-0 rounded-md bg-white/15 px-1.5 py-1 text-[7px] font-bold text-white">
            {contentTypeName}
          </span>
        </div>

        <span
          className={[
            "inline-flex max-w-full items-center rounded-md border",
            "px-1.5 py-1 text-[8px] font-bold leading-none",
            statusStyle,
          ].join(" ")}
        >
          {statusName}
        </span>
      </div>

      {/* CLIENT NAME */}

      {post.client?.name && (
        <p className="mt-2 truncate text-[8px] font-medium text-white/75">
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
          "mt-2.5 flex w-full min-w-0 flex-col items-start",
          "gap-1.5 rounded-lg border border-white/15",
          "bg-black/10 p-2 text-left",
          "transition-colors hover:bg-black/20",
          "focus:outline-none focus-visible:ring-2",
          "focus-visible:ring-white/60",
          "disabled:cursor-default",
        ].join(" ")}
      >
        <span className="text-[8px] font-bold uppercase tracking-wider text-white/65">
          Content
        </span>

        <span className="line-clamp-3 w-full break-words text-[9px] font-medium leading-[1.6] text-white">
          {post.note || "View post details"}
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
        <div className="mt-2 flex items-center gap-1 text-[8px] text-amber-100">
          <Clock3 size={10} />
          <span>Scheduled · {formatPostTime(post.scheduled_at)}</span>
        </div>
      )}

      {/* PUBLISHED TIME */}

      {post.status === "published" && post.published_at && (
        <div className="mt-2 flex items-center gap-1 text-[8px] text-emerald-100">
          <CheckCircle2 size={10} />
          <span>Published · {formatPostTime(post.published_at)}</span>
        </div>
      )}

      {/* ACTIONS */}

      {(onView || onEdit || onDelete) && (
        <div className="mt-2.5 flex min-w-0 items-center justify-end gap-1.5 border-t border-white/20 pt-2">
          {onView && (
            <button
              type="button"
              onClick={onView}
              aria-label="View post"
              title="View post"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-all hover:bg-white/20 active:scale-95"
            >
              <Eye size={12} />
            </button>
          )}

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label="Edit post"
              title="Edit post"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-all hover:bg-white/20 active:scale-95"
            >
              <Pencil size={12} />
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Delete post"
              title="Delete post"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-all hover:bg-rose-500/80 active:scale-95"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

/* =========================================================
   LIVE PREVIEW
========================================================= */

interface SocialCalendarLivePreviewProps {
  live: EmployeeSocialCalendarLive;
  onView?: () => void;
  onEdit?: () => void;
}

const SocialCalendarLivePreview = ({
  live,
  onView,
  onEdit,
}: SocialCalendarLivePreviewProps) => {
  const statusName =
    LIVE_STATUS_LABELS[live.status] || live.status;

  const statusStyle =
    LIVE_STATUS_STYLES[live.status] ||
    LIVE_STATUS_STYLES.planned;

  const platformName =
    live.platform === "meta" ? "Meta" : "Google";

  return (
    <div
      className={[
        "group/card relative flex w-full min-w-0 flex-col",
        "overflow-hidden rounded-xl border p-2",
        "shadow-sm transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-lg",
        statusStyle.background,
        statusStyle.border,
      ].join(" ")}
    >
      {/* PLATFORM + LIVE LABEL */}

      <div className="flex min-w-0 flex-col items-start gap-1.5">
        <div className="flex w-full min-w-0 items-center gap-1.5">
          <Radio
            size={12}
            className="shrink-0 text-white/80"
          />

          <span className="min-w-0 flex-1 truncate text-[9px] font-bold text-white">
            {platformName}
          </span>

          <span className="shrink-0 rounded-md border border-white/20 bg-black/15 px-1.5 py-1 text-[7px] font-bold text-white">
            Live Activity
          </span>
        </div>

        {/* STATUS BADGE */}

        <span
          className={[
            "inline-flex max-w-full items-center gap-1.5",
            "rounded-md border border-white/20",
            "bg-black/20 px-1.5 py-1",
            "text-[8px] font-bold leading-none text-white",
          ].join(" ")}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusStyle.dot}`}
          />

          {statusName}
        </span>
      </div>

      {/* LIVE DETAILS */}

      <button
        type="button"
        onClick={onView}
        disabled={!onView}
        title={live.notes || "View live details"}
        className={[
          "mt-2.5 flex w-full min-w-0 flex-col items-start",
          "gap-1.5 rounded-lg border border-white/20",
          "bg-black/15 p-2 text-left",
          "transition-all duration-200",
          "hover:border-white/30 hover:bg-black/25",
          "focus:outline-none focus-visible:ring-2",
          "focus-visible:ring-white/50",
          "disabled:cursor-default",
        ].join(" ")}
      >
        <span className="text-[8px] font-bold uppercase tracking-wider text-white/60">
          Live Details
        </span>

        <span className="line-clamp-3 w-full break-words text-[9px] font-medium leading-[1.6] text-white">
          {live.notes || "View live details"}
        </span>

        {onView && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[8px] font-semibold text-white/80">
            View details
            <Eye size={10} />
          </span>
        )}
      </button>

      {/* ACTIONS */}

      {(onView || onEdit) && (
        <div className="mt-2.5 flex min-w-0 items-center justify-end gap-1.5 border-t border-white/20 pt-2">
          {onView && (
            <button
              type="button"
              onClick={onView}
              aria-label="View live"
              title="View live"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-black/15 text-white transition-all hover:border-white/40 hover:bg-black/30 active:scale-95"
            >
              <Eye size={12} />
            </button>
          )}

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label="Edit live"
              title="Edit live"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-black/15 text-white transition-all hover:border-white/40 hover:bg-black/30 active:scale-95"
            >
              <Pencil size={12} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

/* =========================================================
   SHOOT SCHEDULE PREVIEW
========================================================= */

interface SocialCalendarShootPreviewProps {
  shoot: EmployeeShootSchedule;
  onView?: () => void;
}

const SocialCalendarShootPreview = ({
  shoot,
  onView,
}: SocialCalendarShootPreviewProps) => {
  const statusStyle =
    SHOOT_STATUS_STYLES[shoot.status] ||
    SHOOT_STATUS_STYLES.pending;

  const statusName =
    SHOOT_STATUS_LABELS[shoot.status] ||
    shoot.status;

  const clientName =
    [
      shoot.client?.first_name,
      shoot.client?.last_name,
    ]
      .filter(Boolean)
      .join(" ") || "Client";

  return (
    <div
      className={[
        "group/card relative flex w-full min-w-0 flex-col",
        "overflow-hidden rounded-xl border p-2",
        "shadow-sm transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-lg",
        statusStyle.background,
        statusStyle.border,
      ].join(" ")}
    >
      {/* SHOOT LABEL */}

      <div className="flex min-w-0 flex-col items-start gap-1.5">
        <div className="flex w-full min-w-0 items-center gap-1.5">
          <Clapperboard
            size={12}
            className="shrink-0 text-white/80"
          />

          <span className="min-w-0 flex-1 truncate text-[9px] font-bold text-white">
            Shoot
          </span>

          <span className="shrink-0 rounded-md border border-white/20 bg-black/15 px-1.5 py-1 text-[7px] font-bold text-white">
            Schedule
          </span>
        </div>

        {/* STATUS */}

        <span className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-white/20 bg-black/20 px-1.5 py-1 text-[8px] font-bold leading-none text-white">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusStyle.dot}`}
          />

          {statusName}
        </span>
      </div>

      {/* CLIENT */}

      <div className="mt-2 min-w-0">
        <p className="text-[8px] font-bold uppercase tracking-wider text-white/60">
          Client
        </p>

        <p className="mt-0.5 truncate text-[10px] font-semibold text-white">
          {clientName}
        </p>
      </div>

      {/* SHOOT DETAILS */}

      <button
        type="button"
        onClick={onView}
        disabled={!onView}
        title={shoot.notes || "View shoot details"}
        className={[
          "mt-2.5 flex w-full min-w-0 flex-col items-start",
          "gap-1.5 rounded-lg border border-white/20",
          "bg-black/15 p-2 text-left",
          "transition-all duration-200",
          "hover:border-white/30 hover:bg-black/25",
          "focus:outline-none focus-visible:ring-2",
          "focus-visible:ring-white/50",
          "disabled:cursor-default",
        ].join(" ")}
      >
        <span className="text-[8px] font-bold uppercase tracking-wider text-white/60">
          Shoot Details
        </span>

        <span className="line-clamp-3 w-full break-words text-[9px] font-medium leading-[1.6] text-white">
          {shoot.notes || "Scheduled shoot"}
        </span>

        {onView && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[8px] font-semibold text-white/80">
            View details
            <Eye size={10} />
          </span>
        )}
      </button>

      {/* SHOOT TIME */}

      {(shoot.start_time || shoot.end_time) && (
        <div className="mt-2 flex items-center gap-1 text-[8px] text-white/90">
          <Clock3 size={10} className="shrink-0" />

          <span>
            {shoot.start_time?.slice(0, 5) || ""}
            {shoot.start_time && shoot.end_time
              ? " - "
              : ""}
            {shoot.end_time?.slice(0, 5) || ""}
          </span>
        </div>
      )}

      {/* ACTION */}

      {onView && (
        <div className="mt-2.5 flex items-center justify-end border-t border-white/20 pt-2">
          <button
            type="button"
            onClick={onView}
            aria-label="View shoot schedule"
            title="View shoot schedule"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-black/15 text-white transition-all hover:border-white/40 hover:bg-black/30 active:scale-95"
          >
            <Eye size={12} />
          </button>
        </div>
      )}
    </div>
  );
};

export default SocialCalendarCalendar;