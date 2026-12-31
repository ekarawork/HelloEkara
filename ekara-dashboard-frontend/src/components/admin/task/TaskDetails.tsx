
"use client";

import type { ReactNode } from "react";
import {
  useMemo,
  useState,
} from "react";

import { Poppins } from "next/font/google";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flag,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRound,
  UsersRound,
  X,
  FileText,
  Database,
  ChartNoAxesCombined,
  BriefcaseBusiness,
} from "lucide-react";

import type {
  Task,
  TaskPriority,
  TaskStatus,
  TaskAssignment,
  OverdueReasonReviewPayload,
} from "@/src/types/admin/task.types";

import OverdueReasonReview from "@/src/components/admin/task/OverdueReasonReview";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   AVAILABLE EMPLOYEE
========================================================= */

export interface TaskAvailableEmployee {
  id: number;
  name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  designation?: string | null;
  profile_image?: string | null;
  status?: "ACTIVE" | "INACTIVE" | string | null;
}

/* =========================================================
   TYPES
========================================================= */

export interface TaskDetailsData {
  id: number;
  uuid?: string;
  taskCode?: string | null;

  title: string;
  description?: string | null;

  clientName?: string | null;

  employeeNames?: string[];
  employeeDesignations?: string[];
  employeeInitials?: string[];
  employeeProfileImages?: (string | null)[];
  employeeStatuses?: ("ACTIVE" | "INACTIVE")[];

  status: TaskStatus;
  priority: TaskPriority;
  assignments?: TaskAssignment[];

  startDate?: string | null;
  dueDate?: string | null;

  estimatedHours?: number | null;
  progress?: number | null;
}

/* =========================================================
   PROPS
========================================================= */

interface TaskDetailsProps {
  task?: TaskDetailsData | Task | null;

  onEdit?: () => void;

  onDelete?: () => void | Promise<void>;
   onClose?: () => void;
  availableEmployees?: TaskAvailableEmployee[];

  onAssignEmployee?: (
    employeeId: number
  ) => void | Promise<void>;

  isAssigningEmployee?: boolean;
  isDeleting?: boolean;

  onReviewOverdueReason?: (
    assignmentId: number,
    payload: OverdueReasonReviewPayload
  ) => Promise<boolean>;

