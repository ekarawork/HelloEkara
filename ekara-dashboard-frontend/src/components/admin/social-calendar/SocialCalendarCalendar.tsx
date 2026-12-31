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
  Video,
  Camera,
  UserRound,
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

import type {
  ShootSchedule,
} from "@/src/types/admin/shootSchedule.types";
import SocialCalendarShootScheduleCard from "./SocialCalendarShootScheduleCard";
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
  shootSchedules?: ShootSchedule[];

  onAddPost?: (postDate: string) => void;
  onAddLive?: (liveDate: string) => void;
  onAddShootSchedule?: (date: string) => void;

  onViewPost?: (post: SocialCalendarPost) => void;
  onEditPost?: (post: SocialCalendarPost) => void;
  onDeletePost?: (post: SocialCalendarPost) => void;

  onViewLive?: (live: SocialCalendarLive) => void;
  onEditLive?: (live: SocialCalendarLive) => void;
  onDeleteLive?: (live: SocialCalendarLive) => void;

  onViewShootSchedule?: (schedule: ShootSchedule) => void;
  onEditShootSchedule?: (schedule: ShootSchedule) => void;
  onDeleteShootSchedule?: (schedule: ShootSchedule) => void;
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
    }
  | {
      type: "shoot";
      data: ShootSchedule;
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

const formatShootTime = (time?: string | null): string => {
  if (!time) return "";

  const match = time.match(/^(\d{1,2}):(\d{2})/);

  if (!match) return time;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours > 23 || minutes > 59) return time;

  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;

  return `${String(hour12).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")} ${period}`;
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
  shootSchedules = [],

  onAddPost,
  onAddLive,
  onAddShootSchedule,

  onViewPost,
  onEditPost,
  onDeletePost,

  onViewLive,
  onEditLive,
  onDeleteLive,

  onViewShootSchedule,
  onEditShootSchedule,
  onDeleteShootSchedule,
}: SocialCalendarCalendarProps) => {
  const today = new Date();

  const [expandedDates, setExpandedDates] = useState<
    Record<string, boolean>
  >({});

  const dateRefs = useRef<
    Record<string, HTMLDivElement | null>
  >({});

  /* =======================================================
     CALENDAR DAYS
  ======================================================= */

  const calendarDays = useMemo<CalendarDay[]>(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);

    const totalDaysInMonth = new Date(
      year,
      month + 1,
      0
    ).getDate();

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

    for (let day = 1; day <= totalDaysInMonth; day++) {
      days.push({
        date: new Date(year, month, day),
        isCurrentMonth: true,
      });
    }

    /* NEXT MONTH */

    while (days.length < 42) {
      const nextDay =
        days.length -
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
    const grouped: Record<string, SocialCalendarPost[]> = {};

    posts.forEach((post) => {
      if (!post.post_date) return;

      const dateString = post.post_date.slice(0, 10);

      if (!grouped[dateString]) {
        grouped[dateString] = [];
      }

      grouped[dateString].push(post);
    });

    return grouped;
  }, [posts]);

  /* =======================================================
     LIVES BY DATE
  ======================================================= */

  const livesByDate = useMemo(() => {
    const grouped: Record<string, SocialCalendarLive[]> = {};

    lives.forEach((live) => {
      if (!live.post_date) return;

      const dateString = live.post_date.slice(0, 10);

      if (!grouped[dateString]) {
        grouped[dateString] = [];
      }

      grouped[dateString].push(live);
    });

    return grouped;
  }, [lives]);

  /* =======================================================
     SHOOT SCHEDULES BY DATE

     Multi-day shoots appear on each scheduled day.
  ======================================================= */

  const shootsByDate = useMemo(() => {
    const grouped: Record<string, ShootSchedule[]> = {};

    calendarDays.forEach(({ date }) => {
      const dateString = formatDate(date);

      const matchingSchedules = shootSchedules.filter(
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

      if (matchingSchedules.length > 0) {
        grouped[dateString] = matchingSchedules;
      }
    });

    return grouped;
  }, [shootSchedules, calendarDays]);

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
    (total, day) =>
      total + (postsByDate[formatDate(day.date)]?.length || 0),
    0
  );

  const totalMonthLives = currentMonthDates.reduce(
    (total, day) =>
      total + (livesByDate[formatDate(day.date)]?.length || 0),
    0
  );

  // Count each shoot once, even when it spans multiple days.

  const totalMonthShoots = shootSchedules.filter((schedule) => {
    if (!schedule.start_date) return false;

    const firstDate = formatDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      )
    );

    const lastDate = formatDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0
      )
    );

    const startDate = schedule.start_date.slice(0, 10);

    const endDate =
      schedule.end_date?.slice(0, 10) || startDate;

    return startDate <= lastDate && endDate >= firstDate;
  }).length;

  const datesWithItems = currentMonthDates.filter((day) => {
    const dateString = formatDate(day.date);

    return (
      (postsByDate[dateString]?.length || 0) > 0 ||
      (livesByDate[dateString]?.length || 0) > 0 ||
      (shootsByDate[dateString]?.length || 0) > 0
    );
  });

  const activeDays = datesWithItems.length;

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
                Manage posts, ads live and client shoot schedules
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />

              <span className="text-[9px] font-medium text-slate-500">
                {totalMonthPosts +
                  totalMonthLives +
                  totalMonthShoots}{" "}
                Activities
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

      <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-slate-100 bg-slate-50/60 px-3 py-3 sm:grid-cols-4 sm:px-5">
        <SummaryCard
          label="Total Posts"
          value={totalMonthPosts}
          color="text-slate-800"
        />

        <SummaryCard
          label="Ads Lives"
          value={totalMonthLives}
          color="text-emerald-600"
        />

        <SummaryCard
          label="Shoot Schedules"
          value={totalMonthShoots}
          color="text-purple-600"
        />

        <SummaryCard
          label="Active Days"
          value={activeDays}
          color="text-[#2E3192]"
        />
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
                  Select a date to view scheduled activities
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

              const count =
                (postsByDate[dateString]?.length || 0) +
                (livesByDate[dateString]?.length || 0) +
                (shootsByDate[dateString]?.length || 0);

              const isToday = isSameDate(date, today);

              return (
                <button
                  key={dateString}
                  type="button"
                  onClick={() => scrollToDate(dateString)}
                  title={`Jump to ${dateString}`}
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
                        isToday
                          ? "text-indigo-100"
                          : "text-slate-400",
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
                        : "bg-indigo-50 text-indigo-600",
                    ].join(" ")}
                  >
                    {count}
                  </span>

                  <MoveRight
                    size={11}
                    className={
                      isToday
                        ? "text-indigo-100"
                        : "text-slate-300"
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
            {calendarDays.map(({ date, isCurrentMonth }) => {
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

                ...dayShoots.map((schedule) => ({
                  type: "shoot" as const,
                  data: schedule,
                })),
              ];

              const totalItems = calendarItems.length;

              const isToday = isSameDate(date, today);

              const isExpanded =
                expandedDates[dateString] || false;

             const visibleItems = isExpanded
  ? calendarItems
  : [
      ...calendarItems.filter(
        (item) => item.type === "shoot"
      ),
      ...calendarItems.filter(
        (item) => item.type !== "shoot"
      ),
    ].slice(0, 2);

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
                      : isCurrentMonth
                        ? "border-slate-200/80 bg-white hover:border-indigo-200 hover:bg-indigo-50/20 hover:shadow-sm"
                        : "border-slate-100 bg-slate-50/60 opacity-70",
                  ].join(" ")}
                >
                  {/* DATE HEADER */}

                  <div className="mb-2 flex min-w-0 flex-wrap items-center justify-between gap-1">
                    <span
                      className={[
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold transition-colors",
                        isToday
                          ? "bg-[#2E3192] text-white shadow-sm"
                          : isCurrentMonth
                            ? "bg-slate-50 text-slate-700 group-hover/day:bg-indigo-50 group-hover/day:text-[#2E3192]"
                            : "bg-slate-100 text-slate-400",
                      ].join(" ")}
                    >
                      {date.getDate()}
                    </span>

                    <div className="flex flex-wrap items-center gap-1">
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

                      {onAddPost && (
                        <button
                          type="button"
                          onClick={() => onAddPost(dateString)}
                          aria-label={`Add post for ${dateString}`}
                          title="Add post"
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95"
                        >
                          <Plus size={13} />
                        </button>
                      )}

                      {/* ADD LIVE */}

                      {onAddLive && (
                        <button
                          type="button"
                          onClick={() => onAddLive(dateString)}
                          aria-label={`Add ads live for ${dateString}`}
                          title="Add ads live"
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50 text-emerald-600 transition-all hover:border-emerald-300 hover:bg-white hover:text-emerald-700 active:scale-95"
                        >
                          <Radio size={12} />
                        </button>
                      )}

                      {/* ADD SHOOT SCHEDULE */}

                      {onAddShootSchedule && (
                        <button
                          type="button"
                          onClick={() =>
                            onAddShootSchedule(dateString)
                          }
                          aria-label={`Add shoot schedule for ${dateString}`}
                          title="Add shoot schedule"
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-purple-100 bg-purple-50 text-purple-600 transition-all hover:border-purple-300 hover:bg-white hover:text-purple-700 active:scale-95"
                        >
                          <Camera size={12} />
                        </button>
                      )}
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

                        if (item.type === "live") {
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
                        }

                        const schedule = item.data;

                        return (
                          <SocialCalendarShootScheduleCard
                            key={`shoot-${schedule.uuid}`}
                            schedule={schedule}
                            compact
                            onView={onViewShootSchedule}
                            onEdit={onEditShootSchedule}
                            onDelete={onDeleteShootSchedule}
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
                      className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-[#2E3192]/15 bg-[#2E3192]/[0.05] px-1 py-1.5 text-[8px] font-semibold text-[#2E3192] transition-colors hover:bg-[#2E3192]/10"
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
          Activity Types
        </span>

        {(
          [
            ["Post", "#555CCB"],
            ["Reel", "#7135B5"],
            ["Carousel", "#087F74"],
            ["Story", "#B87908"],
            ["Ads Live", "#087F74"],
            ["Shoot Schedule", "#9333EA"],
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
      </div>
    </div>
  );
};

/* =========================================================
   SUMMARY CARD
========================================================= */

function SummaryCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-2.5 py-2">
      <p className="text-[8px] font-medium text-slate-400 sm:text-[9px]">
        {label}
      </p>

      <p className={`mt-0.5 text-base font-semibold sm:text-lg ${color}`}>
        {value}
      </p>
    </div>
  );
}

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
        className="mt-2 flex w-full min-w-0 flex-col items-start gap-1.5 rounded-lg border border-white/15 bg-black/10 p-2 text-left transition-colors hover:bg-black/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:cursor-default"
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

      <div className="mt-2.5 flex min-w-0 flex-wrap items-center justify-between gap-1 border-t border-white/20 pt-2">
        <span
          className={`inline-flex rounded-md border px-1.5 py-1 text-[7px] font-bold ${statusClass}`}
        >
          {statusName}
        </span>

        <PreviewActions
          label="post"
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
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
        className="mt-2 flex w-full min-w-0 flex-col items-start gap-1.5 rounded-lg border border-white/15 bg-black/10 p-2 text-left transition-colors hover:bg-black/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:cursor-default"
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

      <div className="mt-2.5 flex min-w-0 flex-wrap items-center justify-between gap-1 border-t border-white/20 pt-2">
        <span
          className={`inline-flex rounded-md border px-1.5 py-1 text-[7px] font-bold ${statusClass}`}
        >
          {statusName}
        </span>

        <PreviewActions
          label="live"
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
};

/* =========================================================
   SHARED PREVIEW ACTIONS
========================================================= */

function PreviewActions({
  label,
  onView,
  onEdit,
  onDelete,
}: {
  label: string;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      {onView && (
        <button
          type="button"
          onClick={onView}
          aria-label={`View ${label}`}
          title={`View ${label}`}
          className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-white/15 hover:text-white active:scale-95"
        >
          <Eye size={11} />
        </button>
      )}

      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${label}`}
          title={`Edit ${label}`}
          className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-white/15 hover:text-white active:scale-95"
        >
          <Pencil size={11} />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${label}`}
          title={`Delete ${label}`}
          className="flex h-6 w-6 items-center justify-center rounded-md text-white/75 transition-all hover:bg-red-500/30 hover:text-white active:scale-95"
        >
          <Trash2 size={11} />
        </button>
      )}
    </div>
  );
}

export default SocialCalendarCalendar;