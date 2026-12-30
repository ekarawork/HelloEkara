
// "use client";

// import { useMemo, useState } from "react";

// import {
//   ChevronLeft,
//   ChevronRight,
//   CalendarDays,
//   ClipboardList,
//   X,
// } from "lucide-react";

// import type { Task } from "@/src/types/employee/task.types";

// /* =========================================================
//    TYPES
// ========================================================= */

// interface EmployeeTaskCalendarProps {
//   tasks: Task[];
//   onViewTask?: (task: Task) => void;
// }

// interface CalendarDay {
//   date: Date;
//   isCurrentMonth: boolean;
// }

// /* =========================================================
//    CONSTANTS
// ========================================================= */

// const WEEK_DAYS = [
//   "Sun",
//   "Mon",
//   "Tue",
//   "Wed",
//   "Thu",
//   "Fri",
//   "Sat",
// ];

// /* =========================================================
//    HELPERS
// ========================================================= */

// const formatDate = (date: Date): string => {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const day = String(date.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// };

// const getDateValue = (value?: string | null): string => {
//   if (!value) return "";

//   return value.slice(0, 10);
// };

// const parseDate = (value?: string | null): Date | null => {
//   const dateString = getDateValue(value);

//   if (!dateString) return null;

//   const [year, month, day] = dateString.split("-").map(Number);

//   if (!year || !month || !day) return null;

//   return new Date(year, month - 1, day);
// };

// const formatDisplayDate = (dateString: string): string => {
//   const [year, month, day] = dateString.split("-").map(Number);

//   return new Date(year, month - 1, day).toLocaleDateString(
//     "en-IN",
//     {
//       day: "numeric",
//       month: "long",
//       year: "numeric",
//     }
//   );
// };

// const isSameDate = (
//   firstDate: Date,
//   secondDate: Date
// ): boolean => {
//   return (
//     firstDate.getFullYear() === secondDate.getFullYear() &&
//     firstDate.getMonth() === secondDate.getMonth() &&
//     firstDate.getDate() === secondDate.getDate()
//   );
// };

// /* =========================================================
//    STATUS STYLING
// ========================================================= */

// const getStatusClass = (status?: string | null) => {
//   switch (status?.toUpperCase()) {
//     case "COMPLETED":
//       return "border-green-100 bg-green-50 text-green-700";

//     case "IN_PROGRESS":
//       return "border-blue-100 bg-blue-50 text-blue-700";

//     case "IN_REVIEW":
//       return "border-violet-100 bg-violet-50 text-violet-700";

//     case "OVERDUE":
//       return "border-red-100 bg-red-50 text-red-600";

//     case "CANCELLED":
//       return "border-slate-200 bg-slate-50 text-slate-500";

//     default:
//       return "border-amber-100 bg-amber-50 text-amber-700";
//   }
// };

// const getPriorityClass = (priority?: string | null) => {
//   switch (priority?.toLowerCase()) {
//     case "urgent":
//     case "high":
//       return "text-red-600";

//     case "medium":
//       return "text-amber-600";

//     case "low":
//       return "text-green-600";

//     default:
//       return "text-slate-400";
//   }
// };

// /* =========================================================
//    COMPONENT
// ========================================================= */

// const EmployeeTaskCalendar = ({
//   tasks,
//   onViewTask,
// }: EmployeeTaskCalendarProps) => {
//   const today = new Date();

//   const [visibleMonth, setVisibleMonth] = useState<Date>(() => {
//     return new Date(
//       today.getFullYear(),
//       today.getMonth(),
//       1
//     );
//   });

//   const [selectedDate, setSelectedDate] = useState<string>(() =>
//     formatDate(today)
//   );

//   const [showAllTasksModal, setShowAllTasksModal] = useState(false);
//   const [modalDate, setModalDate] = useState("");

//   /* =========================================================
//      MONTH NAVIGATION
//   ========================================================= */

//   const goToPreviousMonth = () => {
//     setVisibleMonth((previous) =>
//       new Date(
//         previous.getFullYear(),
//         previous.getMonth() - 1,
//         1
//       )
//     );
//   };

//   const goToNextMonth = () => {
//     setVisibleMonth((previous) =>
//       new Date(
//         previous.getFullYear(),
//         previous.getMonth() + 1,
//         1
//       )
//     );
//   };

