// "use client";

// import { useState, type ReactNode } from "react";
// import {
//   CheckCircle2,
//   ChevronDown,
//   Clock3,
//   Filter,
//   Inbox,
//   ListTodo,
//   RefreshCw,
//   Search,
//   Maximize2,
//   Minimize2,
// } from "lucide-react";

// import EmployeeTaskSidebarItem, {
//   type EmployeeTaskSidebarItemData,
// } from "@/src/components/employee/task/EmployeeTaskSidebarItem";

// import type {
//   EmployeeTaskStatusFilter,
// } from "@/src/components/employee/task/EmployeeTaskFilters";

// import EmployeeTaskPagination from "@/src/components/employee/task/EmployeeTaskPagination";

// /* ========================= Props ========================= */

// interface EmployeeTaskSidebarProps {
//   tasks: EmployeeTaskSidebarItemData[];

//   selectedTaskId?: number | null;

//   onTaskSelect?: (taskId: number) => void;

//   loading?: boolean;

//   /* ========================= Backend Pagination ========================= */

//   currentPage?: number;

//   totalPages?: number;

//   onPageChange?: (page: number) => void;

//   /* ========================= Backend Search / Filter ========================= */

//   search?: string;

//   onSearchChange?: (value: string) => void;

//   activeFilter?: EmployeeTaskStatusFilter;

//   onFilterChange?: (
//     filter: EmployeeTaskStatusFilter
//   ) => void;
//   /* ========================= Full Screen ========================= */

// isFullScreen?: boolean;

// onToggleFullScreen?: () => void;
// }

// /* ========================= Component ========================= */

// export default function EmployeeTaskSidebar({
//   tasks,
//   selectedTaskId = null,
//   onTaskSelect,
//   loading = false,

//   currentPage = 1,
//   totalPages = 1,
//   onPageChange,

//   search = "",
//   onSearchChange,

//   activeFilter = "ALL",
//   onFilterChange,
//   isFullScreen = false,
// onToggleFullScreen,
// }: EmployeeTaskSidebarProps) {
//   /* ========================= State ========================= */

//   const [showFilters, setShowFilters] = useState(false);

//   /* ========================= Filter Label ========================= */

//   const filterLabel = getFilterLabel(activeFilter);

//   /* ========================= Filter Counts ========================= */

//   const filterCounts = {
//     all: tasks.length,

//     todo: tasks.filter(
//       (task) => task.status === "TODO"
//     ).length,

//     inProgress: tasks.filter(
//       (task) => task.status === "IN_PROGRESS"
//     ).length,

//     inReview: tasks.filter(
//       (task) => task.status === "IN_REVIEW"
//     ).length,

//     completed: tasks.filter(
//       (task) => task.status === "COMPLETED"
//     ).length,
//   };

//   /* ========================= Handlers ========================= */

//   const handleFilterChange = (
//     filter: EmployeeTaskStatusFilter
//   ) => {
//     onFilterChange?.(filter);
//     setShowFilters(false);
//   };

//   /* ========================= Render ========================= */


//   return (
// <aside
//   className={`
//     flex
//     h-full
//     min-h-0
//     w-full
//     min-w-0
//     flex-col
//     bg-white
//     ${
//       isFullScreen
//         ? ""
//         : "border-r border-slate-200"
//     }
//   `}
// >
//       {/* SIDEBAR HEADER */}

//       <div className="shrink-0 border-b border-slate-100 px-4 py-3">
//         <div className="flex items-center justify-between gap-3">
//           <button
//             type="button"
//             onClick={() => setShowFilters((prev) => !prev)}
//             disabled={loading}
//             className="
//               flex items-center gap-2 rounded-lg px-2 py-1.5
//               text-sm font-semibold text-slate-700 transition
//               hover:bg-slate-50 disabled:cursor-not-allowed
//               disabled:opacity-60
//             "
//           >
//             <ListTodo size={17} className="text-[#2E3192]" />
//             <span>{filterLabel}</span>
//             <ChevronDown
//               size={15}
//               className={`text-slate-400 transition-transform ${
//                 showFilters ? "rotate-180" : ""
//               }`}
//             />
//           </button>

