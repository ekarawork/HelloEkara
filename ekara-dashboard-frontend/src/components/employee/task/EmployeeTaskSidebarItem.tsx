// "use client";

// import { UsersRound } from "lucide-react";

// /* ========================= Types ========================= */

// export type EmployeeTaskSidebarItemStatus =
//   | "TODO"
//   | "IN_PROGRESS"
//   | "IN_REVIEW"
//   | "COMPLETED"
//   | "OVERDUE";

// export interface EmployeeTaskSidebarItemData {
//   id: number;

//   title: string;

//   employeeNames: string[];

//   employeeDesignations: string[];

//   employeeInitials: string[];

//   employeeProfileImages: (string | null)[];

//   preview: string;

//   time: string;

//   status: EmployeeTaskSidebarItemStatus;

//   unread?: number;

//   employeeStatuses?: ("ACTIVE" | "INACTIVE")[];
// }

// /* ========================= Props ========================= */

// interface EmployeeTaskSidebarItemProps {
//   task: EmployeeTaskSidebarItemData;

//   selected?: boolean;

//   onClick?: () => void;
// }

// /* ========================= Component ========================= */

// export default function EmployeeTaskSidebarItem({
//   task,
//   selected = false,
//   onClick,
// }: EmployeeTaskSidebarItemProps) {
//   const employeeCount = task.employeeNames?.length ?? 0;

//   const visibleEmployeeNames = (
//     task.employeeNames ?? []
//   ).slice(0, 2);

//   const remainingEmployeeCount = Math.max(
//     employeeCount - 2,
//     0
//   );

//   const visibleDesignations = (
//     task.employeeDesignations ?? []
//   ).slice(0, 2);

//   const remainingDesignationCount = Math.max(
//     (task.employeeDesignations?.length ?? 0) - 2,
//     0
//   );

//   const profileImage = task.employeeProfileImages?.[0];
//   const employeeInitial = task.employeeInitials?.[0];

//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className={`w-full border-b border-slate-100 px-4 py-3.5 text-left transition-colors duration-200 ${
//         selected
//           ? "bg-indigo-50/80"
//           : "bg-white hover:bg-slate-50"
//       }`}
//     >
//       <div className="flex min-w-0 gap-3">
//         {/* ========================= Avatar ========================= */}

//         <div className="relative shrink-0">
//           {profileImage ? (
//             <img
//               src={profileImage}
//               alt={employeeInitial || "Employee"}
//               className="h-10 w-10 rounded-full object-cover"
//             />
//           ) : (
//             <div
//               className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${
//                 selected
//                   ? "bg-[#2E3192] text-white"
//                   : "bg-slate-100 text-slate-600"
//               }`}
//             >
//               {employeeInitial || "—"}
//             </div>
//           )}

//           {/* Active employee indicator */}

//           {task.employeeStatuses?.[0] === "ACTIVE" && (
//             <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
//           )}
//         </div>

//         {/* ========================= Content ========================= */}

//         <div className="min-w-0 flex-1">
//           {/* ========================= Title + Time ========================= */}

//           <div className="flex min-w-0 items-start justify-between gap-2">
//             <h3
//               className={`min-w-0 truncate text-sm font-semibold ${
//                 selected
//                   ? "text-indigo-900"
//                   : "text-slate-800"
//               }`}
//             >
//               {task.title}
//             </h3>

//             {task.time && (
//               <span className="shrink-0 text-[10px] text-slate-400">
//                 {task.time}
//               </span>
//             )}
//           </div>

//           {/* ========================= Employee Names ========================= */}

//           <div className="mt-1 flex min-w-0 items-center gap-1.5">
//             <UsersRound
//               size={12}
//               className="shrink-0 text-slate-400"
//             />

//             <p className="min-w-0 truncate text-xs text-slate-500">
//               {visibleEmployeeNames.length > 0
//                 ? visibleEmployeeNames.join(", ")
//                 : "No employee assigned"}

//               {remainingEmployeeCount > 0 && (
//                 <span className="ml-1 font-medium text-indigo-500">
//                   +{remainingEmployeeCount}
//                 </span>
//               )}
//             </p>
//           </div>

//           {/* ========================= Designation + Status ========================= */}

//           <div className="mt-1 flex min-w-0 items-center gap-2">
//             {visibleDesignations.length > 0 && (
//               <p className="min-w-0 truncate text-[10px] text-slate-400">
//                 {visibleDesignations.join(", ")}

//                 {remainingDesignationCount > 0 && (
//                   <span className="ml-1">
//                     +{remainingDesignationCount} more
//                   </span>
//                 )}
//               </p>
//             )}

//             <EmployeeTaskStatusBadge
//               status={task.status}
//             />
//           </div>

