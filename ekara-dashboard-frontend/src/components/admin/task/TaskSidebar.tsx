
"use client";

import { useState } from "react";

import {
  CheckCircle2,
  ChevronDown,
  Clock3,
  Filter,
  Inbox,
  ListTodo,
  Plus,
  Search,
  RefreshCw,
  Maximize2,
  Minimize2,
  MessageSquare,
  X,
} from "lucide-react";

import { Poppins } from "next/font/google";

import TaskSidebarItem, {
  TaskSidebarItemData,
} from "@/src/components/admin/task/TaskSidebarItem";

import TaskPagination from "@/src/components/admin/task/TaskPagination";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

export type TaskSidebarStatus =
  | "ALL"
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "OVERDUE";

/* =========================================================
   PROPS
========================================================= */

interface TaskSidebarProps {
  tasks: TaskSidebarItemData[];

  selectedTaskId?: number | null;

  onTaskSelect?: (taskId: number) => void;

  onCreateTask?: () => void;

  loading?: boolean;

  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;

  search?: string;
  onSearchChange?: (value: string) => void;

  activeFilter?: TaskSidebarStatus;
  onFilterChange?: (filter: TaskSidebarStatus) => void;

  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function TaskSidebar({
  tasks,
  selectedTaskId = null,
  onTaskSelect,
  onCreateTask,
  loading = false,

  currentPage = 1,
  totalPages = 1,
  onPageChange,

  search = "",
  onSearchChange,

  activeFilter = "ALL",
  onFilterChange,

  isFullScreen = false,
  onToggleFullScreen,
}: TaskSidebarProps) {
  const [showFilters, setShowFilters] = useState(false);

  /* =========================================================
     FILTER LABEL
  ========================================================= */

  const filterLabel = getFilterLabel(activeFilter);

  /* =========================================================
     FILTER COUNTS
  ========================================================= */

  const filterCounts = {
    all: tasks.length,

    todo: tasks.filter(
      (task) => task.status === "TODO"
    ).length,

    inProgress: tasks.filter(
      (task) => task.status === "IN_PROGRESS"
    ).length,

    inReview: tasks.filter(
      (task) => task.status === "IN_REVIEW"
    ).length,

    completed: tasks.filter(
      (task) => task.status === "COMPLETED"
    ).length,

    overdue: tasks.filter(
      (task) => task.status === "OVERDUE"
    ).length,
  };

  /* =========================================================
     HANDLERS
  ========================================================= */

  const handleFilterChange = (
    filter: TaskSidebarStatus
  ) => {
    if (loading) return;

    onFilterChange?.(filter);
    setShowFilters(false);
  };

  const handleSearchChange = (value: string) => {
    if (loading) return;

    onSearchChange?.(value);
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <aside
      className={`
        ${poppins.className}
        relative
        flex
        h-full
        min-h-0
        w-full
        min-w-0
        flex-col
        overflow-hidden
        bg-white
        ${
          isFullScreen
            ? ""
            : "border-r-0 border-slate-200 sm:border-r"
        }
      `}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="
          shrink-0
          border-b
          border-slate-100
          bg-white
          px-3
          py-3
          sm:px-4
          sm:py-4
          xl:px-5
        "
      >
        {/* HEADER TITLE */}

        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-indigo-50
                to-blue-50
                text-[#2E3192]
                shadow-sm
                shadow-indigo-100/60
                sm:h-10
                sm:w-10
              "
            >
              <MessageSquare
                size={18}
                strokeWidth={1.9}
              />
            </div>

            <div className="min-w-0">
              <h2
                className="
                  text-sm
                  font-bold
                  tracking-tight
                  text-slate-900
                  sm:text-base
                "
              >
                Task Messages
              </h2>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  font-medium
                  text-slate-400
                  sm:text-[11px]
                "
              >
                Manage your task conversations
              </p>
            </div>
          </div>

          {/* FULL SCREEN BUTTON */}

          <button
            type="button"
            onClick={onToggleFullScreen}
            disabled={loading}
            title={
              isFullScreen
                ? "Exit workspace full screen"
                : "View workspace full screen"
            }
            aria-label={
              isFullScreen
                ? "Exit workspace full screen"
                : "View workspace full screen"
            }
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-slate-200
              bg-white
              text-slate-500
              shadow-sm
              transition-all
              duration-200
              hover:border-indigo-200
              hover:bg-indigo-50
              hover:text-[#2E3192]
              active:scale-95
              disabled:cursor-not-allowed
              disabled:opacity-50
              sm:h-9
              sm:w-9
            "
          >
            {isFullScreen ? (
              <Minimize2 size={17} />
            ) : (
              <Maximize2 size={17} />
            )}
          </button>
        </div>

        {/* =================================================
            SEARCH TASKS
        ================================================= */}

        <div className="mt-3 sm:mt-4">
          <div
            className="
              relative
              flex
              h-10
              w-full
              min-w-0
              items-center
              rounded-xl
              border
              border-slate-200
              bg-slate-50/70
              transition-all
              duration-200
              focus-within:border-indigo-300
              focus-within:bg-white
              focus-within:ring-4
              focus-within:ring-indigo-50
            "
          >
            <Search
              size={16}
              className="
                ml-3
                shrink-0
                text-slate-400
              "
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
              disabled={loading}
              placeholder="Search conversations..."
              aria-label="Search task conversations"
              className="
                h-full
                min-w-0
                flex-1
                bg-transparent
                px-2
                text-[11px]
                font-medium
                text-slate-700
                outline-none
                placeholder:text-slate-400
                disabled:cursor-not-allowed
                sm:px-2.5
              "
            />

            {search.trim() && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                disabled={loading}
                aria-label="Clear search"
                title="Clear search"
                className="
                  mr-2
                  flex
                  h-6
                  w-6
                  shrink-0
                  items-center
                  justify-center
                  rounded-md
                  text-slate-400
                  transition-colors
                  hover:bg-indigo-50
                  hover:text-[#2E3192]
                  disabled:opacity-50
                "
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* =================================================
            STATUS FILTER
        ================================================= */}

        <div className="relative mt-3 sm:mt-4">
          <button
            type="button"
            onClick={() =>
              setShowFilters((previous) => !previous)
            }
            disabled={loading}
            aria-expanded={showFilters}
            aria-haspopup="true"
            className="
              flex
              min-h-9
              w-full
              items-center
              justify-between
              gap-2
              rounded-xl
              border
              border-slate-200
              bg-white
              px-3
              py-2
              text-[11px]
              font-semibold
              text-slate-600
              shadow-sm
              transition-all
              duration-200
              hover:border-indigo-200
              hover:bg-indigo-50/40
              hover:text-[#2E3192]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <span className="flex min-w-0 items-center gap-2">
              <ListTodo
                size={15}
                className="shrink-0 text-[#2E3192]"
              />

              <span className="truncate">
                {filterLabel}
              </span>

              {activeFilter !== "ALL" && (
                <span
                  className="
                    rounded-md
                    bg-indigo-50
                    px-1.5
                    py-0.5
                    text-[9px]
                    font-bold
                    text-[#2E3192]
                  "
                >
                  FILTERED
                </span>
              )}
            </span>

            <ChevronDown
              size={15}
              className={`
                shrink-0
                text-slate-400
                transition-transform
                duration-200
                ${showFilters ? "rotate-180" : ""}
              `}
            />
          </button>

          {/* FILTER DROPDOWN */}

          {showFilters && (
            <div
              className="
                absolute
                left-0
                right-0
                top-full
                z-30
                mt-2
                rounded-xl
                border
                border-slate-200
                bg-white
                p-1.5
                shadow-[0_8px_25px_rgba(46,49,146,0.12)]
              "
            >
              <TaskFilterButton
                active={activeFilter === "ALL"}
                icon={<Inbox size={15} />}
                label="All Tasks"
                count={filterCounts.all}
                onClick={() =>
                  handleFilterChange("ALL")
                }
                disabled={loading}
              />

              <TaskFilterButton
                active={activeFilter === "TODO"}
                icon={<Clock3 size={15} />}
                label="To Do"
                count={filterCounts.todo}
                onClick={() =>
                  handleFilterChange("TODO")
                }
                disabled={loading}
              />

              <TaskFilterButton
                active={activeFilter === "IN_PROGRESS"}
                icon={<Clock3 size={15} />}
                label="In Progress"
                count={filterCounts.inProgress}
                onClick={() =>
                  handleFilterChange("IN_PROGRESS")
                }
                disabled={loading}
              />

              <TaskFilterButton
                active={activeFilter === "IN_REVIEW"}
                icon={<Filter size={15} />}
                label="In Review"
                count={filterCounts.inReview}
                onClick={() =>
                  handleFilterChange("IN_REVIEW")
                }
                disabled={loading}
              />

              <TaskFilterButton
                active={activeFilter === "COMPLETED"}
                icon={<CheckCircle2 size={15} />}
                label="Completed"
                count={filterCounts.completed}
                onClick={() =>
                  handleFilterChange("COMPLETED")
                }
                disabled={loading}
              />

              <TaskFilterButton
                active={activeFilter === "OVERDUE"}
                icon={<Clock3 size={15} />}
                label="Overdue"
                count={filterCounts.overdue}
                onClick={() =>
                  handleFilterChange("OVERDUE")
                }
                disabled={loading}
              />
            </div>
          )}
        </div>
      </div>

      {/* =====================================================
          TASK LIST
      ===================================================== */}

      <div
        className="
          task-scroll
          min-h-0
          min-w-0
          flex-1
          overflow-x-hidden
          overflow-y-auto
          overscroll-contain
          bg-white
        "
      >
        {loading ? (
          /* LOADING STATE */

          <div
            className="
              flex
              h-full
              min-h-48
              flex-col
              items-center
              justify-center
              px-3
              text-center
              sm:min-h-60
              sm:px-6
            "
          >
            <div
              className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-2xl
                bg-indigo-50
                text-[#2E3192]
              "
            >
              <RefreshCw
                size={20}
                className="animate-spin"
              />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-700">
              Loading conversations...
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Please wait while your tasks are being loaded.
            </p>
          </div>
        ) : tasks.length === 0 ? (
          /* EMPTY STATE */

          <div
            className="
              flex
              h-full
              min-h-48
              flex-col
              items-center
              justify-center
              px-3
              text-center
              sm:min-h-60
              sm:px-6
            "
          >
            <div
              className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-2xl
                bg-slate-100
                text-slate-400
              "
            >
              <Search size={20} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-700">
              No tasks found
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Try changing your search or task filter.
            </p>
          </div>
        ) : (
          /* TASK ITEMS */

          <div className="w-full min-w-0">
            {tasks.map((task) => (
              <TaskSidebarItem
                key={task.id}
                task={task}
                selected={selectedTaskId === task.id}
                onClick={() =>
                  onTaskSelect?.(task.id)
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* =====================================================
          PAGINATION
      ===================================================== */}

      {!loading && tasks.length > 0 && onPageChange && (
        <div
          className="
            shrink-0
            min-w-0
            overflow-x-auto
            border-t
            border-slate-100
            bg-white
          "
        >
          <TaskPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </aside>
  );
}

/* =========================================================
   STATUS FILTER BUTTON
========================================================= */

interface TaskFilterButtonProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  count: number;
  onClick: () => void;
  disabled?: boolean;
}

function TaskFilterButton({
  active,
  icon,
  label,
  count,
  onClick,
  disabled = false,
}: TaskFilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`
        flex
        min-h-9
        w-full
        items-center
        justify-between
        rounded-lg
        px-3
        py-2
        text-[11px]
        font-medium
        transition-all
        duration-200
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${
          active
            ? "bg-indigo-50 font-semibold text-[#2E3192]"
            : "text-slate-600 hover:bg-indigo-50/70 hover:text-[#2E3192]"
        }
      `}
    >
      <span className="flex items-center gap-2">
        <span
          className={
            active
              ? "text-[#2E3192]"
              : "text-slate-400"
          }
        >
          {icon}
        </span>

        {label}
      </span>

      <span className="flex items-center gap-2">
        <span
          className={`
            rounded-md
            px-1.5
            py-0.5
            text-[10px]
            ${
              active
                ? "bg-white font-semibold text-[#2E3192]"
                : "bg-slate-100 text-slate-500"
            }
          `}
        >
          {count}
        </span>

        {active && (
          <CheckCircle2
            size={13}
            strokeWidth={2.5}
            className="text-[#2E3192]"
          />
        )}
      </span>
    </button>
  );
}

/* =========================================================
   FILTER LABEL
========================================================= */

function getFilterLabel(filter: TaskSidebarStatus) {
  switch (filter) {
    case "TODO":
      return "To Do";

    case "IN_PROGRESS":
      return "In Progress";

    case "IN_REVIEW":
      return "In Review";

    case "COMPLETED":
      return "Completed";

    case "OVERDUE":
      return "Overdue";

    default:
      return "All Tasks";
  }
}
