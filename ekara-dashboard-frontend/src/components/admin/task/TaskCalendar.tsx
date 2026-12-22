
"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  ClipboardList,
  X,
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
}

interface TaskCalendarProps {
  currentDate?: Date;
  tasks: TaskCalendarItem[];

  onAddTask?: (taskDate: string) => void;
  onViewTask?: (task: TaskCalendarItem) => void;
  onDateSelect?: (taskDate: string) => void;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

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

const getDateValue = (
  value?: string | null
): string => {
  if (!value) return "";

  return value.slice(0, 10);
};

const formatDisplayDate = (dateString: string): string => {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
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

const getStatusClass = (status?: string | null) => {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
      return "border-green-100 bg-green-50 text-green-700";

    case "IN_PROGRESS":
      return "border-blue-100 bg-blue-50 text-blue-700";

    case "IN_REVIEW":
      return "border-violet-100 bg-violet-50 text-violet-700";

    case "OVERDUE":
      return "border-red-100 bg-red-50 text-red-600";

    case "CANCELLED":
      return "border-slate-200 bg-slate-50 text-slate-500";

    default:
      return "border-amber-100 bg-amber-50 text-amber-700";
  }
};

const getPriorityClass = (priority?: string | null) => {
  switch (priority?.toLowerCase()) {
    case "high":
      return "text-red-600";

    case "medium":
      return "text-amber-600";

    case "low":
      return "text-green-600";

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
  const today = new Date();

const [visibleMonth, setVisibleMonth] = useState<Date>(() => {
  const initialDate = currentDate ?? new Date();

  return new Date(
    initialDate.getFullYear(),
    initialDate.getMonth(),
    1
  );
});

const [selectedDate, setSelectedDate] = useState<string>(() =>
  formatDate(currentDate ?? new Date())
);

const [showAllTasksModal, setShowAllTasksModal] = useState(false);
const [modalDate, setModalDate] = useState<string>("");
  /* =========================================================
     SYNC CURRENT DATE
  ========================================================= */

useEffect(() => {
  if (!currentDate) return;

  setVisibleMonth(
    new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    )
  );

  setSelectedDate(formatDate(currentDate));
}, [currentDate]);

  /* =========================================================
     MONTH NAVIGATION
  ========================================================= */

  const goToPreviousMonth = () => {
    setVisibleMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() - 1,
          1
        )
    );
  };

  const goToNextMonth = () => {
    setVisibleMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + 1,
          1
        )
    );
  };

  const goToToday = () => {
    const todayDate = new Date();

    setVisibleMonth(
      new Date(
        todayDate.getFullYear(),
        todayDate.getMonth(),
        1
      )
    );

    handleDateSelect(formatDate(todayDate));
  };

  /* =========================================================
     DATE SELECTION
  ========================================================= */

const handleDateSelect = (dateString: string) => {
  setSelectedDate(dateString);
  onDateSelect?.(dateString);

  openAllTasksModal(dateString);
};

const openAllTasksModal = (dateString: string) => {
  setModalDate(dateString);
  setShowAllTasksModal(true);
};