//   const goToToday = () => {
//     const todayDate = new Date();

//     setVisibleMonth(
//       new Date(
//         todayDate.getFullYear(),
//         todayDate.getMonth(),
//         1
//       )
//     );

//     handleDateSelect(formatDate(todayDate));
//   };

//   /* =========================================================
//      DATE SELECTION
//   ========================================================= */

//   const handleDateSelect = (dateString: string) => {
//     setSelectedDate(dateString);
//     openAllTasksModal(dateString);
//   };

//   const openAllTasksModal = (dateString: string) => {
//     setModalDate(dateString);
//     setShowAllTasksModal(true);
//   };

//   const closeAllTasksModal = () => {
//     setShowAllTasksModal(false);
//     setModalDate("");
//   };

//   /* =========================================================
//      CALENDAR DAYS
//   ========================================================= */

//   const calendarDays = useMemo(() => {
//     const year = visibleMonth.getFullYear();
//     const month = visibleMonth.getMonth();

//     const firstDay = new Date(year, month, 1);
//     const lastDay = new Date(year, month + 1, 0);

//     const firstDayIndex = firstDay.getDay();
//     const totalDays = lastDay.getDate();

//     const previousMonthLastDate = new Date(
//       year,
//       month,
//       0
//     ).getDate();

//     const days: CalendarDay[] = [];

//     // Previous month
//     for (
//       let index = firstDayIndex - 1;
//       index >= 0;
//       index--
//     ) {
//       days.push({
//         date: new Date(
//           year,
//           month - 1,
//           previousMonthLastDate - index
//         ),
//         isCurrentMonth: false,
//       });
//     }

//     // Current month
//     for (let day = 1; day <= totalDays; day++) {
//       days.push({
//         date: new Date(year, month, day),
//         isCurrentMonth: true,
//       });
//     }

//     // Next month
//     const remainingDays = 42 - days.length;

//     for (let day = 1; day <= remainingDays; day++) {
//       days.push({
//         date: new Date(year, month + 1, day),
//         isCurrentMonth: false,
//       });
//     }

//     return days;
//   }, [visibleMonth]);

//   /* =========================================================
//      TASKS FOR A PARTICULAR DATE
//   ========================================================= */

//   const getTasksForDate = (dateString: string) => {
//     const selectedDateValue = parseDate(dateString);

//     if (!selectedDateValue) return [];

//     return tasks.filter((task) => {
//       const startDate = parseDate(task.start_date);
//       const dueDate = parseDate(task.due_date);

//       if (!startDate && !dueDate) {
//         return false;
//       }

//       const firstDate = startDate ?? dueDate!;
//       const lastDate = dueDate ?? startDate!;

//       return (
//         selectedDateValue >= firstDate &&
//         selectedDateValue <= lastDate
//       );
//     });
//   };

//   const monthTitle = visibleMonth.toLocaleDateString(
//     "en-IN",
//     {
//       month: "long",
//       year: "numeric",
//     }
//   );

//   /* =========================================================
//      RENDER
//   ========================================================= */

//   return (
//     <div className="w-full space-y-5 px-3 sm:px-4 lg:px-6">

//       {/* =====================================================
//           CALENDAR CONTAINER
//       ===================================================== */}

//       <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">

//         {/* CALENDAR HEADER */}

//         <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4">

//           <div>
//             <h2 className="text-base font-bold text-slate-800 sm:text-lg">
//               {monthTitle}
//             </h2>

//             <p className="mt-0.5 text-[11px] text-slate-400">
//               View your assigned tasks by date.
//             </p>
//           </div>

//           <div className="flex items-center gap-2">

//             <button
//               type="button"
//               onClick={goToPreviousMonth}
//               aria-label="Previous month"
//               className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-[#2E3192]"
//             >
//               <ChevronLeft size={16} />
//             </button>

//             <button
//               type="button"
//               onClick={goToToday}
//               className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600 transition hover:border-[#2E3192]/20 hover:bg-[#2E3192]/5 hover:text-[#2E3192]"
//             >
//               Today
//             </button>

