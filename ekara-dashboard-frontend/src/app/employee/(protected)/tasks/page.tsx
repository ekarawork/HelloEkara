// "use client";

// import {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";

// import {
//   RefreshCw,
//   ChevronDown,
//   LoaderCircle,
// } from "lucide-react";

// import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
// import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

// /* ========================= Task Components ========================= */

// import TaskSidebar from "@/src/components/employee/task/EmployeeTaskSidebar";
// import TaskChat from "@/src/components/employee/task/EmployeeTaskChat";
// import TaskEmptyState from "@/src/components/employee/task/EmployeeTaskEmptyState";
// import TaskSearch from "@/src/components/employee/task/EmployeeTaskSearch";
// import EmployeeTaskCalendar from "@/src/components/employee/task/EmployeeTaskCalendar";
// import TaskFilters, {
//   DEFAULT_TASK_FILTERS,
//   EmployeeTaskFiltersValue,
// } from "@/src/components/employee/task/EmployeeTaskFilters";
// import TaskSkeleton from "@/src/components/employee/task/EmployeeTaskSkeleton";
// import TaskPagination from "@/src/components/employee/task/EmployeeTaskPagination";
// import EmployeeTaskOverdueReason from "@/src/components/employee/task/EmployeeTaskOverdueReason";

// /* ========================= Hooks ========================= */

// import useTask from "@/src/hooks/employee/useTask";

// /* ========================= Types ========================= */

// import type {
//   Task,
//   TaskStatus,
//   TaskMessage,
// } from "@/src/types/employee/task.types";

// import type {
//   EmployeeTaskSidebarItemData,
//   EmployeeTaskSidebarItemStatus,
// } from "@/src/components/employee/task/EmployeeTaskSidebarItem";

// import type {
//   EmployeeTaskMessageData,
// } from "@/src/components/employee/task/EmployeeTaskMessage";

// import type {
//   EmployeeTaskChatHeaderData,
// } from "@/src/components/employee/task/EmployeeTaskChatHeader";

// /* =========================================================
//    Types
// ========================================================= */

// interface EmployeeTaskViewModel {
//   id: number;
//   uuid: string;
//   taskCode: string;
//   title: string;
//   description: string;

//   clientId: number;
//   clientName: string;

// // Individual employee assignment
// status: TaskStatus;

// // Parent task aggregate
// parentStatus: TaskStatus;
// parentProgress: number;

// priority: Task["priority"];

//   startDate: string;
//   dueDate: string;

//   estimatedHours: number;
//   progress: number;

//   createdAt: string;
//   updatedAt: string;

//   preview: string;
//   time: string;
//   unread?: number;

//   messages: EmployeeTaskMessageData[];
// }

// /* =========================================================
//    Helpers
// ========================================================= */

// const getInitials = (
//   value?: string | null
// ): string => {
//   if (!value) {
//     return "NA";
//   }

//   const parts = value
//     .trim()
//     .split(/\s+/)
//     .filter(Boolean);

//   if (parts.length === 1) {
//     return parts[0]
//       .slice(0, 2)
//       .toUpperCase();
//   }

//   return `${parts[0][0]}${
//     parts[parts.length - 1][0]
//   }`.toUpperCase();
// };

// /* ========================= Employee Assignment ========================= */

// const getMyAssignment = (task: Task) => {
//   return task.assignments?.[0] ?? null;
// };

// /* ========================= Message Mapper ========================= */

// const mapMessageToViewModel = (
//   message: TaskMessage
// ): EmployeeTaskMessageData => {
//   const senderName =
//     message.sender?.email ||
//     (message.sender_type === "ADMIN"
//       ? "Admin"
//       : "Employee");

//   return {
//     id: message.id,

//     senderId: message.sender_id,

//     senderName,

//     senderType:
//       message.sender_type === "ADMIN"
//         ? "ADMIN"
//         : "EMPLOYEE",

//     senderInitials:
//       message.sender_type === "ADMIN"
//         ? "AD"
//         : getInitials(senderName),

//     message: message.message,

//     time: new Date(
//       message.createdAt
//     ).toLocaleTimeString([], {
//       hour: "numeric",
//       minute: "2-digit",
//     }),

//     type:
//       message.message_type === "TASK"
//         ? "TASK"
//         : message.message_type === "SYSTEM"
//         ? "SYSTEM"
//         : "TEXT",

//     isRead: true,

//     attachments:
//       message.attachments?.map(
//         (attachment) => ({
//           id: attachment.id,
//           fileUrl: attachment.file_url,
//           fileName: attachment.file_name,
//           fileType: attachment.file_type,
//           fileSize: attachment.file_size,
//           resourceType: attachment.resource_type,
//         })
//       ),
//   };
// };

// /* ========================= Task Mapper ========================= */

// const mapTaskToViewModel = (
//   task: Task
// ): EmployeeTaskViewModel => {
//   const messages =
//     task.messages?.map(
//       mapMessageToViewModel
//     ) || [];
//     const myAssignment = getMyAssignment(task);
//   const latestMessage =
//     messages.length > 0
//       ? messages[messages.length - 1]
//       : undefined;

//   return {
//     id: task.id,

//     uuid: task.uuid,

//     taskCode: task.task_code,

//     title: task.title,

//     description: task.description || "",

//     clientId: task.client_id,

//     clientName:
//       task.client?.name ||
//       "Unknown Client",

//     // Individual employee assignment
// status: myAssignment?.status ?? task.status,

// // Parent task aggregate
// parentStatus: task.status,

//     priority: task.priority,

//     startDate: task.start_date || "",

//     dueDate: task.due_date || "",

//     estimatedHours: Number(
//       task.estimated_hours || 0
//     ),

// // Individual employee progress
// progress: Number(
//   myAssignment?.progress ?? 0
// ),

// // Parent task aggregate progress
// parentProgress: Number(
//   task.progress || 0
// ),

//     createdAt: task.createdAt,

//     updatedAt: task.updatedAt,

//     preview:
//       latestMessage?.message ||
//       task.description ||
//       "No messages yet.",

//     time:
//       latestMessage?.time ||
//       new Date(
//         task.updatedAt
//       ).toLocaleDateString(),

//     messages,
//   };
// };

// /* =========================================================
//    Page
// ========================================================= */

// export default function EmployeeTasksPage() {
//   /* =======================================================
//      Task Hook
//   ======================================================== */
// const {
//   getTasks,
//   getTask,
//   createMessage,
//   uploadAttachment,
//   submitOverdueReason,
//   updateTaskStatus,
//   updateTaskProgress,
//   isLoading,
// } = useTask();
//   /* =======================================================
//      State
//   ======================================================== */

//   const [tasks, setTasks] = useState<Task[]>([]);

//   const [selectedTaskId, setSelectedTaskId] =
//     useState<number | null>(null);

//   const [selectedTask, setSelectedTask] =
//     useState<Task | null>(null);

//   const [search, setSearch] =
//     useState("");

//   const [filters, setFilters] =
//     useState<EmployeeTaskFiltersValue>(
//       DEFAULT_TASK_FILTERS
//     );

//   const [currentPage, setCurrentPage] =
//     useState(1);

//   const [pageSize] = useState(10);

//   const [totalPages, setTotalPages] =
//     useState(1);

//   const [totalCount, setTotalCount] =
//     useState(0);

//   const [pageLoading, setPageLoading] =
//     useState(true);

//       /* ========================= Full Screen ========================= */

//  const [isSidebarFullScreen, setIsSidebarFullScreen] =
//   useState(false);
// const workspaceRef = useRef<HTMLDivElement>(null);
// const filtersRef = useRef<HTMLDivElement>(null);
// const [workspaceBounds, setWorkspaceBounds] =
//   useState<{
//     top: number;
//     left: number;
//     width: number;
//   } | null>(null);
//   const [actionLoading, setActionLoading] =
//     useState(false);