// <button
//   type="button"
//   onClick={onToggleFullScreen}
//   disabled={loading}
//   title={
//     isFullScreen
//       ? "Exit workspace full screen"
//       : "View workspace full screen"
//   }
//   aria-label={
//     isFullScreen
//       ? "Exit workspace full screen"
//       : "View workspace full screen"
//   }
//   className="
//     flex h-9 w-9 shrink-0 items-center justify-center
//     rounded-lg border border-slate-200 bg-white
//     text-slate-500 transition
//     hover:border-indigo-200
//     hover:bg-indigo-50
//     hover:text-[#2E3192]
//     disabled:cursor-not-allowed
//     disabled:opacity-50
//   "
// >
//   {isFullScreen ? (
//     <Minimize2 size={17} />
//   ) : (
//     <Maximize2 size={17} />
//   )}
// </button>
//         </div>

//         {/* FILTER DROPDOWN */}

//         {showFilters && (
//           <div className="mt-3 rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_2px_8px_rgba(46,49,146,0.16)]">
//             <EmployeeTaskFilterButton
//               active={activeFilter === "ALL"}
//               icon={<Inbox size={15} />}
//               label="All Tasks"
//               count={filterCounts.all}
//               onClick={() => handleFilterChange("ALL")}
//             />

//             <EmployeeTaskFilterButton
//               active={activeFilter === "TODO"}
//               icon={<Clock3 size={15} />}
//               label="To Do"
//               count={filterCounts.todo}
//               onClick={() => handleFilterChange("TODO")}
//             />

//             <EmployeeTaskFilterButton
//               active={activeFilter === "IN_PROGRESS"}
//               icon={<Clock3 size={15} />}
//               label="In Progress"
//               count={filterCounts.inProgress}
//               onClick={() => handleFilterChange("IN_PROGRESS")}
//             />

//             <EmployeeTaskFilterButton
//               active={activeFilter === "IN_REVIEW"}
//               icon={<Filter size={15} />}
//               label="In Review"
//               count={filterCounts.inReview}
//               onClick={() => handleFilterChange("IN_REVIEW")}
//             />

//             <EmployeeTaskFilterButton
//               active={activeFilter === "COMPLETED"}
//               icon={<CheckCircle2 size={15} />}
//               label="Completed"
//               count={filterCounts.completed}
//               onClick={() => handleFilterChange("COMPLETED")}
//             />
//           </div>
//         )}
//       </div>

//       {/* CONVERSATIONS HEADER */}

//       <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3">
//         <div>
//           <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
//             Conversations
//           </p>

//           <p className="mt-0.5 text-xs text-slate-500">
//             {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
//           </p>
//         </div>
//       </div>

//       {/* TASK LIST */}

//       <div className="task-scroll min-h-0 flex-1 overflow-y-auto">
//         {loading ? (
//           <div className="flex h-full min-h-60 flex-col items-center justify-center px-6 text-center">
//             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
//               <RefreshCw
//                 size={20}
//                 className="animate-spin text-indigo-500"
//               />
//             </div>

//             <h3 className="mt-4 text-sm font-semibold text-slate-700">
//               Loading tasks...
//             </h3>

//             <p className="mt-1 text-xs leading-5 text-slate-500">
//               Please wait while tasks are being loaded.
//             </p>
//           </div>
//         ) : tasks.length === 0 ? (
//           <div className="flex h-full min-h-60 flex-col items-center justify-center px-6 text-center">
//             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
//               <Search size={20} className="text-slate-400" />
//             </div>

//             <h3 className="mt-4 text-sm font-semibold text-slate-700">
//               No tasks found
//             </h3>