//             <button
//               type="button"
//               onClick={goToNextMonth}
//               aria-label="Next month"
//               className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-[#2E3192]"
//             >
//               <ChevronRight size={16} />
//             </button>

//           </div>
//         </div>

//         {/* WEEK HEADER */}

//         <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">

//           {WEEK_DAYS.map((day) => (
//             <div
//               key={day}
//               className="border-r border-slate-100 px-1 py-3 text-center text-[9px] font-bold uppercase tracking-wider text-slate-500 last:border-r-0 sm:text-[10px]"
//             >
//               {day}
//             </div>
//           ))}

//         </div>

//         {/* CALENDAR GRID */}

//         <div className="grid grid-cols-7">

//           {calendarDays.map(({ date, isCurrentMonth }, index) => {
//             const dateString = formatDate(date);

//             const dayTasks = getTasksForDate(dateString);

//             const isToday = isSameDate(date, today);
//             const isSelected = selectedDate === dateString;

//             const visibleTasks = dayTasks.slice(0, 3);

//             return (
//               <div
//                 key={`${dateString}-${index}`}
//                 role="button"
//                 tabIndex={0}
//                 aria-label={`Select ${dateString}`}
//                 aria-pressed={isSelected}
//                 onClick={() => handleDateSelect(dateString)}
//                 onKeyDown={(event) => {
//                   if (
//                     event.key === "Enter" ||
//                     event.key === " "
//                   ) {
//                     event.preventDefault();
//                     handleDateSelect(dateString);
//                   }
//                 }}
//                 className={[
//                   "group relative min-h-[125px] cursor-pointer border-b border-r border-slate-100 p-1.5 transition-colors sm:min-h-[145px] sm:p-2",
//                   isSelected
//                     ? "bg-indigo-50/60 ring-1 ring-inset ring-[#2E3192]/20"
//                     : "hover:bg-slate-50/80",
//                   !isCurrentMonth
//                     ? "bg-slate-50/50"
//                     : "bg-white",
//                 ].join(" ")}
//               >

//                 {/* DATE HEADER */}

//                 <div className="mb-2 flex items-center justify-between gap-1">

//                   <span
//                     className={[
//                       "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[10px] font-semibold sm:h-7 sm:min-w-7",
//                       isToday
//                         ? "bg-[#2E3192] text-white"
//                         : isSelected
//                           ? "bg-indigo-100 text-[#2E3192]"
//                           : isCurrentMonth
//                             ? "text-slate-700"
//                             : "text-slate-300",
//                     ].join(" ")}
//                   >
//                     {date.getDate()}
//                   </span>

//                 </div>

//                 {/* TASK COUNT */}

//                 {dayTasks.length > 0 && (
//                   <p className="mb-1.5 text-[8px] font-medium text-slate-400 sm:text-[9px]">
//                     {dayTasks.length}{" "}
//                     {dayTasks.length === 1 ? "task" : "tasks"}
//                   </p>
//                 )}

//                 {/* TASK PREVIEWS */}

//                 <div className="space-y-1">

//                   {visibleTasks.map((task) => (
//                     <button
//                       key={task.uuid}
//                       type="button"
//                       onClick={(event) => {
//                         event.stopPropagation();
//                         onViewTask?.(task);
//                       }}
//                       className="block w-full overflow-hidden rounded-md border border-slate-200 bg-white px-1.5 py-1.5 text-left transition hover:border-indigo-200 hover:shadow-sm"
//                     >

//                       <p className="line-clamp-2 text-[8px] font-semibold leading-3 text-slate-700 sm:text-[9px]">
//                         {task.title}
//                       </p>

//                       <div className="mt-1 flex flex-wrap items-center gap-1">

//                         {task.status && (
//                           <span
//                             className={`max-w-full truncate rounded border px-1 py-[1px] text-[7px] font-medium ${getStatusClass(task.status)}`}
//                           >
//                             {task.status.replaceAll("_", " ")}
//                           </span>
//                         )}

//                         {task.priority && (
//                           <span
//                             className={`text-[7px] font-semibold capitalize ${getPriorityClass(task.priority)}`}
//                           >
//                             {task.priority}
//                           </span>
//                         )}

//                       </div>

//                     </button>
//                   ))}

//                   {/* MORE TASKS */}