//   /* =======================================================
//      Load Tasks
//   ======================================================== */

//   const loadTasks = useCallback(
//     async (
//       showLoader = true
//     ) => {
//       if (showLoader) {
//         setPageLoading(true);
//       }

//       try {
//         /*
//          * Important:
//          * Backend should return only tasks assigned
//          * to the authenticated employee.
//          */
//         const data = await getTasks({
//           page: currentPage,
//           limit: pageSize,

//           search:
//             search.trim() ||
//             undefined,

//           status:
//             filters.status !== "ALL"
//               ? filters.status
//               : undefined,

//           priority:
//             filters.priority !== "ALL"
//               ? filters.priority
//               : undefined,

//           client_id:
//             filters.clientId !== "ALL"
//               ? filters.clientId
//               : undefined,
//         });

//         if (!data) {
//           setTasks([]);
//           setSelectedTaskId(null);
//           setSelectedTask(null);
//           setTotalPages(1);
//           setTotalCount(0);
//           return;
//         }

//         const rows = data.rows || [];

//         setTasks(rows);

//         setTotalPages(
//           data.totalPages || 1
//         );

//         setTotalCount(
//           data.count || 0
//         );

//         setSelectedTaskId(
//           (currentSelectedId) => {
//             const exists = rows.some(
//               (task) =>
//                 task.id === currentSelectedId
//             );

//             if (exists) {
//               return currentSelectedId;
//             }

//             return rows[0]?.id ?? null;
//           }
//         );
//       } finally {
//         if (showLoader) {
//           setPageLoading(false);
//         }
//       }
//     },
//     [
//       getTasks,
//       currentPage,
//       pageSize,
//       search,
//       filters,
//     ]
//   );

//   /* =======================================================
//      Initial / Filter Load
//   ======================================================== */

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       loadTasks();
//     }, 300);

//     return () => {
//       clearTimeout(timer);
//     };
//   }, [loadTasks]);

//   /* =======================================================
//      Load Selected Task
//   ======================================================== */

//   const loadSelectedTask = useCallback(
//     async (
//       taskId: number | null
//     ) => {
//       if (!taskId) {
//         setSelectedTask(null);
//         return;
//       }

//       const taskFromList = tasks.find(
//         (task) => task.id === taskId
//       );

//       if (!taskFromList) {
//         setSelectedTask(null);
//         return;
//       }

//       const detail = await getTask(
//         taskFromList.uuid
//       );

//       setSelectedTask(
//         detail || taskFromList
//       );
//     },
//     [tasks, getTask]
//   );

//   /* =======================================================
//      Selected Task Effect
//   ======================================================== */

//   useEffect(() => {
//     loadSelectedTask(selectedTaskId);
//   }, [
//     selectedTaskId,
//     loadSelectedTask,
//   ]);

//   /* ========================= Selected Employee Assignment ========================= */

// const selectedAssignment = useMemo(() => {
//   if (!selectedTask) {
//     return null;
//   }

//   return getMyAssignment(selectedTask);
// }, [selectedTask]);

//   /* =======================================================
//      View Models
//   ======================================================== */

//   const taskViewModels = useMemo(() => {
//     return tasks.map(
//       mapTaskToViewModel
//     );
//   }, [tasks]);

//   const selectedTaskViewModel =
//     useMemo(() => {
//       if (!selectedTask) {
//         return null;
//       }

//       return mapTaskToViewModel(
//         selectedTask
//       );
//     }, [selectedTask]);

//   /* =======================================================
//      Sidebar Data
//   ======================================================== */

//   const sidebarTasks: EmployeeTaskSidebarItemData[] =
//     useMemo(() => {
//       return taskViewModels.map((task) => ({
//         id: task.id,

//         title: task.title,

//         employeeNames: [],

//         employeeDesignations: [],

//         employeeInitials: [],

//         employeeProfileImages: [],

//         employeeStatuses: [],

//         preview: task.preview,

//         time: task.time,

//         status:
//           task.status as EmployeeTaskSidebarItemStatus,

//         unread: task.unread,
//       }));
//       }, [taskViewModels]);

//       /* =======================================================
//     Workspace Full Screen
//   ======================================================= */

// const handleWorkspaceFullScreen = useCallback(() => {
//   if (isSidebarFullScreen) {
//     setIsSidebarFullScreen(false);
//     setWorkspaceBounds(null);
//     return;
//   }

//   const workspaceElement = workspaceRef.current;
//   const filtersElement = filtersRef.current;

//   if (!workspaceElement) return;

//   const workspaceRect =
//     workspaceElement.getBoundingClientRect();

//   const filtersRect =
//     filtersElement?.getBoundingClientRect();

//   const top = filtersRect
//     ? Math.max(
//         workspaceRect.top,
//         filtersRect.bottom + 20
//       )
//     : workspaceRect.top;

//   setWorkspaceBounds({
//     top,
//     left: workspaceRect.left,
//     width: workspaceRect.width,
//   });

//   setIsSidebarFullScreen(true);
// }, [isSidebarFullScreen]);

//   /* =======================================================
//     Select Task
//   ======================================================= */

//   const handleSelectTask = useCallback(
//     (taskId: number) => {
//       setSelectedTaskId(taskId);
//       setIsSidebarFullScreen(false);
//       setWorkspaceBounds(null);
//     },
//     []
//   );

//   /* ========================= Calendar Task Selection ========================= */

// const handleCalendarTaskSelect = useCallback(
//   (task: Task) => {
//     handleSelectTask(task.id);
//   },
//   [handleSelectTask]
// );

//     /* =======================================================
//       Send Message / Attachment
//     ======================================================== */

//     const handleSendMessage = useCallback(
//       async (
//         messageText: string,
//         file?: File | null
//       ) => {
//         if (!selectedTask) {
//           return;
//         }

//         const trimmedMessage = messageText.trim();

//         if (!trimmedMessage && !file) {
//           return;
//         }

//         try {
//           setActionLoading(true);

//           /*
//           * First create the message.
//           * Attachment must be linked with message UUID.
//           */
//           const createdMessage =
//             await createMessage(
//               selectedTask.uuid,
//               {
//                 message:
//                   trimmedMessage ||
//                   "Attachment",
//                 message_type: "TEXT",
//               }
//             );

//           if (!createdMessage?.uuid) {
//             console.error(
//               "Task message UUID is missing:",
//               createdMessage
//             );

//             return;
//           }

//           /*
//           * Upload attachment against the created
//           * message UUID, not numeric message ID.
//           */
//           if (file) {
//             await uploadAttachment(
//               selectedTask.uuid,
//               file,
//               createdMessage.uuid
//             );
//           }

//           /*
//           * Refresh selected task after message
//           * and attachment upload.
//           */
//           const refreshedTask =
//             await getTask(
//               selectedTask.uuid
//             );

//           if (refreshedTask) {
//             setSelectedTask(refreshedTask);

//             setTasks((currentTasks) =>
//               currentTasks.map((task) =>
//                 task.id === refreshedTask.id
//                   ? refreshedTask
//                   : task
//               )
//             );
//           }
//         } catch (error) {
//           console.error(
//             "Failed to send task message:",
//             error
//           );
//         } finally {
//           setActionLoading(false);
//         }
//       },
//       [
//         selectedTask,
//         createMessage,
//         uploadAttachment,
//         getTask,
//       ]
//     );

//     /* =======================================================
//    Submit Overdue Reason
// ======================================================= */