const closeAllTasksModal = () => {
  setShowAllTasksModal(false);
  setModalDate("");
};

  /* =========================================================
     CALENDAR DAYS
  ========================================================= */

  const calendarDays = useMemo<CalendarDay[]>(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const firstDayIndex = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const previousMonthLastDate = new Date(
      year,
      month,
      0
    ).getDate();

    const days: CalendarDay[] = [];

    // Previous month
    for (
      let index = firstDayIndex - 1;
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

    // Current month
    for (let day = 1; day <= totalDays; day++) {
      days.push({
        date: new Date(year, month, day),
        isCurrentMonth: true,
      });
    }

    // Next month
    const remainingDays = 42 - days.length;

    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        date: new Date(year, month + 1, day),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [visibleMonth]);

  /* =========================================================
     TASKS FOR A PARTICULAR DATE
     Task appears from start_date to due_date (inclusive).
  ========================================================= */

  const getTasksForDate = (dateString: string) => {
    return tasks.filter((task) => {
      const startDate = getDateValue(task.start_date);
      const dueDate = getDateValue(task.due_date);

      if (!startDate && !dueDate) {
        return false;
      }

      const firstDate = startDate || dueDate;
      const lastDate = dueDate || startDate;

      return (
        dateString >= firstDate &&
        dateString <= lastDate
      );
    });
  };

  const selectedDateTasks = useMemo(
    () => getTasksForDate(selectedDate),
    [tasks, selectedDate]
  );

  const monthTitle = visibleMonth.toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    }
  );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="w-full space-y-5 px-3 sm:px-4 lg:px-6">

      {/* =====================================================
          CALENDAR CONTAINER
      ===================================================== */}

      <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">

        {/* CALENDAR HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4">

          <div>
            <h2 className="text-base font-bold text-slate-800 sm:text-lg">
              {monthTitle}
            </h2>

            <p className="mt-0.5 text-[11px] text-slate-400">
              View and manage all your tasks by date.
            </p>
          </div>

          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={goToPreviousMonth}
              aria-label="Previous month"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-[#2E3192]"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              onClick={goToToday}
              className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600 transition hover:border-[#2E3192]/20 hover:bg-[#2E3192]/5 hover:text-[#2E3192]"
            >
              Today
            </button>

            <button
              type="button"
              onClick={goToNextMonth}
              aria-label="Next month"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-[#2E3192]"
            >
              <ChevronRight size={16} />
            </button>

          </div>
        </div>

        {/* WEEK HEADER */}

        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">

          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="border-r border-slate-100 px-1 py-3 text-center text-[9px] font-bold uppercase tracking-wider text-slate-500 last:border-r-0 sm:text-[10px]"
            >
              {day}
            </div>
          ))}

        </div>

        {/* CALENDAR GRID */}

        <div className="grid grid-cols-7">

          {calendarDays.map(({ date, isCurrentMonth }, index) => {
            const dateString = formatDate(date);

            const dayTasks = getTasksForDate(dateString);

            const isToday = isSameDate(date, today);
            const isSelected = selectedDate === dateString;

            const visibleTasks = dayTasks.slice(0, 3);

            return (
              <div
                key={`${dateString}-${index}`}
                role="button"
                tabIndex={0}
                aria-label={`Select ${dateString}`}
                aria-pressed={isSelected}
                onClick={() => handleDateSelect(dateString)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    handleDateSelect(dateString);
                  }
                }}
                className={[
                  "group relative min-h-[125px] cursor-pointer border-b border-r border-slate-100 p-1.5 transition-colors sm:min-h-[145px] sm:p-2",
                  isSelected
                    ? "bg-indigo-50/60 ring-1 ring-inset ring-[#2E3192]/20"
                    : "hover:bg-slate-50/80",
                  !isCurrentMonth
                    ? "bg-slate-50/50"
                    : "bg-white",
                ].join(" ")}
              >

                {/* DATE HEADER */}

                <div className="mb-2 flex items-center justify-between gap-1">

                  <span
                    className={[
                      "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[10px] font-semibold sm:h-7 sm:min-w-7",
                      isToday
                        ? "bg-[#2E3192] text-white"
                        : isSelected
                          ? "bg-indigo-100 text-[#2E3192]"
                          : isCurrentMonth
                            ? "text-slate-700"
                            : "text-slate-300",
                    ].join(" ")}
                  >
                    {date.getDate()}
                  </span>

                  {/* ADD TASK BUTTON */}

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onAddTask?.(dateString);
                    }}
                    disabled={!onAddTask}
                    aria-label={`Add task for ${dateString}`}
                    title="Add task"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-transparent bg-indigo-50 text-[#2E3192] transition-all hover:border-indigo-200 hover:bg-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={14} strokeWidth={2} />
                  </button>

                </div>

                {/* TASK COUNT */}

                {dayTasks.length > 0 && (
                  <p className="mb-1.5 text-[8px] font-medium text-slate-400 sm:text-[9px]">
                    {dayTasks.length}{" "}
                    {dayTasks.length === 1 ? "task" : "tasks"}
                  </p>
                )}

                {/* TASK PREVIEWS */}

                <div className="space-y-1">

                  {visibleTasks.map((task) => (
                    <button
                      key={task.uuid}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onViewTask?.(task);
                      }}
                      className="block w-full overflow-hidden rounded-md border border-slate-200 bg-white px-1.5 py-1.5 text-left transition hover:border-indigo-200 hover:shadow-sm"
                    >

                      <p className="line-clamp-2 text-[8px] font-semibold leading-3 text-slate-700 sm:text-[9px]">
                        {task.title}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-1">

                        {task.status && (
                          <span
                            className={`max-w-full truncate rounded border px-1 py-[1px] text-[7px] font-medium ${getStatusClass(task.status)}`}
                          >
                            {task.status.replaceAll("_", " ")}
                          </span>
                        )}

                        {task.priority && (
                          <span
                            className={`text-[7px] font-semibold capitalize ${getPriorityClass(task.priority)}`}
                          >
                            {task.priority}
                          </span>
                        )}

                      </div>

                    </button>
                  ))}

                  {/* MORE / LESS */}

                  {dayTasks.length > 3 && (
                    <button
                        type="button"
                        onClick={(event) => {
                        event.stopPropagation();
                        openAllTasksModal(dateString);
                        }}
                        className="w-full rounded-md bg-slate-50 px-1 py-1 text-center text-[8px] font-semibold text-[#2E3192] transition hover:bg-indigo-50"
                    >
                        + {dayTasks.length - 3} more
                    </button>
                    )}

                </div>

              </div>
            );
          })}

        </div>
      </div>

