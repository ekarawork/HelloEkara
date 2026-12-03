
"use client";

import { useMemo, useState } from "react";

import {
  Eye,
  Pencil,
  Plus,
  Trash2,
  ChevronUp,
  Clock3,
  CheckCircle2,
  Radio,
} from "lucide-react";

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

/* ========================= TYPES ========================= */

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

/* ========================= CONSTANTS ========================= */

const WEEK_DAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

/* ========================= HELPERS ========================= */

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

/* ========================= COMPONENT ========================= */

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

  /* ========================= EXPAND / COLLAPSE ========================= */

  const toggleDatePosts = (dateString: string) => {
    setExpandedDates((previous) => ({
      ...previous,
      [dateString]: !previous[dateString],
    }));
  };

  /* ========================= CALENDAR DAYS ========================= */

  const calendarDays = useMemo<CalendarDay[]>(() => {
    const year = currentDate.getFullYear();

    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);

    const lastDayOfMonth = new Date(year, month + 1, 0);

    const firstDayWeekIndex = firstDayOfMonth.getDay();

    const totalDaysInMonth = lastDayOfMonth.getDate();

    const previousMonthLastDate = new Date(
      year,
      month,
      0
    ).getDate();

    const days: CalendarDay[] = [];

    /* ========================= PREVIOUS MONTH ========================= */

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

    /* ========================= CURRENT MONTH ========================= */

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

    /* ========================= NEXT MONTH ========================= */

    const remainingDays = 42 - days.length;

    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        date: new Date(year, month + 1, day),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentDate]);

  /* ========================= GROUP POSTS BY DATE ========================= */

  const postsByDate = useMemo(() => {
    const groupedPosts: Record<string, SocialCalendarPost[]> = {};

    posts.forEach((post) => {
      if (!post.post_date) {
        return;
      }

      const dateString = post.post_date.slice(0, 10);

      if (!groupedPosts[dateString]) {
        groupedPosts[dateString] = [];
      }

      groupedPosts[dateString].push(post);
    });

    return groupedPosts;
  }, [posts]);

  /* ========================= GROUP LIVES BY DATE ========================= */

  const livesByDate = useMemo(() => {
    const groupedLives: Record<string, SocialCalendarLive[]> = {};

    lives.forEach((live) => {
      if (!live.post_date) {
        return;
      }

      const dateString = live.post_date.slice(0, 10);

      if (!groupedLives[dateString]) {
        groupedLives[dateString] = [];
      }

      groupedLives[dateString].push(live);
    });

    return groupedLives;
  }, [lives]);

  /* ========================= RENDER ========================= */

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">

      <div className="min-w-[900px]">

        {/* ========================= WEEK HEADER ========================= */}

        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">

          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="border-r border-slate-100 px-1.5 py-2.5 text-center text-[9px] font-semibold uppercase tracking-wide text-slate-500 last:border-r-0 sm:px-2 sm:py-3 sm:text-[10px]"
            >
              {day}
            </div>
          ))}

        </div>

        {/* ========================= CALENDAR GRID ========================= */}

        <div className="grid min-w-[900px] grid-cols-7">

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

            const isExpanded =
              expandedDates[dateString] || false;

            const visibleItems = isExpanded
              ? calendarItems
              : calendarItems.slice(0, 3);

            const isToday = isSameDate(date, today);

            return (
              <div
                key={`${dateString}-${index}`}
                className={[
                  "group relative min-h-[130px] border-b border-r border-slate-100 p-1.5 transition-colors sm:min-h-[140px] sm:p-2",
                  "hover:bg-slate-50/70",
                  !isCurrentMonth
                    ? "bg-slate-50/50"
                    : "bg-white",
                ].join(" ")}
              >
                {/* ========================= DATE HEADER ========================= */}

                <div className="mb-2 flex items-center justify-between gap-1">

                  {/* DATE */}

                  <span
                    className={[
                      "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[10px] font-medium sm:h-7 sm:min-w-7 sm:text-[10px]",
                      isToday
                        ? "bg-[#2E3192] font-semibold text-white"
                        : isCurrentMonth
                          ? "text-slate-700"
                          : "text-slate-300",
                    ].join(" ")}
                  >
                    {date.getDate()}
                  </span>

                  {/* ADD ACTIONS */}

                  <div className="flex items-center gap-1">

                    {/* ADD POST */}

                    <button
                      type="button"
                      onClick={() => onAddPost?.(dateString)}
                      disabled={!onAddPost}
                      aria-label={`Add post for ${dateString}`}
                      title="Add post"
                      className={[
                        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                        "border border-transparent bg-slate-50 text-slate-400",
                        "transition-all duration-200",
                        "hover:border-slate-200 hover:bg-white hover:text-[#2E3192]",
                        "active:scale-95",
                        "focus:outline-none focus:ring-2 focus:ring-[#2E3192]/10",
                        "disabled:cursor-not-allowed disabled:opacity-40",
                      ].join(" ")}
                    >
                      <Plus size={14} strokeWidth={1.8} />
                    </button>

                    {/* ADD LIVE */}

                    <button
                      type="button"
                      onClick={() => onAddLive?.(dateString)}
                      disabled={!onAddLive}
                      aria-label={`Add live for ${dateString}`}
                      title="Add live"
                      className={[
                        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                        "border border-transparent bg-emerald-50 text-emerald-600",
                        "transition-all duration-200",
                        "hover:border-emerald-200 hover:bg-white hover:text-emerald-700",
                        "active:scale-95",
                        "focus:outline-none focus:ring-2 focus:ring-emerald-500/10",
                        "disabled:cursor-not-allowed disabled:opacity-40",
                      ].join(" ")}
                    >
                      <Radio size={13} strokeWidth={1.8} />
                    </button>

                  </div>

                </div>

                {/* ========================= RECORD COUNT ========================= */}

                {totalItems > 0 && (
                  <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">

                    {dayPosts.length > 0 && (
                      <span className="text-[8px] font-medium text-slate-400 sm:text-[9px]">
                        {dayPosts.length}{" "}
                        {dayPosts.length === 1 ? "post" : "posts"}
                      </span>
                    )}

                    {dayLives.length > 0 && (
                      <span className="text-[8px] font-medium text-emerald-600 sm:text-[9px]">
                        {dayLives.length}{" "}
                        {dayLives.length === 1 ? "live" : "lives"}
                      </span>
                    )}

                  </div>
                )}

                {/* ========================= POSTS + LIVES ========================= */}

                <div className="space-y-1.5">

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

                  {/* ========================= MORE / LESS ========================= */}

                  {totalItems > 3 && (
                    <button
                      type="button"
                      onClick={() => toggleDatePosts(dateString)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-center gap-1 rounded-md border border-slate-100 bg-slate-50 px-2 py-1.5 text-[8px] font-medium text-slate-500 transition-all hover:border-slate-200 hover:bg-white hover:text-[#2E3192] sm:text-[9px]"
                    >
                      {isExpanded ? (
                        <>
                          Show less

                          <ChevronUp
                            size={11}
                            strokeWidth={1.8}
                          />
                        </>
                      ) : (
                        <>+ {totalItems - 3} more</>
                      )}
                    </button>
                  )}

                </div>

              </div>
            );
          })}

        </div>

      </div>

    </div>
  );
};