// const handleSubmitOverdueReason = useCallback(
//   async (
//     taskUuid: string,
//     reason: string
//   ): Promise<boolean> => {
//     try {
//       const updatedTask =
//         await submitOverdueReason(
//           taskUuid,
//           { reason }
//         );

//       if (!updatedTask) {
//         return false;
//       }

//       // Fetch latest task details from backend
//       const refreshedTask =
//         await getTask(taskUuid);

//       const latestTask =
//         refreshedTask || updatedTask;

//       // Update selected task details
//       setSelectedTask(latestTask);

//       // Update sidebar task list
//       setTasks((currentTasks) =>
//         currentTasks.map((task) =>
//           task.uuid === taskUuid
//             ? latestTask
//             : task
//         )
//       );

//       return true;
//     } catch (error) {
//       console.error(
//         "Failed to submit overdue reason:",
//         error
//       );

//       return false;
//     }
//   },
//   [
//     submitOverdueReason,
//     getTask,
//   ]
// );


// /* =======================================================
//    Update Individual Assignment Status
// ======================================================= */

// const handleUpdateAssignmentStatus = useCallback(
//   async (status: TaskStatus) => {
//     if (!selectedTask || !selectedAssignment) {
//       return;
//     }

//     try {
//       setActionLoading(true);

//       await updateTaskStatus(
//         selectedTask.uuid,
//         { status }
//       );

//       const refreshedTask = await getTask(
//         selectedTask.uuid
//       );

//       if (refreshedTask) {
//         setSelectedTask(refreshedTask);

//         setTasks((currentTasks) =>
//           currentTasks.map((task) =>
//             task.uuid === refreshedTask.uuid
//               ? refreshedTask
//               : task
//           )
//         );
//       }
//     } catch (error) {
//       console.error(
//         "Failed to update assignment status:",
//         error
//       );
//     } finally {
//       setActionLoading(false);
//     }
//   },
//   [
//     selectedTask,
//     selectedAssignment,
//     updateTaskStatus,
//     getTask,
//   ]
// );

// /* =======================================================
//    Update Individual Assignment Progress
// ======================================================= */

// const handleUpdateAssignmentProgress = useCallback(
//   async (progress: number) => {
//     if (!selectedTask || !selectedAssignment) {
//       return;
//     }

//     try {
//       setActionLoading(true);

//       await updateTaskProgress(
//         selectedTask.uuid,
//         { progress }
//       );

//       const refreshedTask = await getTask(
//         selectedTask.uuid
//       );

//       if (refreshedTask) {
//         setSelectedTask(refreshedTask);

//         setTasks((currentTasks) =>
//           currentTasks.map((task) =>
//             task.uuid === refreshedTask.uuid
//               ? refreshedTask
//               : task
//           )
//         );
//       }
//     } catch (error) {
//       console.error(
//         "Failed to update assignment progress:",
//         error
//       );
//     } finally {
//       setActionLoading(false);
//     }
//   },
//   [
//     selectedTask,
//     selectedAssignment,
//     updateTaskProgress,
//     getTask,
//   ]
// );


//     /* =======================================================
//       Refresh
//     ======================================================== */

//     const handleRefresh = useCallback(
//       async () => {
//         await loadTasks();
//       },
//       [loadTasks]
//     );

//     /* =======================================================
//       Chat Header Data
//     ======================================================== */

//     const chatHeaderData:
//       | EmployeeTaskChatHeaderData
//       | undefined =
//       selectedTaskViewModel
//         ? {
//             id: selectedTaskViewModel.id,

//             uuid: selectedTaskViewModel.uuid,

//             taskCode:
//               selectedTaskViewModel.taskCode,

//             title:
//               selectedTaskViewModel.title,

//             employeeNames: [],

//             employeeDesignations: [],

//             employeeProfileImages: [],

//             employeeStatuses: [],

//             status:
//               selectedTaskViewModel.status,

//             priority:
//               selectedTaskViewModel.priority,

//             dueDate:
//               selectedTaskViewModel.dueDate,
//           }
//         : undefined;

//     /* =======================================================
//       Chat Data
//     ======================================================== */

//     const chatData = selectedTaskViewModel
//       ? {
//           task: chatHeaderData,

//           messages:
//             selectedTaskViewModel.messages,
//         }
//       : null;

//       /* ========================= Task Status Badge ========================= */

//   function TaskStatusBadge({
//     status,
//   }: {
//     status: TaskStatus;
//   }) {
//     const statusConfig: Record<
//       TaskStatus,
//       {
//         label: string;
//         className: string;
//         dotClassName: string;
//       }
//     > = {
//       TODO: {
//         label: "To Do",
//         className: "bg-slate-100 text-slate-600",
//         dotClassName: "bg-slate-500",
//       },

//       IN_PROGRESS: {
//         label: "In Progress",
//         className: "bg-blue-50 text-blue-600",
//         dotClassName: "bg-blue-500",
//       },

//       IN_REVIEW: {
//         label: "In Review",
//         className: "bg-amber-50 text-amber-600",
//         dotClassName: "bg-amber-500",
//       },

//       COMPLETED: {
//         label: "Completed",
//         className: "bg-emerald-50 text-emerald-600",
//         dotClassName: "bg-emerald-500",
//       },
//       OVERDUE: {
//         label: "Overdue",
//         className: "bg-red-50 text-red-600",
//         dotClassName: "bg-red-500",
//       },
//     };

//     const config = statusConfig[status];

//     return (
//       <span
//         className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[10px] font-semibold ${config.className}`}
//       >
//         <span
//           className={`h-1.5 w-1.5 rounded-full ${config.dotClassName}`}
//         />

//         {config.label}
//       </span>
//     );
//   }
//     /* =======================================================
//       Render
//     ======================================================== */

//     return (
//       <ProtectedRoute>
//         <div className="min-h-screen bg-slate-50">
//           <EmployeeNavbar />

//           <main className="px-4 py-6 sm:px-6 lg:px-8">
//             <div className="mx-auto max-w-[1800px]">
//               {/* ========================= Page Header ========================= */}

//               <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//                 <div>
//                   <h1 className="text-xl font-semibold text-slate-900">
//                     My Tasks
//                   </h1>

//                   <p className="mt-1 text-sm text-slate-500">
//                     View your assigned tasks, update progress and communicate with the team.
//                   </p>
//                 </div>

//                 {/* ========================= Refresh ========================= */}

//                 <button
//                   type="button"
//                   onClick={handleRefresh}
//                   disabled={
//                     pageLoading ||
//                     isLoading ||
//                     actionLoading
//                   }
//                   className="
//                     inline-flex
//                     items-center
//                     justify-center
//                     gap-2
//                     rounded-xl
//                     border
//                     border-slate-200
//                     bg-white
//                     px-3.5
//                     py-2.5
//                     text-sm
//                     font-medium
//                     text-slate-600
//                     transition-all
//                     duration-200
//                     hover:border-indigo-200
//                     hover:bg-indigo-50
//                     hover:text-[#2E3192]
//                     disabled:cursor-not-allowed
//                     disabled:opacity-50
//                   "
//                 >
//                   <RefreshCw
//                     size={16}
//                     className={
//                       pageLoading ||
//                       isLoading
//                         ? "animate-spin"
//                         : ""
//                     }
//                   />

//                   Refresh
//                 </button>
//               </div>

//               {/* ========================= Search + Filters ========================= */}

//               <div
//   ref={filtersRef}
//   className="relative z-[100] mb-5 space-y-4"
// >
//                 <div className="max-w-xl">
//                   <TaskSearch
//                     value={search}
//                     onChange={(value) => {
//                       setSearch(value);
//                       setCurrentPage(1);
//                     }}
//                     placeholder="Search my tasks or clients..."
//                     loading={
//                       pageLoading ||
//                       isLoading
//                     }
//                   />
//                 </div>