//             <p className="mt-1 text-xs leading-5 text-slate-500">
//               Try changing your search or task filter.
//             </p>
//           </div>
//         ) : (
//           <div>
//             {tasks.map((task) => (
//               <EmployeeTaskSidebarItem
//                 key={task.id}
//                 task={task}
//                 selected={selectedTaskId === task.id}
//                 onClick={() => onTaskSelect?.(task.id)}
//               />
//             ))}
//           </div>
//         )}
//       </div>

//       {/* PAGINATION */}

//       {!loading && tasks.length > 0 && onPageChange && (
//         <EmployeeTaskPagination
//           currentPage={currentPage}
//           totalPages={totalPages}
//           onPageChange={onPageChange}
//         />
//       )}
//     </aside>
//   );

// }

// /* ========================= Filter Button ========================= */

// interface EmployeeTaskFilterButtonProps {
//   active: boolean;
//   icon: ReactNode;
//   label: string;
//   count: number;
//   onClick: () => void;
// }

// function EmployeeTaskFilterButton({
//   active,
//   icon,
//   label,
//   count,
//   onClick,
// }: EmployeeTaskFilterButtonProps) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-all duration-200 ${
//         active
//           ? "bg-[#2E3192]/10 text-[#2E3192]"
//           : "text-slate-600 hover:bg-[#2E3192]/10 hover:text-[#2E3192]"
//       }`}
//     >
//       <span className="flex items-center gap-2">
//         {icon}
//         {label}
//       </span>

//       <span
//         className={`text-xs ${
//           active
//             ? "font-semibold text-[#2E3192]"
//             : "text-slate-400"
//         }`}
//       >
//         {count}
//       </span>
//     </button>
//   );
// }

// /* ========================= Filter Label ========================= */

// function getFilterLabel(
//   filter: EmployeeTaskStatusFilter
// ) {
//   switch (filter) {
//     case "TODO":
//       return "To Do";

//     case "IN_PROGRESS":
//       return "In Progress";

//     case "IN_REVIEW":
//       return "In Review";

//     case "COMPLETED":
//       return "Completed";

//     default:
//       return "All Tasks";
//   }
// }

"use client";

import {
  CheckCircle2,
  Search,
  Maximize2,
  Minimize2,
  MessageSquare,
  X,
} from "lucide-react";

import { Poppins } from "next/font/google";

import EmployeeTaskSidebarItem, {
  type EmployeeTaskSidebarItemData,
} from "@/src/components/employee/task/EmployeeTaskSidebarItem";

import type {
  EmployeeTaskStatusFilter,
} from "@/src/components/employee/task/EmployeeTaskFilters";