//                   {dayTasks.length > 3 && (
//                     <button
//                       type="button"
//                       onClick={(event) => {
//                         event.stopPropagation();
//                         openAllTasksModal(dateString);
//                       }}
//                       className="w-full rounded-md bg-slate-50 px-1 py-1 text-center text-[8px] font-semibold text-[#2E3192] transition hover:bg-indigo-50"
//                     >
//                       + {dayTasks.length - 3} more
//                     </button>
//                   )}

//                 </div>

//               </div>
//             );
//           })}

//         </div>
//       </div>

//       {/* =====================================================
//           ALL DATE TASKS MODAL
//       ===================================================== */}

//       {showAllTasksModal && (
//         <div
//           className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
//           onClick={closeAllTasksModal}
//         >
//           <div
//             className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
//             onClick={(event) => event.stopPropagation()}
//           >

//             {/* HEADER */}

//             <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">

//               <div className="flex items-center gap-3">

//                 <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
//                   <CalendarDays size={19} />
//                 </div>

//                 <div>
//                   <h2 className="text-sm font-bold text-slate-900 sm:text-base">
//                     All Tasks
//                   </h2>

//                   <p className="mt-0.5 text-[11px] text-slate-500">
//                     {modalDate
//                       ? formatDisplayDate(modalDate)
//                       : ""}
//                     {" · "}
//                     {getTasksForDate(modalDate).length} tasks
//                   </p>
//                 </div>

//               </div>

//               <button
//                 type="button"
//                 onClick={closeAllTasksModal}
//                 className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
//                 aria-label="Close modal"
//               >
//                 <X size={17} />
//               </button>

//             </div>

//             {/* TASK LIST */}

//             <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">

//               {getTasksForDate(modalDate).length === 0 ? (
//                 <div className="flex flex-col items-center justify-center py-12 text-center">

//                   <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-400">
//                     <ClipboardList size={22} />
//                   </div>

//                   <p className="text-sm font-semibold text-slate-600">
//                     No tasks found
//                   </p>

//                   <p className="mt-1 text-[11px] text-slate-400">
//                     There are no assigned tasks for this date.
//                   </p>

//                 </div>
//               ) : (
//                 <div className="space-y-2">

//                   {getTasksForDate(modalDate).map((task) => (
//                     <button
//                       key={task.uuid}
//                       type="button"
//                       onClick={() => {
//                         closeAllTasksModal();
//                         onViewTask?.(task);
//                       }}
//                       className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-200 hover:bg-indigo-50/30 sm:p-4"
//                     >

//                       <div className="min-w-0 flex-1">

//                         <p className="text-xs font-semibold text-slate-800 sm:text-sm">
//                           {task.title}
//                         </p>

//                         <p className="mt-1.5 text-[10px] text-slate-400">
//                           {task.start_date
//                             ? `Start: ${getDateValue(task.start_date)}`
//                             : "Start date not set"}
//                           {" · "}
//                           {task.due_date
//                             ? `Due: ${getDateValue(task.due_date)}`
//                             : "Due date not set"}
//                         </p>

//                       </div>

//                       <div className="flex shrink-0 flex-wrap items-center gap-2">

//                         {task.priority && (
//                           <span
//                             className={`text-[10px] font-semibold capitalize ${getPriorityClass(task.priority)}`}
//                           >
//                             {task.priority}
//                           </span>
//                         )}

//                         {task.status && (
//                           <span
//                             className={`rounded-md border px-2 py-1 text-[9px] font-semibold ${getStatusClass(task.status)}`}
//                           >
//                             {task.status.replaceAll("_", " ")}
//                           </span>
//                         )}

//                       </div>

//                     </button>
//                   ))}

//                 </div>
//               )}

//             </div>

//             {/* FOOTER */}

//             <div className="flex justify-end border-t border-slate-200 bg-slate-50/70 px-5 py-3 sm:px-6">

//               <button
//                 type="button"
//                 onClick={closeAllTasksModal}
//                 className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
//               >
//                 Close
//               </button>

//             </div>

//           </div>
//         </div>
//       )}

//     </div>
//   );
// };

// export default EmployeeTaskCalendar;


"use client";