//                 <TaskFilters
//                   value={filters}
//                   onChange={(value) => {
//                     setFilters(value);
//                     setCurrentPage(1);
//                   }}
//                   loading={pageLoading || isLoading}
//                 />
//               </div>

//               {/* ========================= Main Workspace ========================= */}

//               {pageLoading ? (
//                 <TaskSkeleton />
//               ) : tasks.length === 0 ? (
//                 <div
//                   className="
//                     overflow-hidden
//                     rounded-2xl
//                     border
//                     border-slate-200
//                     bg-white
//                     shadow-sm
//                   "
//                 >
//                   <TaskEmptyState
//                     type="no-results"
//                     onResetFilters={() => {
//                       setSearch("");
//                       setFilters({
//                         ...DEFAULT_TASK_FILTERS,
//                       });
//                       setCurrentPage(1);
//                     }}
//                   />
//                 </div>
//               ) : (
//   <div
//     ref={workspaceRef}
//     style={
//       isSidebarFullScreen && workspaceBounds
//         ? {
//             position: "fixed",
//             top: workspaceBounds.top,
//             left: workspaceBounds.left,
//             width: workspaceBounds.width,
//             bottom: 0,
//             zIndex: 50,
//           }
//         : undefined
//     }
//     className={`
//       overflow-hidden
//       border
//       border-slate-200
//       bg-white
//       shadow-sm
//       ${
//         isSidebarFullScreen
//           ? "rounded-none border-0 shadow-none"
//           : "rounded-2xl"
//       }
//     `}
//   >
//             <div
//     className={`
//       grid
//       min-h-0
//       overflow-hidden
//       grid-cols-1
//       ${
//         isSidebarFullScreen
//           ? "h-full grid-cols-1"
//           : "h-[680px] md:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_320px]"
//       }
//     `}
//   >
//                     {/* ========================= Sidebar ========================= */}

//                   <TaskSidebar
//                     tasks={sidebarTasks}
//                     selectedTaskId={selectedTaskId ?? undefined}
//                     onTaskSelect={handleSelectTask}
//                     currentPage={currentPage}
//                     totalPages={totalPages}
//                     onPageChange={setCurrentPage}
//                     activeFilter={filters.status}
//                     onFilterChange={(filter) => {
//                       setFilters((currentFilters) => ({
//                         ...currentFilters,
//                         status: filter,
//                       }));

//                       setCurrentPage(1);
//                     }}
//                     isFullScreen={isSidebarFullScreen}
//                     onToggleFullScreen={handleWorkspaceFullScreen}
//                   />

//                     {/* ========================= Chat ========================= */}

//   {!isSidebarFullScreen && (
//     <div className="flex h-full min-h-0 min-w-0 flex-col">
//       {!selectedTask ? (
//         <TaskEmptyState type="no-selection" />
//       ) : (
//         <TaskChat
//           task={chatData?.task}
//           messages={chatData?.messages || []}
//           onSendMessage={handleSendMessage}
//         />
//       )}
//     </div>
//   )}

//                     {/* ========================= Task Details ========================= */}
//                   {!isSidebarFullScreen && (
//                     <div className="flex h-full min-h-0 min-w-0 flex-col border-t border-slate-200 xl:border-l xl:border-t-0">
//                       {!selectedTask ? (
//                         <TaskEmptyState
//                           type="no-selection"
//                         />
//                       ) : (
//                         <div className="flex h-full min-h-0 flex-col overflow-hidden">
//                           {/* ========================= Details Header ========================= */}

//                           <div className="shrink-0 border-b border-slate-100 px-5 py-4">
//                             <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                               Task Details
//                             </p>

//                             <h2 className="mt-1 text-base font-semibold text-slate-900">
//                               {selectedTask.title}
//                             </h2>

//                             <p className="mt-1 text-xs text-slate-500">
//                               {selectedTask.task_code}
//                             </p>
//                           </div>

//                           {/* ========================= Details Content ========================= */}

//                           <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
//                             <div>
//                               <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                 Client
//                               </p>

//                               <p className="mt-1 text-sm font-medium text-slate-700">
//                                 {selectedTask.client?.name ||
//                                   "Unknown Client"}
//                               </p>
//                             </div>

//                             <div>
//                               <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                 Description
//                               </p>

//                               <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
//                                 {selectedTask.description ||
//                                   "No description available."}
//                               </p>
//                             </div>

// {/* ========================= Assignment Status ========================= */}

// <div>
//   <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//     My Assignment Status
//   </p>

//   <div className="relative mt-2">
//     <select
//       value={selectedAssignment?.status ?? "TODO"}
//       onChange={(e) =>
//         handleUpdateAssignmentStatus(
//           e.target.value as TaskStatus
//         )
//       }
//       disabled={
//         !selectedAssignment ||
//         actionLoading ||
//         selectedAssignment.status === "OVERDUE" ||
//         selectedAssignment.status === "COMPLETED"
//       }
//       className="
//         w-full
//         appearance-none
//         rounded-xl
//         border
//         border-slate-200
//         bg-white
//         px-3
//         py-2.5
//         pr-10
//         text-sm
//         font-semibold
//         text-slate-700
//         outline-none
//         transition-all
//         focus:border-indigo-400
//         focus:ring-2
//         focus:ring-indigo-100
//         disabled:cursor-not-allowed
//         disabled:bg-slate-50
//         disabled:opacity-70
//       "
//     >
//       <option value="TODO">To Do</option>
//       <option value="IN_PROGRESS">In Progress</option>
//       <option value="IN_REVIEW">In Review</option>
//       <option value="COMPLETED">Completed</option>
//     </select>

//     <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
//       {actionLoading ? (
//         <LoaderCircle
//           size={16}
//           className="animate-spin text-indigo-600"
//         />
//       ) : (
//         <ChevronDown
//           size={16}
//           className="text-slate-400"
//         />
//       )}
//     </div>
//   </div>

//   {selectedAssignment?.status === "OVERDUE" && (
//     <p className="mt-2 text-[11px] text-red-500">
//       This assignment is overdue. Please submit the overdue reason.
//     </p>
//   )}

//   {selectedAssignment?.status === "COMPLETED" && (
//     <p className="mt-2 text-[11px] text-emerald-600">
//       This assignment has been completed.
//     </p>
//   )}

//   <div className="mt-4 border-t border-slate-100 pt-4">
//     <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//       Overall Task Status
//     </p>

//     <div className="mt-2">
//       <TaskStatusBadge status={selectedTask.status} />
//     </div>

//     <p className="mt-2 text-[10px] leading-5 text-slate-400">
//       Overall status is calculated from all employee assignments.
//     </p>
//   </div>
// </div>

//                             <div className="grid grid-cols-2 gap-4">
//                               <div>
//                                 <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                   Start Date
//                                 </p>

//                                 <p className="mt-1 text-xs text-slate-600">
//                                   {selectedTask.start_date ||
//                                     "Not set"}
//                                 </p>
//                               </div>

//                               <div>
//                                 <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                   Due Date
//                                 </p>

//                                 <p className="mt-1 text-xs text-slate-600">
//                                   {selectedTask.due_date ||
//                                     "Not set"}
//                                 </p>
//                               </div>
//                             </div>

//                             <div>
//                               <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                 Priority
//                               </p>

//                               <p className="mt-1 text-sm font-medium capitalize text-slate-700">
//                                 {String(
//                                   selectedTask.priority
//                                 ).toLowerCase()}
//                               </p>
//                             </div>

//                         {/* ========================= Overdue Reason ========================= */}