{/* =====================================================
    ALL DATE TASKS MODAL
===================================================== */}

{showAllTasksModal && (
  <div
    className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
    onClick={closeAllTasksModal}
  >
    <div
      className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      {/* HEADER */}

      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
            <CalendarDays size={19} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              All Tasks
            </h2>

            <p className="mt-0.5 text-[11px] text-slate-500">
              {modalDate
                ? formatDisplayDate(modalDate)
                : ""}
              {" · "}
              {getTasksForDate(modalDate).length} tasks
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={closeAllTasksModal}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close modal"
        >
          <X size={17} />
        </button>

      </div>

      {/* TASK LIST */}

      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">

        {getTasksForDate(modalDate).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">

            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-400">
              <ClipboardList size={22} />
            </div>

            <p className="text-sm font-semibold text-slate-600">
              No tasks found
            </p>

            <p className="mt-1 text-[11px] text-slate-400">
              There are no tasks for this date.
            </p>

          </div>
        ) : (
          <div className="space-y-2">

            {getTasksForDate(modalDate).map((task) => (
              <button
                key={task.uuid}
                type="button"
                onClick={() => {
                  closeAllTasksModal();
                  onViewTask?.(task);
                }}
                className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-200 hover:bg-indigo-50/30 sm:p-4"
              >

                <div className="min-w-0 flex-1">

                  <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                    {task.title}
                  </p>

                  <p className="mt-1.5 text-[10px] text-slate-400">
                    {task.start_date
                      ? `Start: ${getDateValue(task.start_date)}`
                      : "Start date not set"}
                    {" · "}
                    {task.due_date
                      ? `Due: ${getDateValue(task.due_date)}`
                      : "Due date not set"}
                  </p>

                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">

                  {task.priority && (
                    <span
                      className={`text-[10px] font-semibold capitalize ${getPriorityClass(task.priority)}`}
                    >
                      {task.priority}
                    </span>
                  )}

                  {task.status && (
                    <span
                      className={`rounded-md border px-2 py-1 text-[9px] font-semibold ${getStatusClass(task.status)}`}
                    >
                      {task.status.replaceAll("_", " ")}
                    </span>
                  )}

                </div>

              </button>
            ))}

          </div>
        )}

      </div>

      {/* FOOTER */}

      <div className="flex justify-end border-t border-slate-200 bg-slate-50/70 px-5 py-3 sm:px-6">

        <button
          type="button"
          onClick={closeAllTasksModal}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Close
        </button>

      </div>

    </div>
  </div>
)}

    </div>
  );
};

export default TaskCalendar;