/* ========================= POST PREVIEW TYPES ========================= */

interface SocialCalendarPostPreviewProps {
  post: SocialCalendarPost;

  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

/* ========================= POST STATUS CONFIG ========================= */

const statusLabels: Record<SocialCalendarStatus, string> = {
  draft: "Draft",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  Overdue: "Overdue",
};

const statusClasses: Record<SocialCalendarStatus, string> = {
  draft: "bg-slate-50 text-slate-600 border-slate-200",
  approved: "bg-blue-50 text-blue-600 border-blue-100",
  scheduled: "bg-amber-50 text-amber-600 border-amber-100",
  published: "bg-green-50 text-green-600 border-green-100",
  Overdue: "bg-red-50 text-red-600 border-red-100",
};

/* ========================= CONTENT TYPE CONFIG ========================= */

const contentTypeLabel: Record<SocialCalendarContentType, string> = {
  post: "Post",
  reel: "Reel",
  carousel: "Carousel",
  story: "Story",
};

const contentTypeColor: Record<SocialCalendarContentType, string> = {
  post: "#7C83F5",
  reel: "#9254DE",
  carousel: "#16B5A5",
  story: "#F2A51A",
};

const contentTypeBg: Record<SocialCalendarContentType, string> = {
  post: "#F1F2FF",
  reel: "#F6F0FF",
  carousel: "#ECFAF8",
  story: "#FFF7E8",
};

/* ========================= PLATFORM CONFIG ========================= */

const platformLabel: Record<SocialCalendarPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

/* ========================= POST PREVIEW COMPONENT ========================= */

const SocialCalendarPostPreview = ({
  post,
  onView,
  onEdit,
  onDelete,
}: SocialCalendarPostPreviewProps) => {
  const typeColor =
    contentTypeColor[post.content_type] || "#7C83F5";

  const typeBackground =
    contentTypeBg[post.content_type] || "#F1F2FF";

  const platformName =
    platformLabel[post.platform] || post.platform;

  const typeName =
    contentTypeLabel[post.content_type] || post.content_type;

  const statusName =
    statusLabels[post.status] || post.status;

  const statusClass =
    statusClasses[post.status] ||
    "bg-slate-50 text-slate-600 border-slate-200";

  return (
    <div className="relative w-full overflow-hidden rounded-md border border-slate-200 bg-white text-left transition-all duration-200 hover:border-slate-300 hover:shadow-sm">

      {/* CONTENT TYPE COLOR BAR */}

      <div
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{
          backgroundColor: typeColor,
        }}
      />

      <div className="px-1.5 py-1.5 pl-2">

        {/* MAIN PREVIEW */}

        <button
          type="button"
          onClick={onView}
          disabled={!onView}
          aria-label={`View ${platformName} ${typeName} post`}
          className="w-full text-left focus:outline-none disabled:cursor-default"
        >
          <div className="flex items-center justify-between gap-1">

            <span className="truncate text-[8px] font-semibold text-slate-700">
              {platformName}
            </span>

            <span
              className="shrink-0 rounded px-1 py-[1px] text-[7px] font-semibold"
              style={{
                color: typeColor,
                backgroundColor: typeBackground,
              }}
            >
              {typeName}
            </span>

          </div>

          {post.client?.name && (
            <p className="mt-0.5 truncate text-[8px] text-slate-400">
              {post.client.name}
            </p>
          )}

          {post.note && (
            <p
              className="mt-1 line-clamp-2 text-[8px] leading-3 text-slate-600"
              title={post.note}
            >
              {post.note}
            </p>
          )}

        </button>

        {/* SCHEDULED TIME */}

        {post.status === "scheduled" && post.scheduled_at && (
          <div className="mt-1 flex items-center gap-1 text-[7px] text-amber-600">
            <Clock3 size={9} />

            <span className="truncate">
              {formatPostTime(post.scheduled_at)}
            </span>
          </div>
        )}

        {/* PUBLISHED TIME */}

        {post.status === "published" && post.published_at && (
          <div className="mt-1 flex items-center gap-1 text-[7px] text-green-600">
            <CheckCircle2 size={9} />

            <span>
              Published · {formatPostTime(post.published_at)}
            </span>
          </div>
        )}

        {/* STATUS + ACTIONS */}

        <div className="mt-1 flex items-center justify-between gap-1">

          <span
            className={`inline-flex shrink-0 rounded border px-1 py-[1px] text-[7px] font-medium ${statusClass}`}
          >
            {statusName}
          </span>

          <div className="flex items-center gap-0.5">

            {onView && (
              <button
                type="button"
                onClick={onView}
                aria-label="View post"
                title="View post"
                className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 transition-all hover:bg-slate-100 hover:text-[#2E3192] active:scale-95 focus:outline-none"
              >
                <Eye size={10} strokeWidth={1.8} />
              </button>
            )}

            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                aria-label="Edit post"
                title="Edit post"
                className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 transition-all hover:bg-slate-100 hover:text-[#2E3192] active:scale-95 focus:outline-none"
              >
                <Pencil size={10} strokeWidth={1.8} />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                aria-label="Delete post"
                title="Delete post"
                className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 transition-all hover:bg-red-50 hover:text-red-600 active:scale-95 focus:outline-none"
              >
                <Trash2 size={10} strokeWidth={1.8} />
              </button>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

/* ========================= LIVE PREVIEW TYPES ========================= */

interface SocialCalendarLivePreviewProps {
  live: SocialCalendarLive;

  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

/* ========================= LIVE STATUS CONFIG ========================= */

const liveStatusLabels: Record<SocialCalendarLiveStatus, string> = {
  planned: "Planned",
  live: "Live",
  completed: "Completed",
  cancelled: "Cancelled",
  Overdue: "Overdue",
};

const liveStatusClasses: Record<SocialCalendarLiveStatus, string> = {
  planned: "bg-blue-50 text-blue-600 border-blue-100",
  live: "bg-emerald-50 text-emerald-600 border-emerald-100",
  completed: "bg-green-50 text-green-600 border-green-100",
  cancelled: "bg-slate-50 text-slate-500 border-slate-200",
  Overdue: "bg-red-50 text-red-600 border-red-100",
};

/* ========================= LIVE PREVIEW COMPONENT ========================= */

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
    "bg-slate-50 text-slate-600 border-slate-200";

  return (
    <div className="relative w-full overflow-hidden rounded-md border border-emerald-100 bg-white text-left transition-all duration-200 hover:border-emerald-200 hover:shadow-sm">

      {/* LIVE COLOR BAR */}

      <div className="absolute inset-y-0 left-0 w-[3px] bg-emerald-500" />

      <div className="px-1.5 py-1.5 pl-2">

        {/* MAIN PREVIEW */}

        <button
          type="button"
          onClick={onView}
          disabled={!onView}
          aria-label={`View ${platformName} live`}
          className="w-full text-left focus:outline-none disabled:cursor-default"
        >
          <div className="flex items-center justify-between gap-1">

            <span className="flex min-w-0 items-center gap-1 truncate text-[8px] font-semibold text-slate-700">
              <Radio
                size={10}
                className="shrink-0 text-emerald-600"
              />

              {platformName}
            </span>

            <span className="shrink-0 rounded bg-emerald-50 px-1 py-[1px] text-[7px] font-semibold text-emerald-700">
              Live
            </span>

          </div>

          {employeeName && (
            <p className="mt-0.5 truncate text-[8px] text-slate-400">
              {employeeName}
            </p>
          )}

          {live.notes && (
            <p
              className="mt-1 line-clamp-2 text-[8px] leading-3 text-slate-600"
              title={live.notes}
            >
              {live.notes}
            </p>
          )}

        </button>

        {/* STATUS + ACTIONS */}

        <div className="mt-1 flex items-center justify-between gap-1">

          <span
            className={`inline-flex shrink-0 rounded border px-1 py-[1px] text-[7px] font-medium ${statusClass}`}
          >
            {statusName}
          </span>

          <div className="flex items-center gap-0.5">

            {onView && (
              <button
                type="button"
                onClick={onView}
                aria-label="View live"
                title="View live"
                className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 transition-all hover:bg-emerald-50 hover:text-emerald-700 active:scale-95 focus:outline-none"
              >
                <Eye size={10} strokeWidth={1.8} />
              </button>
            )}

            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                aria-label="Edit live"
                title="Edit live"
                className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 transition-all hover:bg-emerald-50 hover:text-emerald-700 active:scale-95 focus:outline-none"
              >
                <Pencil size={10} strokeWidth={1.8} />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                aria-label="Delete live"
                title="Delete live"
                className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 transition-all hover:bg-red-50 hover:text-red-600 active:scale-95 focus:outline-none"
              >
                <Trash2 size={10} strokeWidth={1.8} />
              </button>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default SocialCalendarCalendar;