//                        {selectedAssignment?.status === "OVERDUE" && (
//                         <div className="rounded-xl border border-red-100 bg-red-50/50 p-4">
//                           <EmployeeTaskOverdueReason
//                             task={selectedTask}
//                             isSubmitting={isLoading}
//                             onSubmit={handleSubmitOverdueReason}
//                           />
//                         </div>
//                       )}

                         
// {/* ========================= My Assignment Progress ========================= */}

// <div>
//   <div className="flex items-center justify-between">
//     <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//       My Assignment Progress
//     </p>

//     <p className="text-xs font-semibold text-[#2E3192]">
//       {Number(selectedAssignment?.progress || 0)}%
//     </p>
//   </div>

//   <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
//     <div
//       className="h-full rounded-full bg-[#2E3192] transition-all"
//       style={{
//         width: `${Math.min(
//           100,
//           Math.max(
//             0,
//             Number(selectedAssignment?.progress || 0)
//           )
//         )}%`,
//       }}
//     />
//   </div>
// </div>

// {/* ========================= Overall Task Progress ========================= */}

// <div className="mt-5 border-t border-slate-100 pt-4">
//   <div className="flex items-center justify-between">
//     <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//       Overall Task Progress
//     </p>

//     <p className="text-xs font-semibold text-indigo-600">
//       {Number(selectedTask.progress || 0)}%
//     </p>
//   </div>

//   <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
//     <div
//       className="h-full rounded-full bg-indigo-500 transition-all"
//       style={{
//         width: `${Math.min(
//           100,
//           Math.max(
//             0,
//             Number(selectedTask.progress || 0)
//           )
//         )}%`,
//       }}
//     />
//   </div>
// </div>


//                             <div className="grid grid-cols-2 gap-4">
//                               <div>
//                                 <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                   Estimated Hours
//                                 </p>

//                                 <p className="mt-1 text-sm font-medium text-slate-700">
//                                   {Number(
//                                     selectedTask.estimated_hours || 0
//                                   )}
//                                   h
//                                 </p>
//                               </div>

//                               <div>
//                                 <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                   Messages
//                                 </p>

//                                 <p className="mt-1 text-sm font-medium text-slate-700">
//                                   {selectedTask.messages?.length ||
//                                     0}
//                                 </p>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   )}

//                   </div>
//                 </div>
//               )}

//               {/* ========================= Pagination ========================= */}

//               {!pageLoading && tasks.length > 0 && (
//                 <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                   <p className="text-xs text-slate-500">
//                     Showing {tasks.length} of{" "}
//                     {totalCount} tasks
//                   </p>

//                   <TaskPagination
//                     currentPage={currentPage}
//                     totalPages={totalPages}
//                     onPageChange={setCurrentPage}
//                   />
//                 </div>
//               )}
//             </div>
//           </main>

//           <EmployeeTaskCalendar
//   tasks={tasks}
//   onViewTask={handleCalendarTaskSelect}
// />
//         </div>
//       </ProtectedRoute>
//     );
//   }

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  RefreshCw,
  ClipboardList,
  SlidersHorizontal,
  ListTodo,
  MessageCircle,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

/* ========================= Workspace Components ========================= */

import EmployeeTaskWorkspaceNav, {
  type EmployeeTaskRecentMessage,
} from "@/src/components/employee/task/EmployeeTaskWorkspaceNav";
import TaskSidebar from "@/src/components/employee/task/EmployeeTaskSidebar";
import TaskChat from "@/src/components/employee/task/EmployeeTaskChat";

/* ========================= Other Task Components ========================= */

import TaskEmptyState from "@/src/components/employee/task/EmployeeTaskEmptyState";
import EmployeeTaskCalendar from "@/src/components/employee/task/EmployeeTaskCalendar";
import EmployeeTaskDetailsModal from "@/src/components/employee/task/EmployeeTaskDetailsModal";

import {
  DEFAULT_TASK_FILTERS,
} from "@/src/components/employee/task/EmployeeTaskFilters";

import type {
  EmployeeTaskFiltersValue,
} from "@/src/components/employee/task/EmployeeTaskFilters";

import TaskSkeleton from "@/src/components/employee/task/EmployeeTaskSkeleton";
import TaskPagination from "@/src/components/employee/task/EmployeeTaskPagination";

/* ========================= Hooks ========================= */

import useTask from "@/src/hooks/employee/useTask";

/* ========================= Types ========================= */

import type {
  Task,
  TaskStatus,
  TaskMessage,
} from "@/src/types/employee/task.types";

import type {
  EmployeeTaskSidebarItemData,
  EmployeeTaskSidebarItemStatus,
} from "@/src/components/employee/task/EmployeeTaskSidebarItem";

import type {
  EmployeeTaskMessageData,
} from "@/src/components/employee/task/EmployeeTaskMessage";

import type {
  EmployeeTaskChatHeaderData,
} from "@/src/components/employee/task/EmployeeTaskChatHeader";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   ANIMATION VARIANTS
========================================================= */

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -12,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const workspaceVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

/* =========================================================
   TYPES
========================================================= */

interface EmployeeTaskViewModel {
  id: number;
  uuid: string;
  taskCode: string;
  title: string;
  description: string;

  clientId: number;
  clientName: string;

  // Individual employee assignment
  status: TaskStatus;

  // Parent task aggregate
  parentStatus: TaskStatus;
  parentProgress: number;

  priority: Task["priority"];

  startDate: string;
  dueDate: string;

  estimatedHours: number;
  progress: number;
  latestSenderName: string;
  createdAt: string;
  updatedAt: string;

  preview: string;
  time: string;
  unread?: number;

  messages: EmployeeTaskMessageData[];
}

/* =========================================================
   HELPERS
========================================================= */

const getInitials = (
  value?: string | null
): string => {
  if (!value) {
    return "NA";
  }

  const parts = value
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 1) {
    return parts[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return `${parts[0][0]}${
    parts[parts.length - 1][0]
  }`.toUpperCase();
};

/* ========================= Employee Assignment ========================= */

const getMyAssignment = (task: Task) => {
  return task.assignments?.[0] ?? null;
};

/* ========================= Message Mapper ========================= */

const mapMessageToViewModel = (
  message: TaskMessage
): EmployeeTaskMessageData => {
  const senderName =
    message.sender?.name?.trim() ||
    [
      message.sender?.first_name,
      message.sender?.last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    (message.sender_type === "ADMIN" ? "Admin" : "Employee");

  return {
    id: message.id,

    senderId: message.sender_id,

    senderName,

    senderType:
      message.sender_type === "ADMIN"
        ? "ADMIN"
        : "EMPLOYEE",

    senderInitials:
      message.sender_type === "ADMIN"
        ? "AD"
        : getInitials(senderName),

    message: message.message,

    time: new Date(
      message.createdAt
    ).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    }),

    type:
      message.message_type === "TASK"
        ? "TASK"
        : message.message_type === "SYSTEM"
        ? "SYSTEM"
        : "TEXT",

    isRead: true,

    attachments:
      message.attachments?.map((attachment) => ({
        id: attachment.id,
        fileUrl: attachment.file_url,
        fileName: attachment.file_name,
        fileType: attachment.file_type,
        fileSize: attachment.file_size,
        resourceType: attachment.resource_type,
      })),
  };
};

/* ========================= Task Mapper ========================= */