import { useMemo, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock3,
  Flag,
  CheckCircle2,
  Circle,
  LayoutGrid,
  CalendarRange,
  ArrowUpRight,
  UsersRound,
} from "lucide-react";
import { Poppins } from "next/font/google";
import type { Task } from "@/src/types/employee/task.types";
import EmployeeTaskDetailsModal from "@/src/components/employee/task/EmployeeTaskDetailsModal";
/* =========================================================
   TYPES
========================================================= */

interface EmployeeTaskCalendarProps {
  tasks: Task[];
  onViewTask?: (task: Task) => void;
}

type CalendarView = "WEEK" | "MONTH";

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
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

const TASK_COLORS = [
  {
    bar: "bg-emerald-500",
    light: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-100",
    dot: "bg-emerald-500",
  },
  {
    bar: "bg-rose-500",
    light: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-100",
    dot: "bg-rose-500",
  },
  {
    bar: "bg-amber-400",
    light: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-100",
    dot: "bg-amber-400",
  },
  {
    bar: "bg-sky-500",
    light: "bg-sky-50",
    text: "text-sky-700",
    border: "border-sky-100",
    dot: "bg-sky-500",
  },
  {
    bar: "bg-violet-500",
    light: "bg-violet-50",
    text: "text-violet-700",
    border: "border-violet-100",
    dot: "bg-violet-500",
  },
  {
    bar: "bg-pink-500",
    light: "bg-pink-50",
    text: "text-pink-700",
    border: "border-pink-100",
    dot: "bg-pink-500",
  },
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

/* =========================================================
   TASK HELPERS
========================================================= */

const getTaskRange = (task: Task) => {
  const startDate = parseDate(task.start_date);
  const dueDate = parseDate(task.due_date);

  if (!startDate && !dueDate) return null;

  return {
    start: startDate ?? dueDate!,
    end: dueDate ?? startDate!,
  };
};

/* =========================================================
   STATUS COLORS - SAME AS FILTER
========================================================= */

const getStatusColor = (status: string) => {
  switch (status) {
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
   COMPONENT
========================================================= */

const EmployeeTaskCalendar = ({
  tasks,
  onViewTask,
}: EmployeeTaskCalendarProps) => {
  const today = getDateOnly(new Date());

  const [viewMode, setViewMode] = useState<CalendarView>("WEEK");

  const [visibleDate, setVisibleDate] = useState<Date>(() =>
    getMonday(today)
  );

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatDate(today)
  );

  const [selectedTaskId, setSelectedTaskId] = useState<
    string | null
  >(null);
const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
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

    setSelectedDate(formatDate(today));
  };

  const handleViewChange = (view: CalendarView) => {
    setViewMode(view);

    setVisibleDate(
      view === "WEEK"
        ? getMonday(
            parseDate(selectedDate) ?? today
          )
        : new Date(
            (parseDate(selectedDate) ?? today).getFullYear(),
            (parseDate(selectedDate) ?? today).getMonth(),
            1
          )
    );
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

  const handleTaskSelect = (task: Task) => {
    setSelectedTaskId(String(task.uuid));

    const range = getTaskRange(task);

    if (range) {
      setSelectedDate(formatDate(range.start));
    }
  };

  const handleTaskOpen = (task: Task) => {
    handleTaskSelect(task);
    onViewTask?.(task);
  };

  /* =========================================================
     TASK BAR POSITION
  ========================================================= */

  const getTaskBarPosition = (task: Task) => {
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

  /* =========================================================
     RENDER
  ========================================================= */

return (
  <div className={`${poppins.className} w-full min-w-0 space-y-4 pb-5`}>

      {/* =====================================================
          MAIN CALENDAR WORKSPACE
      ===================================================== */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
              <CalendarDays size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800 sm:text-lg">
                Project Tasks
              </h2>

              <p className="mt-0.5 text-[10px] font-medium text-slate-400 sm:text-[11px]">
                Manage and track your assigned tasks.
              </p>
            </div>

          </div>

          <div className="flex flex-wrap items-center gap-2">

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

                      return (
                        <button
                          key={formatDate(date)}
                          type="button"
                          onClick={() => {
                            setSelectedDate(formatDate(date));
                            setSelectedTaskId(null);
                          }}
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
                            {getTasksForDate(date).length > 0
                              ? `${getTasksForDate(date).length} tasks`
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
                        <span className="absolute -top-2 -left-1.5 rounded-full bg-rose-400 px-1.5 py-0.5 text-[7px] font-bold text-white shadow-sm">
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
                          There are no assigned tasks for this week.
                        </p>

                      </div>
                    ) : (
                      <div className="relative">

                        {weekTasks.map((task, index) => {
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
                                  onClick={() => {
                                    setSelectedDate(formatDate(date));
                                    setSelectedTaskId(null);
                                  }}
                                  className={`border-r border-slate-100 transition last:border-r-0 ${
                                    selectedDate === formatDate(date)
                                      ? "bg-indigo-50/40"
                                      : "hover:bg-slate-50/60"
                                  } ${
                                    dayIndex === 6 ? "border-r-0" : ""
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

                                <span className="h-5 w-5 shrink-0 overflow-hidden rounded-full border border-white/40 bg-white/20 flex items-center justify-center">
                                  <CheckCircle2 size={11} />
                                </span>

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
    MONTH VIEW - WEEK STYLE TASK BARS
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
              onClick={() => {
                setSelectedDate(dateString);
                setSelectedTaskId(null);
              }}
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

            {/* TASK BARS - SAME AS WEEK VIEW */}

            <div className="flex min-w-0 flex-col justify-center gap-1.5 px-2 py-2 sm:px-3">

              {dayTasks.length === 0 ? (
                <div className="flex min-h-[32px] items-center px-2">
                  <span className="text-[9px] font-medium text-slate-300">
                    No tasks scheduled
                  </span>
                </div>
              ) : (
                dayTasks.map((task) => {
                  const colors = getStatusColor(task.status);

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

                      <span className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/40 bg-white/20">
                        <CheckCircle2 size={11} />
                      </span>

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
                { label: "To Do", color: "bg-amber-400" },
                { label: "In Progress", color: "bg-sky-500" },
                { label: "In Review", color: "bg-violet-500" },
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
                  Your assigned task schedule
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
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${getStatusColor(selectedTask.status).light} ${getStatusColor(selectedTask.status).text}`}
                  >
                    <ClipboardTaskIcon />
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
                    className={`rounded-md border px-2 py-1 text-[8px] font-bold ${getStatusColor(selectedTask.status).light} ${getStatusColor(selectedTask.status).text} ${getStatusColor(selectedTask.status).border}`}
                  >
                    {selectedTask.status?.replaceAll("_", " ") ?? "TODO"}
                  </span>

                  {selectedTask.priority && (
                    <span
                      className={`flex items-center gap-1 text-[9px] font-semibold capitalize ${getPriorityColor(selectedTask.priority)}`}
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

                    <span className="text-[9px] font-semibold text-slate-700">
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

                    <span className="text-[9px] font-semibold text-slate-700">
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
  onClick={() => setIsDetailsModalOpen(true)}
  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-3 py-2.5 text-[10px] font-semibold text-white transition hover:bg-[#252878]"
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

                  {upcomingTasks.map((task, index) => {
                    const range = getTaskRange(task);

                    const colors =
                      getStatusColor(task.status);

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

            {/* TOTAL TASKS */}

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
                  className="h-full rounded-full bg-[#2E3192]"
                  style={{
                    width: `${
                      tasks.length > 0
                        ? (tasks.filter(
                            (task) =>
                              task.status?.toUpperCase() === "COMPLETED"
                          ).length /
                            tasks.length) *
                          100
                        : 0
                    }%`,
                  }}
                />

              </div>

              <p className="mt-2 text-right text-[8px] font-medium text-slate-400">
                {tasks.filter(
                  (task) =>
                    task.status?.toUpperCase() === "COMPLETED"
                ).length}{" "}
                completed
              </p>

            </div>

          </aside>

        </div>

      </div>

{/* TASK DETAILS MODAL */}

<EmployeeTaskDetailsModal
  open={isDetailsModalOpen}
  task={selectedTask}
  onClose={() => setIsDetailsModalOpen(false)}
/>
    </div>
  );
};

/* =========================================================
   SMALL ICON
========================================================= */

const ClipboardTaskIcon = () => {
  return <CheckCircle2 size={18} />;
};

export default EmployeeTaskCalendar;