//           {/* ========================= Task Preview ========================= */}

//           {task.preview && (
//             <p className="mt-1 truncate text-[11px] text-slate-400">
//               {task.preview}
//             </p>
//           )}

//           {/* ========================= Unread Count ========================= */}

//           {task.unread && task.unread > 0 && (
//             <div className="mt-2 flex justify-end">
//               <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-bold text-white">
//                 {task.unread}
//               </span>
//             </div>
//           )}
//         </div>
//       </div>
//     </button>
//   );
// }

// /* ========================= Status Badge ========================= */

// function EmployeeTaskStatusBadge({
//   status,
// }: {
//   status: EmployeeTaskSidebarItemStatus;
// }) {
//   const statusConfig: Record<
//     EmployeeTaskSidebarItemStatus,
//     {
//       label: string;
//       className: string;
//     }
//   > = {
//     TODO: {
//       label: "To Do",
//       className: "bg-slate-100 text-slate-600",
//     },

//     IN_PROGRESS: {
//       label: "In Progress",
//       className: "bg-blue-50 text-blue-600",
//     },

//     IN_REVIEW: {
//       label: "In Review",
//       className: "bg-amber-50 text-amber-600",
//     },

//     COMPLETED: {
//       label: "Completed",
//       className: "bg-emerald-50 text-emerald-600",
//     },
//     OVERDUE: {
//   label: "Overdue",
//   className: "bg-red-50 text-red-600",
// },
//   };

//   const config = statusConfig[status];

//   return (
//     <span
//       className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${config.className}`}
//     >
//       {config.label}
//     </span>
//   );
// }

"use client";

import { UsersRound } from "lucide-react";

/* ========================= Types ========================= */

export type EmployeeTaskSidebarItemStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "OVERDUE";

export interface EmployeeTaskSidebarItemData {
  id: number;
  title: string;
  employeeNames: string[];
  employeeDesignations: string[];
  employeeInitials: string[];
  employeeProfileImages: (string | null)[];
  preview: string;
  time: string;
  status: EmployeeTaskSidebarItemStatus;
  unread?: number;
  employeeStatuses?: ("ACTIVE" | "INACTIVE")[];
}

/* ========================= Props ========================= */

interface EmployeeTaskSidebarItemProps {
  task: EmployeeTaskSidebarItemData;
  selected?: boolean;
  onClick?: () => void;
}

/* ========================= Component ========================= */