const mapTaskToViewModel = (
  task: Task
): EmployeeTaskViewModel => {
  const messages =
    task.messages?.map(
      mapMessageToViewModel
    ) || [];

  const myAssignment = getMyAssignment(task);

  const latestMessage =
    messages.length > 0
      ? messages[messages.length - 1]
      : undefined;

  return {
    id: task.id,

    uuid: task.uuid,

    taskCode: task.task_code,

    title: task.title,

    description: task.description || "",

    clientId: task.client_id,

    clientName:
      task.client?.name ||
      "Unknown Client",

    // Individual employee assignment
    status: myAssignment?.status ?? task.status,

    // Parent task aggregate
    parentStatus: task.status,

    priority: task.priority,

    startDate: task.start_date || "",

    dueDate: task.due_date || "",

    estimatedHours: Number(
      task.estimated_hours || 0
    ),

    // Individual employee progress
    progress: Number(
      myAssignment?.progress ?? 0
    ),

    // Parent task aggregate progress
    parentProgress: Number(
      task.progress || 0
    ),

    latestSenderName:
      latestMessage?.senderName || "",

    createdAt: task.createdAt,

    updatedAt: task.updatedAt,

    preview:
      latestMessage?.message ||
      task.description ||
      "No messages yet.",

    time:
      latestMessage?.time ||
      new Date(
        task.updatedAt
      ).toLocaleDateString(),

    messages,
  };
};

/* =========================================================
   PAGE
========================================================= */

export default function EmployeeTasksPage() {
  /* =======================================================
     TASK HOOK
  ======================================================== */

  const {
    getTasks,
    getTask,
    createMessage,
    uploadAttachment,
    submitOverdueReason,
    updateTaskStatus,
    updateTaskProgress,
    isLoading,
  } = useTask();

  /* =======================================================
     STATE
  ======================================================== */

  const [tasks, setTasks] = useState<Task[]>([]);
  const [calendarTasks, setCalendarTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] =
    useState<number | null>(null);

  const [selectedTask, setSelectedTask] =
    useState<Task | null>(null);

  const [search, setSearch] = useState("");

  const [filters, setFilters] =
    useState<EmployeeTaskFiltersValue>(
      DEFAULT_TASK_FILTERS
    );

  const [currentPage, setCurrentPage] =
    useState(1);

  const [pageSize] = useState(10);

  const [totalPages, setTotalPages] =
    useState(1);

  const [totalCount, setTotalCount] =
    useState(0);

  const [pageLoading, setPageLoading] =
    useState(true);

  const [actionLoading, setActionLoading] =
    useState(false);

  /* ========================= Task Details Modal ========================= */

  const [
    isTaskDetailsModalOpen,
    setIsTaskDetailsModalOpen,
  ] = useState(false);

/* ========================= Full Screen ========================= */

const [isSidebarFullScreen, setIsSidebarFullScreen] =
  useState(false);

  /* ========================= Responsive Workspace Tab ========================= */

type WorkspaceTab = "FILTERS" | "TASKS" | "CHAT";

const [activeWorkspaceTab, setActiveWorkspaceTab] =
  useState<WorkspaceTab>("TASKS");
  /* =======================================================
     LOAD TASKS
  ======================================================== */

  const loadTasks = useCallback(
    async (showLoader = true) => {
      if (showLoader) {
        setPageLoading(true);
      }

      try {
        /*
         * Backend should return only tasks assigned
         * to the authenticated employee.
         */

        const data = await getTasks({
          page: currentPage,
          limit: pageSize,

          search:
            search.trim() ||
            undefined,

          status:
            filters.status !== "ALL"
              ? filters.status
              : undefined,

          priority:
            filters.priority !== "ALL"
              ? filters.priority
              : undefined,

          client_id:
            filters.clientId !== "ALL"
              ? filters.clientId
              : undefined,
        });

        if (!data) {
          setTasks([]);
          setSelectedTaskId(null);
          setSelectedTask(null);
          setTotalPages(1);
          setTotalCount(0);
          return;
        }

        const rows = data.rows || [];

        setTasks(rows);

        setTotalPages(
          data.totalPages || 1
        );

        setTotalCount(
          data.count || 0
        );

        setSelectedTaskId(
          (currentSelectedId) => {
            const exists = rows.some(
              (task) =>
                task.id === currentSelectedId
            );

            if (exists) {
              return currentSelectedId;
            }

            return rows[0]?.id ?? null;
          }
        );
      } finally {
        if (showLoader) {
          setPageLoading(false);
        }
      }
    },
    [
      getTasks,
      currentPage,
      pageSize,
      search,
      filters,
    ]
  );

  /* =======================================================
   LOAD ALL FILTERED TASKS FOR CALENDAR
======================================================= */

const loadCalendarTasks = useCallback(async () => {
  try {
    const limit = 100;
    let page = 1;
    let totalPages = 1;

    const allRows: Task[] = [];

    do {
      const data = await getTasks({
        page,
        limit,

        search: search.trim() || undefined,

        status:
          filters.status !== "ALL"
            ? filters.status
            : undefined,

        priority:
          filters.priority !== "ALL"
            ? filters.priority
            : undefined,

        client_id:
          filters.clientId !== "ALL"
            ? filters.clientId
            : undefined,
      });

      if (!data) {
        break;
      }

      allRows.push(...(data.rows || []));

      totalPages = data.totalPages || 1;
      page += 1;
    } while (page <= totalPages);

    setCalendarTasks(allRows);
  } catch (error) {
    console.error(
      "Failed to load calendar tasks:",
      error
    );

    setCalendarTasks([]);
  }
}, [getTasks, search, filters]);

  /* =======================================================
     INITIAL / FILTER LOAD
  ======================================================== */

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks();
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [loadTasks]);

  /* =======================================================
   CALENDAR TASK LOAD
======================================================= */

