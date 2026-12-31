
"use client";

import { useEffect, useMemo, useState } from "react";
import { Poppins } from "next/font/google";

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
  LayoutGrid,
  Clock3,
  Flag,
  CheckCircle2,
  ArrowUpRight,
  Plus,
  ClipboardList,
  UserRound,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

export interface TaskCalendarItem {
  id?: number;
  uuid: string;
  title: string;
  start_date?: string | null;
  due_date?: string | null;
  status?: string | null;
  priority?: string | null;

  client_id?: number;
  client_name?: string | null;
  client_profile_photo?: string | null;

  client?: {
    id: number;
    uuid: string;
    name: string;
    profile_photo?: string | null;
  } | null;
}

interface TaskCalendarProps {
  currentDate?: Date;
  tasks: TaskCalendarItem[];

  onAddTask?: (taskDate: string) => void;
  onViewTask?: (task: TaskCalendarItem) => void;
  onDateSelect?: (taskDate: string) => void;
}

type CalendarView = "WEEK" | "MONTH";

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

interface TaskRange {
  start: Date;
  end: Date;
}

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   CONSTANTS
========================================================= */

const WEEK_DAYS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

/* =========================================================
   DATE HELPERS
========================================================= */

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateValue = (value?: string | null): string => {
  if (!value) return "";

  return value.slice(0, 10);
};

const parseDate = (value?: string | null): Date | null => {
  const dateString = getDateValue(value);

  if (!dateString) return null;

  const [year, month, day] = dateString.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const getDateOnly = (date: Date): Date => {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
};

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);

  return result;
};