  reviewingAssignmentId?: number | null;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function TaskDetails({
  task,
  onEdit,
  onDelete,
    onClose,
  availableEmployees = [],
  onAssignEmployee,
  isAssigningEmployee = false,
  isDeleting = false,
  onReviewOverdueReason,
  reviewingAssignmentId = null,
}: TaskDetailsProps) {

  const [isAssignMenuOpen, setIsAssignMenuOpen] =
    useState(false);

  const [employeeSearch, setEmployeeSearch] =
    useState("");

  /* =======================================================
     ASSIGNED EMPLOYEE IDS
  ======================================================== */

  const assignedEmployeeIds = useMemo(() => {
    if (!task || !("assignments" in task) || !task.assignments) {
      return new Set<number>();
    }

    return new Set<number>(
      task.assignments
        .map((assignment) =>
          Number(assignment.employee_id)
        )
        .filter((id) => id > 0)
    );
  }, [task]);

  /* =======================================================
     FILTER EMPLOYEES
  ======================================================== */

  const filteredEmployees = useMemo(() => {
    const search = employeeSearch.trim().toLowerCase();

    return availableEmployees
      .filter(
        (employee) => employee.status !== "INACTIVE"
      )
      .filter(
        (employee) =>
          !assignedEmployeeIds.has(Number(employee.id))
      )
      .filter((employee) => {
        if (!search) {
          return true;
        }

        const name =
          employee.name ||
          [
            employee.first_name,
            employee.last_name,
          ]
            .filter(Boolean)
            .join(" ");

        return [
          name,
          employee.designation || "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(search);
      });
  }, [
    availableEmployees,
    assignedEmployeeIds,
    employeeSearch,
  ]);

  /* =======================================================
     EMPTY STATE
  ======================================================== */

  if (!task) {
    return (
      <aside
        className={`${poppins.className} flex h-full w-full flex-col items-center justify-center border-l border-slate-200 bg-white px-6 text-center`}
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-[#2E3192] shadow-sm">
          <FolderKanban size={24} />
        </div>

        <h3 className="text-sm font-bold text-slate-800">
          No Task Selected
        </h3>

        <p className="mt-1 max-w-[220px] text-[11px] leading-5 text-slate-400">
          Select a task from the list to view its details and assignments.
        </p>
      </aside>
    );
  }

  /* =======================================================
     NORMALIZE TASK
  ======================================================== */

  const details = normalizeTask(task);

  const progress = normalizeProgress(details.progress);

  const employeeNames = details.employeeNames || [];
  const employeeDesignations = details.employeeDesignations || [];
  const employeeInitials = details.employeeInitials || [];
  const employeeProfileImages = details.employeeProfileImages || [];
  const employeeStatuses = details.employeeStatuses || [];

  const hasEmployees = employeeNames.length > 0;
  const employeeCount = employeeNames.length;

  const assignments =
    "assignments" in task
      ? task.assignments || []
      : [];

  const overdueAssignments = assignments.filter(
    (assignment) => Boolean(assignment.overdue_reason)
  );

  /* =======================================================
     RENDER
  ======================================================== */

  return (
    <aside
      className={`${poppins.className} flex h-[600px] min-h-0 w-full flex-col overflow-hidden border-l border-slate-200 bg-[#F8FAFF] lg:h-full`}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="relative shrink-0 overflow-hidden border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-blue-50/70 px-4 py-4 sm:px-5">
        <div className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-24 w-24 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">
              <FolderKanban size={19} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#2E3192]">
                  Admin Workspace
                </p>

                <span className="h-1 w-1 rounded-full bg-indigo-300" />

                <p className="text-[9px] font-medium text-slate-400">
                  Task Details
                </p>
              </div>

              <h2 className="mt-1 truncate text-sm font-bold text-slate-900">
                {details.taskCode || `Task ${details.id}`}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                disabled={isDeleting}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                title="Edit task"
                aria-label="Edit task"
              >
                <Pencil size={14} />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                disabled={isDeleting}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-400 shadow-sm transition hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                title="Delete task"
                aria-label="Delete task"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <div className="task-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4">
        <div className="space-y-5">

          {/* =================================================
              TASK OVERVIEW
          ================================================= */}

          <section>
            <div className="mb-3 flex items-center gap-2">
              <SectionIcon icon={<FileText size={15} />} />

              <h3 className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-600">
                Task Overview
              </h3>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <h4 className="min-w-0 break-words text-xs font-bold leading-5 text-slate-800">
                  {details.title}
                </h4>

                <PriorityBadge priority={details.priority} />
              </div>

              {details.description ? (
                <p className="mt-3 whitespace-pre-wrap break-words text-[11px] leading-6 text-slate-500">
                  {details.description}
                </p>
              ) : (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3">
                  <FileText size={14} className="text-slate-400" />

                  <p className="text-[10px] italic text-slate-400">
                    No description added.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* =================================================
              STATUS AND PRIORITY
          ================================================= */}

          <section>
            <SectionTitle
              icon={<Flag size={15} />}
              title="Task Status"
            />

            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[9px] font-medium text-slate-400">
                  Status
                </span>

                <StatusBadge status={details.status} />
              </div>

              <div className="ml-auto flex items-center gap-2">
                <PriorityBadge priority={details.priority} />

                {details.dueDate && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[9px] font-semibold text-slate-600">
                    <CalendarDays size={11} />

                    Due {formatDate(details.dueDate)}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* =================================================
              EMPLOYEE STATUS AND PROGRESS
          ================================================= */}

          <section>
            <div className="mb-3 flex items-center justify-between gap-2">
              <SectionTitle
                icon={<UsersRound size={15} />}
                title="Employee Progress"
              />

              <span className="shrink-0 rounded-lg bg-indigo-50 px-2 py-1 text-[9px] font-semibold text-[#2E3192]">
                {assignments.length} Assignments
              </span>
            </div>

            {assignments.length > 0 ? (
              <div className="space-y-2">
                {assignments.map((assignment) => {
                  const employee = assignment.employee;

                  const employeeName =
                    employee?.name ||
                    [
                      employee?.first_name,
                      employee?.last_name,
                    ]
                      .filter(Boolean)
                      .join(" ") ||
                    "Employee";

                  const employeeProgress =
                    normalizeProgress(assignment.progress);

                  return (
                    <div
                      key={assignment.id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] transition hover:border-indigo-100 hover:shadow-[0_5px_16px_rgba(46,49,146,0.05)]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <EmployeeAvatar
                          name={employeeName}
                          avatar={employee?.profile_image}
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-semibold text-slate-800">
                            {employeeName}
                          </p>

                          {employee?.designation && (
                            <p className="mt-0.5 truncate text-[9px] text-slate-400">
                              {employee.designation}
                            </p>
                          )}
                        </div>

                        <AssignmentStatusBadge
                          status={assignment.status}
                        />
                      </div>

                      <div className="mt-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-[9px] font-medium text-slate-400">
                            Individual Progress
                          </span>

                          <span className="text-[10px] font-bold text-[#2E3192]">
                            {employeeProgress}%
                          </span>
                        </div>

                        <ProgressBar
                          progress={employeeProgress}
                          color="indigo"
                        />
                      </div>

                      {assignment.completed_at && (
                        <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2">
                          <CheckCircle2
                            size={12}
                            className="text-emerald-500"
                          />

                          <p className="text-[9px] font-medium text-emerald-600">
                            Completed: {formatDate(assignment.completed_at)}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={<UsersRound size={18} />}
                title="No employee assignments"
                description="Assign employees to track their individual progress."
              />
            )}
          </section>

          {/* =================================================
              ASSIGNMENT
          ================================================= */}

          <section>
            <div className="mb-3 flex items-center justify-between gap-2">
              <SectionTitle
                icon={<UserRound size={15} />}
                title="Assigned To"
              />

              <div className="flex items-center gap-2">
                {hasEmployees && (
                  <span className="text-[9px] font-medium text-slate-400">
                    {employeeCount}{" "}
                    {employeeCount === 1 ? "employee" : "employees"}
                  </span>
                )}

                {onAssignEmployee && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAssignMenuOpen((current) => !current);
                      setEmployeeSearch("");
                    }}
                    disabled={isAssigningEmployee}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192] transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                    title="Add employee"
                    aria-label="Add employee"
                  >
                    {isAssignMenuOpen ? (
                      <X size={14} />
                    ) : (
                      <Plus size={14} />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* EMPLOYEE PICKER */}

            {isAssignMenuOpen && onAssignEmployee && (
              <div className="relative z-30 mb-3 overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-[0_8px_24px_rgba(46,49,146,0.10)]">
                <div className="border-b border-slate-100 bg-indigo-50/40 p-2.5">
                  <div className="flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                    <Search
                      size={14}
                      className="shrink-0 text-slate-400"
                    />

                    <input
                      type="text"
                      value={employeeSearch}
                      onChange={(event) =>
                        setEmployeeSearch(event.target.value)
                      }
                      placeholder="Search employee..."
                      autoFocus
                      className="min-w-0 flex-1 bg-transparent text-[10px] text-slate-700 outline-none placeholder:text-slate-400"
                    />

                    {employeeSearch && (
                      <button
                        type="button"
                        onClick={() => setEmployeeSearch("")}
                        className="text-slate-400 hover:text-slate-600"
                        aria-label="Clear search"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="task-scroll max-h-[220px] overflow-x-hidden overflow-y-auto overscroll-contain p-1.5">
                  {filteredEmployees.length > 0 ? (
                    <div className="space-y-1">
                      {filteredEmployees.map((employee) => {
                        const employeeName =
                          employee.name ||
                          [
                            employee.first_name,
                            employee.last_name,
                          ]
                            .filter(Boolean)
                            .join(" ") ||
                          "Employee";

                        return (
                          <button
                            key={employee.id}
                            type="button"
                            disabled={isAssigningEmployee}
                            onClick={async () => {
                              await onAssignEmployee(Number(employee.id));

                              setIsAssignMenuOpen(false);
                              setEmployeeSearch("");
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <EmployeeAvatar
                              name={employeeName}
                              avatar={employee.profile_image}
                              size="small"
                            />

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[10px] font-semibold text-slate-700">
                                {employeeName}
                              </p>

                              {employee.designation && (
                                <p className="mt-0.5 truncate text-[9px] text-slate-400">
                                  {employee.designation}
                                </p>
                              )}
                            </div>

                            {isAssigningEmployee && (
                              <span className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-indigo-100 border-t-[#2E3192]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="px-3 py-5 text-center">
                      <UsersRound
                        size={20}
                        className="mx-auto text-slate-300"
                      />

                      <p className="mt-2 text-[10px] font-semibold text-slate-600">
                        {employeeSearch.trim()
                          ? "No employee found"
                          : "No employees available"}
                      </p>

                      {!employeeSearch.trim() &&
                        availableEmployees.length > 0 && (
                          <p className="mt-1 text-[9px] text-slate-400">
                            All available employees are already assigned.
                          </p>
                        )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ASSIGNED EMPLOYEES */}

            {hasEmployees ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
                <div className="space-y-3">
                  {employeeNames.map((employeeName, index) => {
                    const designation =
                      employeeDesignations[index];

                    const profileImage =
                      employeeProfileImages[index];

                    const initials =
                      employeeInitials[index] ||
                      getInitials(employeeName);

                    const status = employeeStatuses[index];

                    const isActive = status !== "INACTIVE";

                    return (
                      <div
                        key={`${employeeName}-${index}`}
                        className="flex min-w-0 items-center gap-2.5"
                      >
                        <EmployeeAvatar
                          name={employeeName}
                          initials={initials}
                          avatar={profileImage}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <p className="truncate text-[11px] font-semibold text-slate-800">
                              {employeeName}
                            </p>

                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                isActive
                                  ? "bg-emerald-500"
                                  : "bg-slate-300"
                              }`}
                              title={isActive ? "Active" : "Inactive"}
                            />
                          </div>

                          {designation && (
                            <p className="mt-0.5 truncate text-[9px] text-slate-400">
                              {designation}
                            </p>
                          )}
                        </div>

                        <span
                          className={`shrink-0 rounded-md px-2 py-1 text-[8px] font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                  <UsersRound size={17} />
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-slate-700">
                    Unassigned
                  </p>

                  <p className="mt-0.5 text-[9px] text-slate-400">
                    No employee assigned to this task.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* =================================================
              OVERDUE REASON REVIEWS
          ================================================= */}

          {overdueAssignments.length > 0 && (
            <section>
              <SectionTitle
                icon={<Clock3 size={15} />}
                title="Overdue Reason Reviews"
              />

              <p className="mb-3 text-[10px] leading-5 text-slate-400">
                Review the overdue explanations submitted by assigned employees.
              </p>

              <div className="space-y-3">
                {overdueAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]"
                  >
                    <OverdueReasonReview
                      assignment={assignment}
                      onReview={async (
                        assignmentId,
                        payload
                      ) => {
                        if (!onReviewOverdueReason) {
                          return false;
                        }

                        return onReviewOverdueReason(
                          assignmentId,
                          payload
                        );
                      }}
                      isReviewing={
                        reviewingAssignmentId === assignment.id
                      }
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* =================================================
              CLIENT
          ================================================= */}

          {details.clientName && (
            <section>
              <SectionTitle
                icon={<BriefcaseBusiness size={15} />}
                title="Client Information"
              />

              <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                  <FolderKanban size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words text-xs font-semibold text-slate-800">
                    {details.clientName}
                  </p>

                  <p className="mt-1 text-[9px] text-slate-400">
                    Client
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* =================================================
              SCHEDULE
          ================================================= */}

          <section>
            <SectionTitle
              icon={<CalendarDays size={15} />}
              title="Schedule Information"
            />

            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
              <InfoCard
                label="Start Date"
                value={formatDate(details.startDate) || "Not set"}
                icon={<CalendarDays size={16} />}
                color="blue"
              />

              <InfoCard
                label="Due Date"
                value={formatDate(details.dueDate) || "Not set"}
                icon={<Flag size={16} />}
                color="amber"
              />

              {typeof details.estimatedHours === "number" && (
                <InfoCard
                  label="Estimated Hours"
                  value={`${formatHours(details.estimatedHours)} hrs`}
                  icon={<Clock3 size={16} />}
                  color="violet"
                />
              )}
            </div>
          </section>

          {/* =================================================
              OVERALL PROGRESS
          ================================================= */}

          <section>
            <SectionTitle
              icon={<ChartNoAxesCombined size={15} />}
              title="Progress Overview"
            />

            <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
              <ProgressCard
                title="Overall Task Progress"
                description="Combined progress of assigned employees"
                progress={progress}
              />

              {progress === 100 && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                    <CheckCircle2 size={16} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-emerald-700">
                      Task Completed
                    </p>

                    <p className="mt-0.5 text-[9px] text-emerald-600">
                      All task progress has been completed.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* =================================================
              TASK INFORMATION
          ================================================= */}

          <section>
            <SectionTitle
              icon={<Database size={15} />}
              title="Task Information"
            />

            <div className="grid min-w-0 grid-cols-2 gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:grid-cols-2">
              <SimpleInfo
                label="Task ID"
                value={details.taskCode || `#${details.id}`}
              />

              <SimpleInfo
                label="Priority"
                value={getPriorityLabel(details.priority)}
              />

              <SimpleInfo
                label="Task Status"
                value={formatStatus(details.status)}
              />

              <SimpleInfo
                label="Progress"
                value={`${progress}%`}
              />

              <SimpleInfo
                label="Assigned Employees"
                value={
                  hasEmployees
                    ? `${employeeCount} ${
                        employeeCount === 1
                          ? "employee"
                          : "employees"
                      }`
                    : "Unassigned"
                }
              />
            </div>
          </section>
        </div>
      </div>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
            Task Reference
          </p>

          <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-600">
            {details.taskCode || `Task #${details.id}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              disabled={isDeleting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2 text-[10px] font-semibold text-[#2E3192] transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={12} />
              Edit
            </button>
          )}

         <button
  type="button"
  onClick={() => {
    setIsAssignMenuOpen(false);
    onClose?.();
  }}
  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E3192] px-3.5 py-2 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#242779] hover:shadow-md"
>
  <X size={12} />
  Close
</button>
        </div>
      </div>
    </aside>
  );
}

/* =========================================================
   SECTION TITLE
========================================================= */

function SectionTitle({
  icon,
  title,
}: {
  icon: ReactNode;
  title: string;
}) {
  return (
    <div className="mb-3 flex min-w-0 items-center gap-2">
      <SectionIcon icon={icon} />

      <h3 className="min-w-0 break-words text-[10px] font-bold uppercase tracking-[0.08em] text-slate-600">
        {title}
      </h3>
    </div>
  );
}

/* =========================================================
   SECTION ICON
========================================================= */

function SectionIcon({
  icon,
}: {
  icon: ReactNode;
}) {
  return (
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
      {icon}
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-6 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
        {icon}
      </div>

      <p className="mt-2 text-[11px] font-semibold text-slate-700">
        {title}
      </p>

      <p className="mx-auto mt-1 max-w-[220px] text-[9px] leading-5 text-slate-400">
        {description}
      </p>
    </div>
  );
}

/* =========================================================
   EMPLOYEE AVATAR
========================================================= */

function EmployeeAvatar({
  name,
  initials,
  avatar,
  size = "normal",
}: {
  name?: string | null;
  initials?: string | null;
  avatar?: string | null;
  size?: "normal" | "small";
}) {
  const employeeName = name || "Employee";
  const fallbackInitials =
    initials || getInitials(employeeName);

  const sizeClass =
    size === "small"
      ? "h-8 w-8 rounded-lg text-[9px]"
      : "h-10 w-10 rounded-xl text-[10px]";

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={employeeName}
        className={`${sizeClass} shrink-0 border border-slate-100 object-cover shadow-sm`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center border border-indigo-100 bg-indigo-50 font-bold text-[#2E3192]`}
    >
      {fallbackInitials}
    </div>
  );
}

/* =========================================================
   INFO CARD
========================================================= */

function InfoCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  color: "blue" | "amber" | "violet";
}) {
  const colors = {
    blue: {
      icon: "bg-blue-50 text-blue-600",
      accent: "bg-blue-100 group-hover:bg-blue-500",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600",
      accent: "bg-amber-100 group-hover:bg-amber-500",
    },
    violet: {
      icon: "bg-violet-50 text-violet-600",
      accent: "bg-violet-100 group-hover:bg-violet-500",
    },
  }[color];

  return (
    <div className="group min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-[0_5px_16px_rgba(46,49,146,0.06)]">
      <div className="flex min-w-0 items-center gap-2">
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${colors.icon}`}>
          {icon}
        </div>

        <p className="min-w-0 break-words text-[9px] font-medium text-slate-400">
          {label}
        </p>
      </div>

      <p className="mt-3 break-words text-xs font-bold text-slate-800">
        {value}
      </p>

      <div
        className={`mt-2 h-0.5 w-7 rounded-full transition-all duration-200 group-hover:w-12 ${colors.accent}`}
      />
    </div>
  );
}

/* =========================================================
   SIMPLE INFO
========================================================= */

function SimpleInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50/70 px-2.5 py-3 transition-colors hover:bg-indigo-50/50">
      <p className="text-[9px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-[10px] font-semibold leading-5 text-slate-700">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   PROGRESS CARD
========================================================= */

function ProgressCard({
  title,
  description,
  progress,
}: {
  title: string;
  description: string;
  progress: number;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-xs font-semibold text-slate-800">
            {title}
          </h4>

          <p className="mt-1 text-[10px] text-slate-400">
            {description}
          </p>
        </div>

        <span className="shrink-0 text-base font-bold text-[#2E3192]">
          {progress}%
        </span>
      </div>

      <ProgressBar progress={progress} color="indigo" />

      <div className="mt-2 flex justify-between text-[9px] text-slate-400">
        <span>Started</span>
        <span>{progress}% complete</span>
        <span>Completed</span>
      </div>
    </div>
  );
}

/* =========================================================
   PROGRESS BAR
========================================================= */

function ProgressBar({
  progress,
  color,
}: {
  progress: number;
  color: "indigo";
}) {
  const barColor = {
    indigo: "bg-[#2E3192]",
  }[color];

  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
        style={{
          width: `${progress}%`,
        }}
      />
    </div>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status,
}: {
  status: TaskStatus;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9px] font-semibold ${getStatusClass(status)}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${getStatusDotClass(status)}`}
      />

      {formatStatus(status)}
    </span>
  );
}

/* =========================================================
   ASSIGNMENT STATUS BADGE
========================================================= */

function AssignmentStatusBadge({
  status,
}: {
  status: TaskStatus;
}) {
  return (
    <StatusBadge status={status} />
  );
}

/* =========================================================
   PRIORITY BADGE
========================================================= */

function PriorityBadge({
  priority,
}: {
  priority: TaskPriority;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[9px] font-semibold ${getPriorityClass(priority)}`}
    >
      <Flag size={10} />
      {getPriorityLabel(priority)}
    </span>
  );
}

/* =========================================================
   NORMALIZE TASK
========================================================= */

function normalizeTask(
  task: TaskDetailsData | Task
): TaskDetailsData {
  if (isTaskDetailsData(task)) {
    return {
      ...task,
      employeeNames: task.employeeNames || [],
      employeeDesignations: task.employeeDesignations || [],
      employeeInitials: task.employeeInitials || [],
      employeeProfileImages: task.employeeProfileImages || [],
      employeeStatuses: task.employeeStatuses || [],
      progress: task.progress ?? 0,
    };
  }

  const assignments = task.assignments || [];

  const employees = assignments
    .map((assignment) => assignment.employee)
    .filter(Boolean);

  const employeeNames = employees.map((employee) =>
    employee
      ? employee.name ||
        [
          employee.first_name,
          employee.last_name,
        ]
          .filter(Boolean)
          .join(" ")
      : ""
  );

  const employeeDesignations = employees.map(
    (employee) => employee?.designation || ""
  );

  const employeeInitials = employeeNames.map((name) =>
    name ? getInitials(name) : "EM"
  );

  const employeeProfileImages = employees.map(
    (employee) => employee?.profile_image ?? null
  );

  const employeeStatuses = employees.map(
    (employee) =>
      employee?.status === "INACTIVE"
        ? "INACTIVE"
        : "ACTIVE"
  );

  return {
    id: task.id,
    uuid: task.uuid,
    taskCode: task.task_code,
    assignments,
    title: task.title,
    description: task.description,

    clientName: task.client?.name ?? null,

    employeeNames,
    employeeDesignations,
    employeeInitials,
    employeeProfileImages,
    employeeStatuses,

    status: task.status,
    priority: task.priority,

    startDate: task.start_date,
    dueDate: task.due_date,

    estimatedHours: task.estimated_hours,
    progress: task.progress ?? 0,
  };
}

/* =========================================================
   TYPE GUARD
========================================================= */

function isTaskDetailsData(
  task: TaskDetailsData | Task
): task is TaskDetailsData {
  return "employeeNames" in task;
}

/* =========================================================
   GENERAL HELPERS
========================================================= */

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "EM"
  );
}

function normalizeProgress(progress?: number | null): number {
  const numericProgress = Number(progress ?? 0);

  if (Number.isNaN(numericProgress)) {
    return 0;
  }

  return Math.min(
    Math.max(numericProgress, 0),
    100
  );
}

function formatHours(hours: number): string {
  return Number.isInteger(hours)
    ? String(hours)
    : hours
        .toFixed(2)
        .replace(/\.?0+$/, "");
}

function formatDate(date?: string | null): string {
  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status: TaskStatus): string {
  const labels: Record<TaskStatus, string> = {
    TODO: "To Do",
    IN_PROGRESS: "In Progress",
    IN_REVIEW: "In Review",
    COMPLETED: "Completed",
    OVERDUE: "Overdue",
  };

  return labels[status];
}

function getStatusClass(status: TaskStatus): string {
  const classes: Record<TaskStatus, string> = {
    TODO: "bg-slate-100 text-slate-600",
    IN_PROGRESS: "bg-blue-50 text-blue-600",
    IN_REVIEW: "bg-amber-50 text-amber-600",
    COMPLETED: "bg-emerald-50 text-emerald-600",
    OVERDUE: "bg-red-50 text-red-600",
  };

  return classes[status];
}

function getStatusDotClass(status: TaskStatus): string {
  const classes: Record<TaskStatus, string> = {
    TODO: "bg-slate-500",
    IN_PROGRESS: "bg-blue-500",
    IN_REVIEW: "bg-amber-500",
    COMPLETED: "bg-emerald-500",
    OVERDUE: "bg-red-500",
  };

  return classes[status];
}

function getPriorityLabel(priority: TaskPriority): string {
  const labels: Record<TaskPriority, string> = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    URGENT: "Urgent",
  };

  return labels[priority];
}

function getPriorityClass(priority: TaskPriority): string {
  const classes: Record<TaskPriority, string> = {
    LOW: "bg-emerald-50 text-emerald-600",
    MEDIUM: "bg-blue-50 text-blue-600",
    HIGH: "bg-orange-50 text-orange-600",
    URGENT: "bg-red-50 text-red-600",
  };

  return classes[priority];
}