import EmployeeTaskPagination from "@/src/components/employee/task/EmployeeTaskPagination";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskSidebarProps {
  tasks: EmployeeTaskSidebarItemData[];

  selectedTaskId?: number | null;

  onTaskSelect?: (taskId: number) => void;

  loading?: boolean;

  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;

  search?: string;
  onSearchChange?: (value: string) => void;

  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskSidebar({
  tasks,
  selectedTaskId = null,
  onTaskSelect,
  loading = false,

  currentPage = 1,
  totalPages = 1,
  onPageChange,

  search = "",
  onSearchChange,

  isFullScreen = false,
  onToggleFullScreen,
}: EmployeeTaskSidebarProps) {

  /* =========================================================
     HANDLERS
  ========================================================= */

  const handleSearchChange = (
    value: string
  ) => {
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

     <div className="
        shrink-0
        border-b
        border-slate-100
        bg-white
        px-3
        py-3
        sm:px-4
        sm:py-4
        xl:px-5
      ">

        <div className="flex items-center justify-between gap-3">

          <div className="flex min-w-0 items-center gap-3">

            <div className="
              flex
             h-9
              w-9
              sm:h-10
              sm:w-10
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
            ">
              <MessageSquare
  size={18}
  strokeWidth={1.9}
/>
            </div>

            <div className="min-w-0">
              <h2 className="
                text-sm
                font-bold
                tracking-tight
                text-slate-900
                sm:text-base
              ">
                Task Messages
              </h2>

              <p className="
                mt-0.5
                text-[10px]
                font-medium
                text-slate-400
                sm:text-[11px]
              ">
                Your task conversations
              </p>
            </div>

          </div>

          {/* FULL SCREEN */}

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
sm:h-9
sm:w-9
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

          <div className="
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
          ">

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

      </div>

      {/* =====================================================
          TASK LIST HEADER
      ===================================================== */}

    <div className="
  flex
  shrink-0
  items-center
  justify-between
  gap-2
  border-b
  border-slate-100
  bg-slate-50/50
  px-3
  py-2.5
  sm:px-4
  sm:py-3
  xl:px-5
">

        <div className="min-w-0">
          <p className="
            text-[10px]
            font-semibold
            uppercase
            tracking-[0.12em]
            text-slate-400
          ">
            All Conversations
          </p>

          <p className="mt-0.5 text-[11px] font-medium text-slate-500">
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
          </p>
        </div>

        {loading && (
          <span className="
            h-4
            w-4
            animate-spin
            rounded-full
            border-2
            border-indigo-100
            border-t-[#2E3192]
          " />
        )}

      </div>

      {/* =====================================================
          TASK LIST
      ===================================================== */}

      <div className="
  task-scroll
  min-h-0
  min-w-0
  flex-1
  overflow-x-hidden
  overflow-y-auto
  overscroll-contain
  bg-white
">

        {loading ? (

          <div className="
            flex
            h-full
           min-h-48
px-3
sm:min-h-60
sm:px-6
            flex-col
            items-center
            justify-center
            text-center
          ">

            <div className="
              flex
              h-12
              w-12
              items-center
              justify-center
              rounded-2xl
              bg-indigo-50
              text-[#2E3192]
            ">
              <div className="
                h-5
                w-5
                animate-spin
                rounded-full
                border-2
                border-indigo-200
                border-t-[#2E3192]
              " />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-700">
              Loading conversations...
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Please wait while your tasks are being loaded.
            </p>

          </div>

        ) : tasks.length === 0 ? (

          <div className="
            flex
            h-full
           min-h-48
px-3
sm:min-h-60
sm:px-6
            flex-col
            items-center
            justify-center
            text-center
          ">

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <Search size={20} className="text-slate-400" />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-700">
              No tasks found
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Try changing your search or task filter.
            </p>

          </div>

        ) : (

          <div className="w-full min-w-0">
  {tasks.map((task) => (
              <EmployeeTaskSidebarItem
                key={task.id}
                task={task}
                selected={selectedTaskId === task.id}
                onClick={() => onTaskSelect?.(task.id)}
              />
            ))}
          </div>

        )}

      </div>

      {/* =====================================================
          PAGINATION
      ===================================================== */}

      {!loading && tasks.length > 0 && onPageChange && (
        <div className="
  shrink-0
  min-w-0
  overflow-x-auto
  border-t
  border-slate-100
  bg-white
">
          <EmployeeTaskPagination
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

interface StatusFilterButtonProps {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
  disabled?: boolean;
}

function StatusFilterButton({
  active,
  label,
  count,
  onClick,
  disabled = false,
}: StatusFilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`
        inline-flex
        min-h-7
        items-center
        gap-1
        rounded-lg
        border
        px-2
        py-1
        text-[9px]
        font-semibold
        transition-all
        duration-200
        active:scale-[0.97]
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${
          active
            ? "border-[#2E3192] bg-indigo-50 text-[#2E3192]"
            : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-slate-50 hover:text-[#2E3192]"
        }
      `}
    >
      {active && (
        <CheckCircle2
          size={11}
          strokeWidth={2.5}
        />
      )}

      {label}

      <span className={`
        rounded-md
        px-1
        text-[9px]
        ${
          active
            ? "bg-white text-[#2E3192]"
            : "bg-slate-100 text-slate-500"
        }
      `}>
        {count}
      </span>
    </button>
  );
}