const getMonday = (date: Date): Date => {
  const result = getDateOnly(date);

  const day = result.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  result.setDate(result.getDate() + difference);

  return result;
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

const formatShortDate = (date: Date): string => {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

const formatDisplayDate = (date: Date): string => {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getDateDifference = (
  first: Date,
  second: Date
): number => {
  const firstTime = getDateOnly(first).getTime();
  const secondTime = getDateOnly(second).getTime();

  return Math.round(
    (secondTime - firstTime) / (1000 * 60 * 60 * 24)
  );
};

const ClientAvatar = ({
  task,
}: {
  task: TaskCalendarItem;
}) => {
  const [imageError, setImageError] = useState(false);

  const photo =
    task.client?.profile_photo ||
    task.client_profile_photo;

  const name =
    task.client?.name ||
    task.client_name ||
    "Client";

  return (
    <span
      title={name}
      className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/40 bg-white/20"
    >
      {photo && !imageError ? (
        <img
          src={photo}
          alt={name}
          onError={() => setImageError(true)}
          className="h-full w-full rounded-full object-cover"
        />
      ) : name !== "Client" ? (
        <span className="text-[9px] font-bold text-white">
          {name.charAt(0).toUpperCase()}
        </span>
      ) : (
        <UserRound size={11} />
      )}
    </span>
  );
};

/* =========================================================
   TASK HELPERS
========================================================= */

const getTaskRange = (
  task: TaskCalendarItem
): TaskRange | null => {
  const startDate = parseDate(task.start_date);
  const dueDate = parseDate(task.due_date);

  if (!startDate && !dueDate) return null;

  const start = startDate ?? dueDate!;
  const end = dueDate ?? startDate!;

  return start <= end
    ? { start, end }
    : { start: end, end: start };
};

const getTaskProgress = (status?: string | null): number => {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
      return 100;

    case "IN_REVIEW":
      return 90;

    case "IN_PROGRESS":
      return 50;

    default:
      return 0;
  }
};

/* =========================================================
   STATUS COLORS - SAME AS FILTER
========================================================= */

const getStatusColor = (status?: string | null) => {
  switch (status?.toUpperCase()) {
    case "PENDING":
    case "TODO":
      return {
        light: "bg-slate-50",
        border: "border-slate-200",
        bar: "bg-slate-400",
        text: "text-slate-600",
      };

    case "IN_PROGRESS":
      return {
        light: "bg-blue-50",
        border: "border-blue-200",
        bar: "bg-blue-500",
        text: "text-blue-600",
      };

    case "IN_REVIEW":
      return {
        light: "bg-amber-50",
        border: "border-amber-200",
        bar: "bg-amber-500",
        text: "text-amber-600",
      };

    case "COMPLETED":
      return {
        light: "bg-emerald-50",
        border: "border-emerald-200",
        bar: "bg-emerald-500",
        text: "text-emerald-600",
      };

    case "OVERDUE":
      return {
        light: "bg-rose-50",
        border: "border-rose-200",
        bar: "bg-rose-500",
        text: "text-rose-600",
      };

    default:
      return {
        light: "bg-slate-50",
        border: "border-slate-200",
        bar: "bg-slate-400",
        text: "text-slate-600",
      };
  }
};

const getPriorityColor = (priority?: string | null) => {
  switch (priority?.toLowerCase()) {
    case "urgent":
    case "high":
      return "text-rose-600";

    case "medium":
      return "text-amber-600";

    case "low":
      return "text-emerald-600";

    default:
      return "text-slate-400";
  }
};

/* =========================================================
   COMPONENT
========================================================= */

const TaskCalendar = ({
  currentDate,
  tasks,
  onAddTask,
  onViewTask,
  onDateSelect,
}: TaskCalendarProps) => {
  const today = getDateOnly(new Date());

  const [viewMode, setViewMode] = useState<CalendarView>("WEEK");

  const [visibleDate, setVisibleDate] = useState<Date>(() =>
    getMonday(currentDate ?? today)
  );

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatDate(currentDate ?? today)
  );

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    null
  );

  /* =========================================================
     SYNC CURRENT DATE
  ========================================================= */

  useEffect(() => {
    if (!currentDate) return;

    const nextDate = getDateOnly(currentDate);

    setSelectedDate(formatDate(nextDate));

    setVisibleDate(
      viewMode === "WEEK"
        ? getMonday(nextDate)
        : new Date(
            nextDate.getFullYear(),
            nextDate.getMonth(),
            1
          )
    );

    setSelectedTaskId(null);
  }, [currentDate, viewMode]);

  /* =========================================================
     DATE NAVIGATION
  ========================================================= */

  const goToPrevious = () => {
    setVisibleDate((previous) => {
      if (viewMode === "WEEK") {
        return addDays(previous, -7);
      }

      return new Date(
        previous.getFullYear(),
        previous.getMonth() - 1,
        1
      );
    });
  };

  const goToNext = () => {
    setVisibleDate((previous) => {
      if (viewMode === "WEEK") {
        return addDays(previous, 7);
      }

      return new Date(
        previous.getFullYear(),
        previous.getMonth() + 1,
        1
      );
    });
  };

  const goToToday = () => {
    setVisibleDate(
      viewMode === "WEEK"
        ? getMonday(today)
        : new Date(today.getFullYear(), today.getMonth(), 1)
    );

    handleDateSelect(formatDate(today));
    setSelectedTaskId(null);
  };

  const handleViewChange = (view: CalendarView) => {
    setViewMode(view);

    const selected =
      parseDate(selectedDate) ?? today;

    setVisibleDate(
      view === "WEEK"
        ? getMonday(selected)
        : new Date(
            selected.getFullYear(),
            selected.getMonth(),
            1
          )
    );
  };

  /* =========================================================
     DATE SELECTION
  ========================================================= */

  const handleDateSelect = (dateString: string) => {
    setSelectedDate(dateString);
    setSelectedTaskId(null);
    onDateSelect?.(dateString);
  };

  /* =========================================================
     WEEK DAYS
  ========================================================= */

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) =>
      addDays(getMonday(visibleDate), index)
    );
  }, [visibleDate]);

  /* =========================================================
     MONTH DAYS
  ========================================================= */

  const monthDays = useMemo(() => {
    const year = visibleDate.getFullYear();
    const month = visibleDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const firstMonday = getMonday(firstDay);

    return Array.from({ length: 42 }, (_, index) => {
      const date = addDays(firstMonday, index);

      return {
        date,
        isCurrentMonth: date.getMonth() === month,
      } as CalendarDay;
    });
  }, [visibleDate]);

  /* =========================================================
     TASKS FOR DATE
  ========================================================= */

  const getTasksForDate = (date: Date) => {
    const selected = getDateOnly(date);

    return tasks.filter((task) => {
      const range = getTaskRange(task);

      if (!range) return false;

      return (
        selected >= range.start &&
        selected <= range.end
      );
    });
  };

  /* =========================================================
     TASKS FOR WEEK
  ========================================================= */

  const weekTasks = useMemo(() => {
    const weekStart = getMonday(visibleDate);
    const weekEnd = addDays(weekStart, 6);

    return tasks
      .filter((task) => {
        const range = getTaskRange(task);

        if (!range) return false;

        return (
          range.start <= weekEnd &&
          range.end >= weekStart
        );
      })
      .sort((first, second) => {
        const firstRange = getTaskRange(first);
        const secondRange = getTaskRange(second);

        return (
          (firstRange?.start.getTime() ?? 0) -
          (secondRange?.start.getTime() ?? 0)
        );
      });
  }, [tasks, visibleDate]);

  /* =========================================================
     TASKS FOR MONTH
  ========================================================= */

  const monthTasks = useMemo(() => {
    const monthStart = new Date(
      visibleDate.getFullYear(),
      visibleDate.getMonth(),
      1
    );

    const monthEnd = new Date(
      visibleDate.getFullYear(),
      visibleDate.getMonth() + 1,
      0
    );

    return tasks
      .filter((task) => {
        const range = getTaskRange(task);

        if (!range) return false;

        return (
          range.start <= monthEnd &&
          range.end >= monthStart
        );
      })
      .sort((first, second) => {
        const firstRange = getTaskRange(first);
        const secondRange = getTaskRange(second);

        return (
          (firstRange?.start.getTime() ?? 0) -
          (secondRange?.start.getTime() ?? 0)
        );
      });
  }, [tasks, visibleDate]);

  /* =========================================================
     UPCOMING TASKS
  ========================================================= */

  const upcomingTasks = useMemo(() => {
    const filteredTasks =
      viewMode === "WEEK" ? weekTasks : monthTasks;

    return [...filteredTasks].sort((first, second) => {
      const firstRange = getTaskRange(first);
      const secondRange = getTaskRange(second);

      return (
        (firstRange?.start.getTime() ?? 0) -
        (secondRange?.start.getTime() ?? 0)
      );
    });
  }, [viewMode, weekTasks, monthTasks]);

  /* =========================================================
     SELECTED TASK
  ========================================================= */

  const selectedTask = useMemo(() => {
    if (selectedTaskId) {
      const found = tasks.find(
        (task) => String(task.uuid) === selectedTaskId
      );

      if (found) return found;
    }

    const dateTasks = getTasksForDate(
      parseDate(selectedDate) ?? today
    );

    if (dateTasks.length > 0) {
      return dateTasks[0];
    }

    return upcomingTasks[0] ?? null;
  }, [selectedTaskId, tasks, selectedDate, upcomingTasks]);

  /* =========================================================
     HEADER TITLE
  ========================================================= */

  const headerTitle =
    viewMode === "WEEK"
      ? `${weekDays[0].toLocaleDateString("en-IN", {
          month: "short",
        })} ${weekDays[0].getDate()} - ${weekDays[6].toLocaleDateString(
          "en-IN",
          { month: "short" }
        )} ${weekDays[6].getDate()}, ${weekDays[6].getFullYear()}`
      : visibleDate.toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        });

  /* =========================================================
     TASK SELECTION
  ========================================================= */

  const handleTaskSelect = (task: TaskCalendarItem) => {
    setSelectedTaskId(String(task.uuid));

    const range = getTaskRange(task);

    if (range) {
      const dateString = formatDate(range.start);

      setSelectedDate(dateString);
      onDateSelect?.(dateString);
    }
  };

  const handleTaskOpen = (task: TaskCalendarItem) => {
    handleTaskSelect(task);
    onViewTask?.(task);
  };

  /* =========================================================
     TASK BAR POSITION
  ========================================================= */

  const getTaskBarPosition = (task: TaskCalendarItem) => {
    const range = getTaskRange(task);

    if (!range) return null;

    const weekStart = getMonday(visibleDate);
    const weekEnd = addDays(weekStart, 6);

    const start =
      range.start < weekStart ? weekStart : range.start;

    const end =
      range.end > weekEnd ? weekEnd : range.end;

    const startIndex = getDateDifference(weekStart, start);
    const endIndex = getDateDifference(weekStart, end);

    return {
      start: startIndex + 1,
      span: endIndex - startIndex + 1,
    };
  };

  const completedTasks = tasks.filter(
    (task) => task.status?.toUpperCase() === "COMPLETED"
  ).length;

  const completionPercentage =
    tasks.length > 0
      ? (completedTasks / tasks.length) * 100
      : 0;

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div
      className={`${poppins.className} w-full min-w-0 space-y-4 pb-5`}
    >
      {/* =====================================================
          MAIN CALENDAR WORKSPACE
      ===================================================== */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* HEADER */}

        <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
              <CalendarDays size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800 sm:text-lg">
                Task Calendar
              </h2>

              <p className="mt-0.5 text-[10px] font-medium text-slate-400 sm:text-[11px]">
                Manage and track all tasks by date.
              </p>
            </div>

          </div>

          <div className="flex flex-wrap items-center gap-2">

            {/* ADD TASK */}

            {onAddTask && (
              <button
                type="button"
                onClick={() => onAddTask(selectedDate)}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-[#2E3192] px-3 text-[10px] font-semibold text-white transition hover:bg-[#252878]"
              >
                <Plus size={14} />
                Add Task
              </button>
            )}

            {/* VIEW TOGGLE */}

            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1">

              <button
                type="button"
                onClick={() => handleViewChange("WEEK")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-[10px] font-semibold transition ${
                  viewMode === "WEEK"
                    ? "bg-white text-[#2E3192] shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <CalendarRange size={13} />
                Week
              </button>

              <button
                type="button"
                onClick={() => handleViewChange("MONTH")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-[10px] font-semibold transition ${
                  viewMode === "MONTH"
                    ? "bg-white text-[#2E3192] shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <LayoutGrid size={13} />
                Month
              </button>

            </div>

            {/* NAVIGATION */}

            <div className="flex items-center gap-1.5">

              <button
                type="button"
                onClick={goToPrevious}
                aria-label="Previous"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-[#2E3192]"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                type="button"
                onClick={goToToday}
                className="h-9 rounded-lg border border-slate-200 px-3 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#2E3192]"
              >
                Today
              </button>

              <button
                type="button"
                onClick={goToNext}
                aria-label="Next"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-[#2E3192]"
              >
                <ChevronRight size={17} />
              </button>

            </div>

          </div>
        </div>

        {/* =====================================================
            CONTENT LAYOUT
        ===================================================== */}

        <div className="grid min-w-0 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_285px]">

          {/* =================================================
              LEFT CALENDAR AREA
          ================================================= */}

          <div className="min-w-0 border-b border-slate-100 xl:border-b-0 xl:border-r">

            {/* DATE TITLE */}

            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {headerTitle}
                </h3>

                <p className="mt-0.5 text-[9px] text-slate-400">
                  {viewMode === "WEEK"
                    ? `${weekTasks.length} Tasks`
                    : `${monthTasks.length} Tasks`}
                </p>
              </div>

              <div className="flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                <span className="text-[9px] font-semibold text-slate-500">
                  {viewMode === "WEEK"
                    ? `${weekTasks.length} Tasks`
                    : `${monthTasks.length} Total Tasks`}
                </span>
              </div>

            </div>

            {/* =================================================
                WEEK VIEW
            ================================================= */}

            {viewMode === "WEEK" && (
              <div className="overflow-x-auto">
                <div className="min-w-[680px]">

                  {/* WEEK HEADER */}

                  <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">

                    {weekDays.map((date, index) => {
                      const isToday = isSameDate(date, today);
                      const isSelected =
                        selectedDate === formatDate(date);

                      const dayTasks = getTasksForDate(date);

                      return (
                        <button
                          key={formatDate(date)}
                          type="button"
                          onClick={() =>
                            handleDateSelect(formatDate(date))
                          }
                          className={`flex min-h-[72px] flex-col items-center justify-center gap-1 border-r border-slate-100 px-1 transition last:border-r-0 ${
                            isSelected
                              ? "bg-indigo-50/70"
                              : "hover:bg-slate-100/70"
                          }`}
                        >
                          <span
                            className={`text-[9px] font-semibold ${
                              isToday
                                ? "text-rose-500"
                                : "text-slate-400"
                            }`}
                          >
                            {WEEK_DAYS[index]}
                          </span>

                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                              isToday
                                ? "bg-rose-500 text-white"
                                : isSelected
                                  ? "bg-[#2E3192] text-white"
                                  : "text-slate-700"
                            }`}
                          >
                            {date.getDate()}
                          </span>

                          <span className="text-[8px] text-slate-400">
                            {dayTasks.length > 0
                              ? `${dayTasks.length} tasks`
                              : ""}
                          </span>
                        </button>
                      );
                    })}

                  </div>

                  {/* TASK TIMELINE */}

                  <div className="relative">

                    {/* TODAY INDICATOR */}

                    {weekDays.some((date) =>
                      isSameDate(date, today)
                    ) && (
                      <div
                        className="pointer-events-none absolute bottom-0 top-0 z-20 border-l-2 border-rose-400"
                        style={{
                          left: `calc(${(getDateDifference(
                            weekDays[0],
                            today
                          ) / 7) * 100}% + (100% / 14))`,
                        }}
                      >
                        <span className="absolute -left-1.5 -top-2 rounded-full bg-rose-400 px-1.5 py-0.5 text-[7px] font-bold text-white shadow-sm">
                          NOW
                        </span>
                      </div>
                    )}

                    {/* EMPTY STATE */}

                    {weekTasks.length === 0 ? (
                      <div className="flex min-h-[320px] flex-col items-center justify-center px-5 text-center">

                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-300">
                          <CalendarDays size={23} />
                        </div>

                        <p className="text-xs font-semibold text-slate-600">
                          No tasks scheduled
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          There are no tasks scheduled for this week.
                        </p>

                      </div>
                    ) : (
                      <div className="relative">

                        {weekTasks.map((task) => {
                          const position =
                            getTaskBarPosition(task);

                          if (!position) return null;

                          const colors =
                            getStatusColor(task.status);

                          const isSelected =
                            String(task.uuid) === selectedTaskId;

                          return (
                            <div
                              key={task.uuid}
                              className="relative grid h-[58px] grid-cols-7 border-b border-slate-100 last:border-b-0"
                            >

                              {/* DAY BACKGROUNDS */}

                              {weekDays.map((date, dayIndex) => (
                                <button
                                  key={formatDate(date)}
                                  type="button"
                                  aria-label={`Select ${formatDate(date)}`}
                                  onClick={() =>
                                    handleDateSelect(formatDate(date))
                                  }
                                  className={`border-r border-slate-100 transition last:border-r-0 ${
                                    selectedDate === formatDate(date)
                                      ? "bg-indigo-50/40"
                                      : "hover:bg-slate-50/60"
                                  }`}
                                  style={{
                                    gridColumn: dayIndex + 1,
                                    gridRow: 1,
                                  }}
                                />
                              ))}

                              {/* TASK BAR */}

                              <button
                                type="button"
                                onClick={() => handleTaskOpen(task)}
                                title={task.title}
                                className={`z-10 my-auto mx-1 flex h-8 min-w-0 items-center gap-1.5 overflow-hidden rounded-full px-2 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                                  colors.bar
                                } ${
                                  isSelected
                                    ? "ring-2 ring-[#2E3192] ring-offset-2"
                                    : ""
                                }`}
                                style={{
                                  gridColumn: `${position.start} / span ${position.span}`,
                                  gridRow: 1,
                                }}
                              >
                               <ClientAvatar key={task.uuid} task={task} />

                                <span className="truncate text-[9px] font-semibold">
                                  {task.title}
                                </span>

                                {position.span > 1 && (
                                  <ArrowUpRight
                                    size={11}
                                    className="ml-auto shrink-0 opacity-80"
                                  />
                                )}
                              </button>

                            </div>
                          );
                        })}

                      </div>
                    )}

                  </div>
                </div>
              </div>
            )}

            {/* =================================================
                MONTH VIEW
            ================================================= */}

            {viewMode === "MONTH" && (
              <div className="divide-y divide-slate-100">

                {monthDays
                  .filter(({ isCurrentMonth }) => isCurrentMonth)
                  .map(({ date }) => {
                    const dateString = formatDate(date);

                    const dayTasks = getTasksForDate(date);

                    const isToday = isSameDate(date, today);
                    const isSelected = selectedDate === dateString;

                    return (
                      <div
                        key={dateString}
                        className={`grid min-w-0 grid-cols-[75px_minmax(0,1fr)] sm:grid-cols-[100px_minmax(0,1fr)] ${
                          isSelected
                            ? "bg-indigo-50/40"
                            : "bg-white"
                        }`}
                      >

                        {/* DATE COLUMN */}

                        <button
                          type="button"
                          onClick={() => handleDateSelect(dateString)}
                          className="flex min-h-[66px] flex-col items-center justify-center gap-1 border-r border-slate-100 transition hover:bg-slate-50"
                        >
                          <span
                            className={`text-[9px] font-semibold ${
                              isToday
                                ? "text-rose-500"
                                : "text-slate-400"
                            }`}
                          >
                            {WEEK_DAYS[
                              date.getDay() === 0
                                ? 6
                                : date.getDay() - 1
                            ]}
                          </span>

                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                              isToday
                                ? "bg-rose-500 text-white"
                                : isSelected
                                  ? "bg-[#2E3192] text-white"
                                  : "text-slate-700"
                            }`}
                          >
                            {date.getDate()}
                          </span>

                          <span className="text-[8px] text-slate-400">
                            {dayTasks.length > 0
                              ? `${dayTasks.length} tasks`
                              : ""}
                          </span>
                        </button>

                        {/* TASK BARS */}

                        <div className="flex min-w-0 flex-col justify-center gap-1.5 px-2 py-2 sm:px-3">

                          {dayTasks.length === 0 ? (
                            <div className="flex min-h-[32px] items-center px-2">
                              <span className="text-[9px] font-medium text-slate-300">
                                No tasks scheduled
                              </span>
                            </div>
                          ) : (
                            dayTasks.map((task) => {
                              const colors =
                                getStatusColor(task.status);

                              const isTaskSelected =
                                String(task.uuid) === selectedTaskId;

                              return (
                                <button
                                  key={task.uuid}
                                  type="button"
                                  onClick={() => handleTaskOpen(task)}
                                  title={task.title}
                                  className={`flex h-8 w-full min-w-0 items-center gap-1.5 overflow-hidden rounded-full px-2 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:px-2.5 ${
                                    colors.bar
                                  } ${
                                    isTaskSelected
                                      ? "ring-2 ring-[#2E3192] ring-offset-2"
                                      : ""
                                  }`}
                                >
                                  <ClientAvatar key={task.uuid} task={task} />

                                  <span className="min-w-0 flex-1 truncate text-[9px] font-semibold">
                                    {task.title}
                                  </span>

                                  <ArrowUpRight
                                    size={11}
                                    className="ml-auto shrink-0 opacity-80"
                                  />
                                </button>
                              );
                            })
                          )}

                        </div>

                      </div>
                    );
                  })}

              </div>
            )}

{/* =================================================
    LEGEND
================================================= */}

<div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5">

  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
    Status
  </span>

  {[
    { label: "Pending", color: "bg-slate-400" },
    { label: "In Progress", color: "bg-blue-500" },
    { label: "In Review", color: "bg-amber-500" },
    { label: "Completed", color: "bg-emerald-500" },
    { label: "Overdue", color: "bg-rose-500" },
  ].map((item) => (
    <div
      key={item.label}
      className="flex items-center gap-1.5"
    >
      <span
        className={`h-2 w-2 rounded-full ${item.color}`}
      />

      <span className="text-[9px] font-medium text-slate-500">
        {item.label}
      </span>
    </div>
  ))}

</div>

          </div>

          {/* =================================================
              RIGHT SIDEBAR
          ================================================= */}

          <aside className="flex min-w-0 flex-col self-start bg-white">

            {/* UPCOMING HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Upcoming Tasks
                </h3>

                <p className="mt-0.5 text-[9px] text-slate-400">
                  Task schedule and details
                </p>
              </div>

              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-500">
                <Clock3 size={15} />
              </span>

            </div>

            {/* SELECTED TASK DETAILS */}

            {selectedTask ? (
              <div className="border-b border-slate-100 px-4 py-4">

                <div className="mb-3 flex items-center justify-between">

                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Selected Task
                  </span>

                  <span className="h-2 w-2 rounded-full bg-emerald-500" />

                </div>

                <div className="mb-3 flex items-start gap-2.5">

                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      getStatusColor(selectedTask.status).light
                    } ${
                      getStatusColor(selectedTask.status).text
                    }`}
                  >
                    <ClipboardList size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="break-words text-xs font-bold leading-5 text-slate-800">
                      {selectedTask.title}
                    </h4>

                    <p className="mt-1 text-[9px] text-slate-400">
                      {selectedTask.uuid
                        ? `Task #${String(selectedTask.uuid).slice(0, 8)}`
                        : "Assigned task"}
                    </p>
                  </div>

                </div>

                {/* STATUS */}

                <div className="mb-3 flex flex-wrap items-center gap-2">

                  <span
                    className={`rounded-md border px-2 py-1 text-[8px] font-bold ${
                      getStatusColor(selectedTask.status).light
                    } ${
                      getStatusColor(selectedTask.status).text
                    } ${
                      getStatusColor(selectedTask.status).border
                    }`}
                  >
                    {selectedTask.status?.replaceAll("_", " ") ?? "PENDING"}
                  </span>

                  {selectedTask.priority && (
                    <span
                      className={`flex items-center gap-1 text-[9px] font-semibold capitalize ${getPriorityColor(
                        selectedTask.priority
                      )}`}
                    >
                      <Flag size={11} />
                      {selectedTask.priority}
                    </span>
                  )}

                </div>

                {/* DATE DETAILS */}

                <div className="space-y-2 rounded-xl bg-slate-50 p-3">

                  <div className="flex items-center justify-between gap-2">

                    <span className="text-[9px] text-slate-400">
                      Start Date
                    </span>

                    <span className="text-right text-[9px] font-semibold text-slate-700">
                      {parseDate(selectedTask.start_date)
                        ? formatDisplayDate(
                            parseDate(selectedTask.start_date)!
                          )
                        : "Not set"}
                    </span>

                  </div>

                  <div className="flex items-center justify-between gap-2">

                    <span className="text-[9px] text-slate-400">
                      Due Date
                    </span>

                    <span className="text-right text-[9px] font-semibold text-slate-700">
                      {parseDate(selectedTask.due_date)
                        ? formatDisplayDate(
                            parseDate(selectedTask.due_date)!
                          )
                        : "Not set"}
                    </span>

                  </div>

                </div>

                {/* PROGRESS */}

                <div className="mt-4">

                  <div className="mb-2 flex items-center justify-between">

                    <span className="text-[9px] font-semibold text-slate-500">
                      Task Progress
                    </span>

                    <span className="text-[9px] font-bold text-[#2E3192]">
                      {getTaskProgress(selectedTask.status)}%
                    </span>

                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">

                    <div
                      className="h-full rounded-full bg-[#2E3192] transition-all duration-300"
                      style={{
                        width: `${getTaskProgress(selectedTask.status)}%`,
                      }}
                    />

                  </div>

                </div>

                {/* VIEW TASK */}

                <button
                  type="button"
                  onClick={() => onViewTask?.(selectedTask)}
                  disabled={!onViewTask}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-3 py-2.5 text-[10px] font-semibold text-white transition hover:bg-[#252878] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  View Task Details
                  <ArrowUpRight size={13} />
                </button>

              </div>
            ) : (
              <div className="border-b border-slate-100 px-4 py-10 text-center">

                <CalendarDays
                  size={24}
                  className="mx-auto mb-2 text-slate-300"
                />

                <p className="text-[10px] font-semibold text-slate-500">
                  No task selected
                </p>

                <p className="mt-1 text-[9px] text-slate-400">
                  Select a task to see its details.
                </p>

              </div>
            )}

            {/* UPCOMING LIST */}

            <div className="px-4 py-4">

              <div className="mb-3 flex items-center justify-between">

                <h4 className="text-[10px] font-bold text-slate-700">
                  Task Schedule
                </h4>

                <span className="text-[9px] font-medium text-slate-400">
                  {upcomingTasks.length} Tasks
                </span>

              </div>

              {upcomingTasks.length === 0 ? (
                <p className="py-6 text-center text-[10px] text-slate-400">
                  No upcoming tasks found.
                </p>
              ) : (
                <div className="space-y-1">

                  {upcomingTasks.map((task) => {
                    const range = getTaskRange(task);

                    const colors = getStatusColor(task.status);

                    const isSelected =
                      String(task.uuid) === selectedTaskId;

                    return (
                      <button
                        key={task.uuid}
                        type="button"
                        onClick={() => handleTaskSelect(task)}
                        className={`flex w-full items-start gap-2.5 rounded-xl p-2.5 text-left transition ${
                          isSelected
                            ? "bg-indigo-50 ring-1 ring-indigo-100"
                            : "hover:bg-slate-50"
                        }`}
                      >

                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${colors.bar}`}
                        />

                        <div className="min-w-0 flex-1">

                          <p className="truncate text-[10px] font-semibold text-slate-700">
                            {task.title}
                          </p>

                          <p className="mt-1 text-[8px] text-slate-400">
                            {range
                              ? `${formatShortDate(range.start)} - ${formatShortDate(range.end)}`
                              : "Date not set"}
                          </p>

                        </div>

                        <ArrowUpRight
                          size={12}
                          className="mt-1 shrink-0 text-slate-300"
                        />

                      </button>
                    );
                  })}

                </div>
              )}

            </div>

            {/* OVERALL TASKS */}

            <div className="mt-auto border-t border-slate-100 bg-slate-50/70 p-4">

              <div className="mb-2 flex items-center justify-between">

                <span className="text-[10px] font-semibold text-slate-600">
                  Overall Tasks
                </span>

                <span className="text-sm font-bold text-[#2E3192]">
                  {tasks.length}
                </span>

              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">

                <div
                  className="h-full rounded-full bg-[#2E3192] transition-all"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />

              </div>

              <p className="mt-2 text-right text-[8px] font-medium text-slate-400">
                {completedTasks} completed
              </p>

            </div>

          </aside>

        </div>

      </div>
    </div>
  );
};

export default TaskCalendar;