useEffect(() => {
  const timer = setTimeout(() => {
    void loadCalendarTasks();
  }, 300);

  return () => {
    clearTimeout(timer);
  };
}, [loadCalendarTasks]);

  /* =======================================================
     LOAD SELECTED TASK
  ======================================================== */

  const loadSelectedTask = useCallback(
    async (taskId: number | null) => {
      if (!taskId) {
        setSelectedTask(null);
        return;
      }

      const taskFromList = tasks.find(
        (task) => task.id === taskId
      );

      if (!taskFromList) {
        setSelectedTask(null);
        return;
      }

      const detail = await getTask(
        taskFromList.uuid
      );

      setSelectedTask(
        detail || taskFromList
      );
    },
    [tasks, getTask]
  );

  /* =======================================================
     SELECTED TASK EFFECT
  ======================================================== */

  useEffect(() => {
    loadSelectedTask(selectedTaskId);
  }, [
    selectedTaskId,
    loadSelectedTask,
  ]);

  /* ========================= Selected Employee Assignment ========================= */

  const selectedAssignment = useMemo(() => {
    if (!selectedTask) {
      return null;
    }

    return getMyAssignment(selectedTask);
  }, [selectedTask]);

  /* =======================================================
     VIEW MODELS
  ======================================================== */

  const taskViewModels = useMemo(() => {
    return tasks.map(
      mapTaskToViewModel
    );
  }, [tasks]);

  const selectedTaskViewModel =
    useMemo(() => {
      if (!selectedTask) {
        return null;
      }

      return mapTaskToViewModel(
        selectedTask
      );
    }, [selectedTask]);

  /* =======================================================
     RECENT TASK MESSAGES
  ======================================================== */

  const recentMessages = useMemo<EmployeeTaskRecentMessage[]>(() => {
    return taskViewModels
      .filter((task) => task.messages.length > 0)
      .map((task) => {
        const latestMessage =
          task.messages[task.messages.length - 1];

        return {
          taskId: task.id,
          taskTitle: task.title,
          senderName: latestMessage.senderName,
          message: latestMessage.message,
          time: latestMessage.time,
          updatedAt: task.updatedAt,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
      )
      .map(({ updatedAt, ...message }) => message);
  }, [taskViewModels]);

  /* =======================================================
     SIDEBAR DATA
  ======================================================== */

  const sidebarTasks: EmployeeTaskSidebarItemData[] =
    useMemo(() => {
      return taskViewModels.map((task) => ({
        id: task.id,

        title: task.title,

        employeeNames: [],

        employeeDesignations: [],

        employeeInitials: [],

        employeeProfileImages: [],

        employeeStatuses: [],

        preview: task.preview,

        time: task.time,

        status:
          task.status as EmployeeTaskSidebarItemStatus,

        unread: task.unread,
      }));
    }, [taskViewModels]);

  /* =======================================================
     WORKSPACE FULL SCREEN
  ======================================================== */

const handleWorkspaceFullScreen = useCallback(() => {
  setIsSidebarFullScreen((previous) => !previous);
}, []);

  /* =======================================================
     SELECT TASK
  ======================================================== */

const handleSelectTask = useCallback(
  (taskId: number) => {
    setSelectedTaskId(taskId);
    setIsSidebarFullScreen(false);

    // Mobile par task select karne ke baad chat open hogi
    setActiveWorkspaceTab("CHAT");
  },
  []
);

  /* ========================= Calendar Task Selection ========================= */

  const handleCalendarTaskSelect = useCallback(
    (task: Task) => {
      handleSelectTask(task.id);
    },
    [handleSelectTask]
  );

  /* =======================================================
     SEND MESSAGE / ATTACHMENT
  ======================================================== */

  const handleSendMessage = useCallback(
    async (
      messageText: string,
      file?: File | null
    ) => {
      if (!selectedTask) {
        return;
      }

      const trimmedMessage = messageText.trim();

      if (!trimmedMessage && !file) {
        return;
      }

      try {
        setActionLoading(true);

        /*
         * First create the message.
         * Attachment must be linked with message UUID.
         */

        const createdMessage =
          await createMessage(
            selectedTask.uuid,
            {
              message:
                trimmedMessage ||
                "Attachment",
              message_type: "TEXT",
            }
          );

        if (!createdMessage?.uuid) {
          console.error(
            "Task message UUID is missing:",
            createdMessage
          );

          return;
        }

        /*
         * Upload attachment against the created
         * message UUID, not numeric message ID.
         */

        if (file) {
          await uploadAttachment(
            selectedTask.uuid,
            file,
            createdMessage.uuid
          );
        }

        /*
         * Refresh selected task after message
         * and attachment upload.
         */

        const refreshedTask =
          await getTask(
            selectedTask.uuid
          );

        if (refreshedTask) {
          setSelectedTask(refreshedTask);

          setTasks((currentTasks) =>
            currentTasks.map((task) =>
              task.id === refreshedTask.id
                ? refreshedTask
                : task
            )
          );
        }
      } catch (error) {
        console.error(
          "Failed to send task message:",
          error
        );
      } finally {
        setActionLoading(false);
      }
    },
    [
      selectedTask,
      createMessage,
      uploadAttachment,
      getTask,
    ]
  );

  /* =======================================================
     SUBMIT OVERDUE REASON
     Preserved for the Details UI.
  ======================================================== */

  const handleSubmitOverdueReason = useCallback(
    async (
      taskUuid: string,
      reason: string
    ): Promise<boolean> => {
      try {
        const updatedTask =
          await submitOverdueReason(
            taskUuid,
            { reason }
          );

        if (!updatedTask) {
          return false;
        }

        // Fetch latest task details from backend
        const refreshedTask =
          await getTask(taskUuid);

        const latestTask =
          refreshedTask || updatedTask;

        // Update selected task details
        setSelectedTask(latestTask);

        // Update sidebar task list
        setTasks((currentTasks) =>
          currentTasks.map((task) =>
            task.uuid === taskUuid
              ? latestTask
              : task
          )
        );

        return true;
      } catch (error) {
        console.error(
          "Failed to submit overdue reason:",
          error
        );

        return false;
      }
    },
    [
      submitOverdueReason,
      getTask,
    ]
  );

  /* =======================================================
     UPDATE INDIVIDUAL ASSIGNMENT STATUS
     Preserved for the Details UI.
  ======================================================== */

  const handleUpdateAssignmentStatus = useCallback(
    async (status: TaskStatus) => {
      if (!selectedTask || !selectedAssignment) {
        return;
      }

      try {
        setActionLoading(true);

        await updateTaskStatus(
          selectedTask.uuid,
          { status }
        );

        const refreshedTask = await getTask(
          selectedTask.uuid
        );

        if (refreshedTask) {
          setSelectedTask(refreshedTask);

          setTasks((currentTasks) =>
            currentTasks.map((task) =>
              task.uuid === refreshedTask.uuid
                ? refreshedTask
                : task
            )
          );
        }
      } catch (error) {
        console.error(
          "Failed to update assignment status:",
          error
        );
      } finally {
        setActionLoading(false);
      }
    },
    [
      selectedTask,
      selectedAssignment,
      updateTaskStatus,
      getTask,
    ]
  );

  /* =======================================================
     UPDATE INDIVIDUAL ASSIGNMENT PROGRESS
     Preserved for the Details UI.
  ======================================================== */

  const handleUpdateAssignmentProgress = useCallback(
    async (progress: number) => {
      if (!selectedTask || !selectedAssignment) {
        return;
      }

      try {
        setActionLoading(true);

        await updateTaskProgress(
          selectedTask.uuid,
          { progress }
        );

        const refreshedTask = await getTask(
          selectedTask.uuid
        );

        if (refreshedTask) {
          setSelectedTask(refreshedTask);

          setTasks((currentTasks) =>
            currentTasks.map((task) =>
              task.uuid === refreshedTask.uuid
                ? refreshedTask
                : task
            )
          );
        }
      } catch (error) {
        console.error(
          "Failed to update assignment progress:",
          error
        );
      } finally {
        setActionLoading(false);
      }
    },
    [
      selectedTask,
      selectedAssignment,
      updateTaskProgress,
      getTask,
    ]
  );

  /*
   * Keep the existing handlers available in this page
   * without rendering the Details controls for now.
   */

  void handleSubmitOverdueReason;
  void handleUpdateAssignmentStatus;
  void handleUpdateAssignmentProgress;

  /* =======================================================
     REFRESH
  ======================================================== */

const handleRefresh = useCallback(
  async () => {
    await Promise.all([
      loadTasks(),
      loadCalendarTasks(),
    ]);
  },
  [loadTasks, loadCalendarTasks]
);

  /* =======================================================
     CHAT HEADER DATA
  ======================================================== */

  const chatHeaderData:
    | EmployeeTaskChatHeaderData
    | undefined =
    selectedTaskViewModel
      ? {
          id: selectedTaskViewModel.id,

          uuid: selectedTaskViewModel.uuid,

          taskCode:
            selectedTaskViewModel.taskCode,

          title:
            selectedTaskViewModel.title,

          employeeNames: [],

          employeeDesignations: [],

          employeeProfileImages: [],

          employeeStatuses: [],

          status:
            selectedTaskViewModel.status,

          priority:
            selectedTaskViewModel.priority,

          dueDate:
            selectedTaskViewModel.dueDate,
        }
      : undefined;

  /* =======================================================
     CHAT DATA
  ======================================================== */

  const chatData = selectedTaskViewModel
    ? {
        task: chatHeaderData,

        messages:
          selectedTaskViewModel.messages,
      }
    : null;

  /* =======================================================
     RENDER
  ======================================================== */

  return (
    <ProtectedRoute>
      <div
        className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}
      >
        {/* =================================================
            NAVBAR
        ================================================= */}

        <EmployeeNavbar />

        {/* =================================================
            MAIN PAGE
        ================================================= */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full border-b border-slate-200/70 bg-white px-4 py-5 sm:px-5 lg:px-6 lg:py-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <ClipboardList
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    My Tasks
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Manage your assigned tasks and communicate with your team.
                  </p>
                </div>
              </div>

              {/* REFRESH */}

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    void handleRefresh();
                  }}
                  disabled={
                    pageLoading ||
                    isLoading ||
                    actionLoading
                  }
                  className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >
                  <RefreshCw
                    size={15}
                    strokeWidth={2}
                    className={
                      pageLoading || isLoading
                        ? "animate-spin"
                        : ""
                    }
                  />

                  <span>
                    {pageLoading || isLoading
                      ? "Refreshing..."
                      : "Refresh"}
                  </span>
                </button>
              </div>
            </div>
          </motion.header>

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-3 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7">

            <div className="mx-auto w-full max-w-[1900px]">

              {/* =============================================
                  WORKSPACE
              ============================================= */}

              {pageLoading ? (
                <TaskSkeleton />
              ) : tasks.length === 0 ? (
                <motion.div
                  variants={workspaceVariants}
                  initial="hidden"
                  animate="visible"
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]"
                  >
                  <TaskEmptyState
                    type="no-results"
                    onResetFilters={() => {
                      setSearch("");

                      setFilters({
                        ...DEFAULT_TASK_FILTERS,
                      });

                      setCurrentPage(1);
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div
                    variants={workspaceVariants}
                    initial="hidden"
                    animate="visible"
                    className={`
                    overflow-hidden
                    border
                    border-slate-200/80
                    bg-white
                    shadow-[0_8px_35px_rgba(15,23,42,0.06)]
                    ${
                      isSidebarFullScreen
                        ? "rounded-none border-0 shadow-none"
                        : "rounded-2xl"
                    }
                  `}
                >
                 <div
                    className={`
                      grid
                      min-h-0
                      min-w-0
                      overflow-hidden

                      ${
                        isSidebarFullScreen
                          ? `
                            h-[calc(100vh-180px)]
                            min-h-[600px]
                            grid-cols-[260px_minmax(0,1fr)]
                          `
                          : `
                            min-h-[650px]
                            lg:h-[calc(100vh-180px)]
                            lg:min-h-[650px]

                            grid-cols-1

                            lg:grid-cols-[220px_280px_minmax(0,1fr)]
                            xl:grid-cols-[240px_320px_minmax(0,1fr)]
                            2xl:grid-cols-[260px_340px_minmax(0,1fr)]
                          `
                      }
                    `}
                  >

{/* ========================= MOBILE WORKSPACE NAVIGATION ========================= */}

{!isSidebarFullScreen && (
  <div className="col-span-1 grid grid-cols-3 border-b border-slate-200 bg-white lg:hidden">

    <button
      type="button"
      onClick={() => setActiveWorkspaceTab("FILTERS")}
      className={`
        flex
        min-h-12
        items-center
        justify-center
        gap-2
        border-b-2
        text-xs
        font-semibold
        transition-colors

        ${
          activeWorkspaceTab === "FILTERS"
            ? "border-[#2E3192] bg-indigo-50/50 text-[#2E3192]"
            : "border-transparent text-slate-500"
        }
      `}
    >
      <SlidersHorizontal size={15} />
      Filters
    </button>

    <button
      type="button"
      onClick={() => setActiveWorkspaceTab("TASKS")}
      className={`
        flex
        min-h-12
        items-center
        justify-center
        gap-2
        border-b-2
        text-xs
        font-semibold
        transition-colors

        ${
          activeWorkspaceTab === "TASKS"
            ? "border-[#2E3192] bg-indigo-50/50 text-[#2E3192]"
            : "border-transparent text-slate-500"
        }
      `}
    >
      <ListTodo size={15} />
      Tasks
    </button>

    <button
      type="button"
      onClick={() => setActiveWorkspaceTab("CHAT")}
      className={`
        flex
        min-h-12
        items-center
        justify-center
        gap-2
        border-b-2
        text-xs
        font-semibold
        transition-colors

        ${
          activeWorkspaceTab === "CHAT"
            ? "border-[#2E3192] bg-indigo-50/50 text-[#2E3192]"
            : "border-transparent text-slate-500"
        }
      `}
    >
      <MessageCircle size={15} />
      Chat
    </button>

  </div>
)}
                    {/* =======================================
                        FIRST SECTION: WORKSPACE NAV
                    ======================================== */}

                    <div
                        className={`
                          h-full
                          min-h-0
                          min-w-0
                          overflow-hidden
                          bg-white

                          ${
                            isSidebarFullScreen
                              ? "hidden"
                              : activeWorkspaceTab === "FILTERS"
                              ? "block"
                              : "hidden"
                          }

                          lg:block
                        `}
                      >
                      <EmployeeTaskWorkspaceNav
                        filters={filters}
                        onFiltersChange={(value) => {
                          setFilters(value);
                          setCurrentPage(1);
                        }}
                        filtersLoading={
                          pageLoading ||
                          isLoading
                        }
                        recentMessages={recentMessages}
                        onRecentMessageClick={handleSelectTask}
                      />
                    </div>

                    {/* =======================================
                        SECOND SECTION: TASK SIDEBAR
                    ======================================== */}

                    <div
                        className={`
                          h-full
                          min-h-0
                          min-w-0
                          overflow-hidden
                          border-slate-200/80
                          bg-white

                          ${
                            isSidebarFullScreen
                              ? "col-span-2 block"
                              : activeWorkspaceTab === "TASKS"
                              ? "block"
                              : "hidden"
                          }

                          lg:col-span-1
                          lg:block
                          lg:border-l
                        `}
                        >
                      <TaskSidebar
                        tasks={sidebarTasks}
                        selectedTaskId={selectedTaskId ?? undefined}
                        onTaskSelect={handleSelectTask}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        isFullScreen={isSidebarFullScreen}
                        onToggleFullScreen={handleWorkspaceFullScreen}
                        search={search}
                        onSearchChange={(value) => {
                          setSearch(value);
                          setCurrentPage(1);
                        }}
                      />
                    </div>

                    {/* =======================================
                        THIRD SECTION: TASK CHAT
                    ======================================== */}

                   {!isSidebarFullScreen && (
                    <div
                      className={`
                        flex
                        h-full
                        min-h-0
                        min-w-0
                        flex-col
                        overflow-hidden
                        border-slate-200/80
                        bg-[#F8FAFF]

                        ${
                          activeWorkspaceTab === "CHAT"
                            ? "flex"
                            : "hidden"
                        }

                        lg:flex
                        lg:border-l
                      `}
                    >
                        {!selectedTask ? (
                          <TaskEmptyState
                            type="no-selection"
                          />
                        ) : (
                          <TaskChat
                            task={chatData?.task}
                            messages={chatData?.messages || []}
                            onSendMessage={handleSendMessage}
                            onViewDetailsClick={() => {
                              setIsTaskDetailsModalOpen(true);
                            }}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

        {/* =================================================
            TASK DETAILS MODAL
        ================================================= */}

        <EmployeeTaskDetailsModal
          open={isTaskDetailsModalOpen}
          task={selectedTask}
          onClose={() => {
            setIsTaskDetailsModalOpen(false);
          }}
          isSubmittingOverdueReason={actionLoading}
          onSubmitOverdueReason={handleSubmitOverdueReason}
        />

              {/* =============================================
                  TASK CALENDAR
              ============================================= */}

              <div className="mt-6">
                <EmployeeTaskCalendar
                    tasks={calendarTasks}
                    onViewTask={handleCalendarTaskSelect}
                  />
              </div>

            </div>
          </main>
        </div>

      </div>
    </ProtectedRoute>
  );
}