export default function EmployeeTaskSidebarItem({
  task,
  selected = false,
  onClick,
}: EmployeeTaskSidebarItemProps) {
  const employeeCount = task.employeeNames?.length ?? 0;

  const visibleEmployeeNames = (
    task.employeeNames ?? []
  ).slice(0, 2);

  const remainingEmployeeCount = Math.max(
    employeeCount - 2,
    0
  );

  const visibleDesignations = (
    task.employeeDesignations ?? []
  ).slice(0, 2);

  const remainingDesignationCount = Math.max(
    (task.employeeDesignations?.length ?? 0) - 2,
    0
  );

  const profileImage = task.employeeProfileImages?.[0];
  const employeeInitial = task.employeeInitials?.[0];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`
  group relative block w-full min-w-0 border-b border-slate-100/80
  px-3 py-3 text-left
  transition-all duration-200
  sm:px-4 sm:py-4
  active:bg-slate-50
        ${
          selected
            ? "bg-gradient-to-r from-indigo-50/90 via-blue-50/60 to-white"
            : "bg-white hover:bg-slate-50/80"
        }
      `}
    >
      {/* SELECTED INDICATOR */}

      <span
        className={`
          absolute bottom-3 left-0 top-3 w-[3px]
          rounded-r-full transition-all duration-200
          ${
            selected
              ? "bg-[#2E3192]"
              : "bg-transparent group-hover:bg-indigo-200"
          }
        `}
      />

      <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">

        {/* ========================= AVATAR ========================= */}

        <div className="relative mt-0.5 shrink-0">

          {profileImage ? (
            <img
              src={profileImage}
              alt={employeeInitial || "Employee"}
              className={`
                h-9 w-9 rounded-full object-cover
                sm:h-10 sm:w-10
                ring-2 transition-all duration-200
                ${
                  selected
                    ? "ring-indigo-200"
                    : "ring-slate-100 group-hover:ring-indigo-200"
                }
              `}
            />
          ) : (
            <div
              className={`
                flex h-9 w-9 items-center justify-center
                sm:h-10 sm:w-10
                rounded-full text-xs font-bold
                ring-2 transition-all duration-200
                ${
                  selected
                    ? "bg-[#2E3192] text-white ring-indigo-200"
                    : "bg-slate-100 text-slate-600 ring-slate-100 group-hover:bg-indigo-50 group-hover:text-[#2E3192] group-hover:ring-indigo-100"
                }
              `}
            >
              {employeeInitial || "—"}
            </div>
          )}

          {/* ACTIVE INDICATOR */}

          {task.employeeStatuses?.[0] === "ACTIVE" && (
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 shadow-sm" />
          )}

        </div>

        {/* ========================= TASK CONTENT ========================= */}

        <div className="min-w-0 flex-1">

          {/* TITLE + TIME */}

          <div className="flex min-w-0 items-start justify-between gap-1.5 sm:items-center sm:gap-2">

            <h3
              className={`
                min-w-0 flex-1 line-clamp-2 break-words text-[12px] font-semibold leading-4
                sm:truncate sm:text-[13px] sm:leading-normal
                transition-colors duration-200
                ${
                  selected
                    ? "text-[#252B62]"
                    : "text-slate-800 group-hover:text-[#2E3192]"
                }
              `}
            >
              {task.title}
            </h3>

            {task.time && (
              <span
                className={`
                  max-w-[76px] shrink-0 truncate text-[9px] font-medium
                  sm:max-w-none sm:text-[10px]
                  ${
                    selected
                      ? "text-[#2E3192]"
                      : "text-slate-400"
                  }
                `}
              >
                {task.time}
              </span>
            )}

          </div>

          {/* EMPLOYEE NAMES */}

          <div className="mt-1 flex min-w-0 items-center gap-1.5 sm:mt-1.5">

            <UsersRound
              size={12}
              className="shrink-0 text-slate-400"
            />

            <p className="min-w-0 flex-1 truncate text-[10px] text-slate-500 sm:text-[11px]">
              {visibleEmployeeNames.length > 0
                ? visibleEmployeeNames.join(", ")
                : "No employee assigned"}

              {remainingEmployeeCount > 0 && (
                <span className="ml-1 font-semibold text-[#2E3192]">
                  +{remainingEmployeeCount}
                </span>
              )}
            </p>

          </div>

          {/* DESIGNATION + STATUS */}

          <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-1.5 sm:mt-2 sm:gap-2">

            {visibleDesignations.length > 0 && (
              <p className="min-w-0 flex-1 truncate text-[9px] text-slate-400 sm:text-[10px]">
                {visibleDesignations.join(", ")}

                {remainingDesignationCount > 0 && (
                  <span className="ml-1">
                    +{remainingDesignationCount} more
                  </span>
                )}
              </p>
            )}

            <EmployeeTaskStatusBadge status={task.status} />

          </div>

          {/* MESSAGE PREVIEW */}

          {task.preview && (
            <p
              className={`
                mt-1.5 line-clamp-2 break-words text-[10px] leading-4
sm:mt-2 sm:truncate sm:text-[11px]
                ${
                  task.unread && task.unread > 0
                    ? "font-medium text-slate-600"
                    : "text-slate-400"
                }
              `}
            >
              {task.preview}
            </p>
          )}

        </div>

        {/* ========================= UNREAD COUNT ========================= */}

        {task.unread !== undefined && task.unread > 0 && (
          <div className="flex shrink-0 items-center self-center">

            <span className="flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#2E3192] px-1.5 text-[10px] font-semibold text-white shadow-sm shadow-indigo-200">
              {task.unread}
            </span>

          </div>
        )}

      </div>
    </button>
  );
}

/* ========================= STATUS BADGE ========================= */

function EmployeeTaskStatusBadge({
  status,
}: {
  status: EmployeeTaskSidebarItemStatus;
}) {
  const statusConfig: Record<
    EmployeeTaskSidebarItemStatus,
    {
      label: string;
      className: string;
    }
  > = {
    TODO: {
      label: "To Do",
      className: "bg-slate-100 text-slate-600 ring-slate-200/70",
    },

    IN_PROGRESS: {
      label: "In Progress",
      className: "bg-blue-50 text-blue-600 ring-blue-100",
    },

    IN_REVIEW: {
      label: "In Review",
      className: "bg-amber-50 text-amber-600 ring-amber-100",
    },

    COMPLETED: {
      label: "Completed",
      className: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },

    OVERDUE: {
      label: "Overdue",
      className: "bg-red-50 text-red-600 ring-red-100",
    },
  };

  const config = statusConfig[status];

  return (
    <span
      className={`
        inline-flex max-w-full shrink-0 items-center whitespace-nowrap rounded-full
px-1.5 py-0.5 text-[8px] font-semibold
ring-1 ring-inset
sm:px-2 sm:text-[9px]
        ${config.className}
      `}
    >
      {config.label}
    </span>
  );
}