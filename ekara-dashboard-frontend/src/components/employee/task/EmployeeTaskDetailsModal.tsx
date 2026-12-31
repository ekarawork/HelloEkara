"use client";

import type { ReactNode } from "react";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flag,
  FolderKanban,
  UserRound,
  X,
  Database,
  FileText,
  BriefcaseBusiness,
  ChartNoAxesCombined,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  Task,
  TaskPriority,
  TaskStatus,
} from "@/src/types/employee/task.types";

import EmployeeTaskOverdueReason from "@/src/components/employee/task/EmployeeTaskOverdueReason";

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

export interface EmployeeTaskDetailsModalData {
  id: number | string;
  uuid?: string;

  taskCode?: string | null;

  title: string;
  description?: string | null;

  clientId?: number | null;
  clientName?: string | null;

  employeeId?: number | null;
  employeeName?: string | null;
  employeeDesignation?: string | null;
  employeeInitials?: string | null;
  employeeAvatar?: string | null;
  employeeProfileImage?: string | null;

  priority: TaskPriority;
  startDate?: string | null;
  dueDate?: string | null;

  estimatedHours?: string | number | null;

  // Individual employee assignment
  status: TaskStatus;
  progress?: number | null;
  completedAt?: string | null;

  // Parent task aggregate
  parentStatus?: TaskStatus;
  parentProgress?: number | null;

  createdAt?: string | null;
  updatedAt?: string | null;
}

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskDetailsModalProps {
  open: boolean;
  task?: EmployeeTaskDetailsModalData | Task | null;
  isLoading?: boolean;

  isSubmittingOverdueReason?: boolean;

  onSubmitOverdueReason?: (
    taskUuid: string,
    reason: string
  ) => Promise<boolean>;

  onClose: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskDetailsModal({
  open,
  task,
  isLoading = false,
  isSubmittingOverdueReason = false,
  onSubmitOverdueReason,
  onClose,
}: EmployeeTaskDetailsModalProps) {

  if (!open || !task) {
    return null;
  }

  const originalTask =
    "task_code" in task ? task : null;

  const normalizedTask = normalizeTask(task);

  const progress = clampProgress(
    normalizedTask.progress
  );

  const overallProgress = clampProgress(
    normalizedTask.parentProgress
  );

  /* =======================================================
     CLOSE
  ======================================================== */

  const handleClose = () => {
    if (isLoading) {
      return;
    }

    onClose();
  };

  /* =======================================================
     RENDER
  ======================================================== */

  return (
    <div
      className={`
        ${poppins.className}
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-slate-950/50
        p-3
        backdrop-blur-[3px]
        sm:p-5
      `}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >

      <div
        className="
          flex
          max-h-[94vh]
          w-full
          max-w-3xl
          flex-col
          overflow-hidden
          rounded-2xl
          border border-slate-200
          bg-white
          shadow-2xl
        "
        onMouseDown={(event) => {
          event.stopPropagation();
        }}
      >

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div
          className="
            relative
            shrink-0
            overflow-hidden
            border-b border-indigo-100
            bg-gradient-to-br
            from-indigo-50
            via-white
            to-blue-50/70
            px-4 py-4
            sm:px-6 sm:py-5
          "
        >

          <div className="pointer-events-none absolute -right-10 -top-14 h-36 w-36 rounded-full bg-indigo-100/60 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

          <div className="relative flex min-w-0 items-center justify-between gap-3">

            <div className="flex min-w-0 items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm sm:h-14 sm:w-14">
                <FolderKanban size={22} />
              </div>

              <div className="min-w-0">

                <div className="flex items-center gap-2">

                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#2E3192] sm:text-[10px]">
                    Employee Workspace
                  </p>

                  <span className="h-1 w-1 rounded-full bg-indigo-300" />

                  <p className="text-[9px] font-medium text-slate-400 sm:text-[10px]">
                    Task Details
                  </p>

                </div>

                <h2 className="mt-1 truncate text-sm font-bold text-slate-900 sm:text-base">
                  {normalizedTask.title}
                </h2>

                {normalizedTask.taskCode && (
                  <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                    {normalizedTask.taskCode}
                  </p>
                )}

              </div>

            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                border border-slate-200
                bg-white/80
                text-slate-400
                shadow-sm
                transition
                hover:border-red-100
                hover:bg-red-50
                hover:text-red-500
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
              aria-label="Close task details"
              title="Close"
            >
              <X size={17} />
            </button>

          </div>

        </div>

        {/* =====================================================
            CONTENT
        ===================================================== */}

       <div className="task-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-5">

          <div className="space-y-5">

            {/* =================================================
                STATUS AND PRIORITY
            ================================================= */}

            <section>

              <div className="mb-3 flex items-center gap-2">

                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                  <Flag size={15} />
                </div>

                <h3 className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-600">
                  Task Status
                </h3>

              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">

                <div className="flex flex-wrap items-center gap-1.5">

                  <span className="text-[10px] font-medium text-slate-400">
                    My Status
                  </span>

                  <StatusBadge
                    status={normalizedTask.status}
                  />

                </div>

                {normalizedTask.parentStatus && (

                  <div className="flex flex-wrap items-center gap-1.5 border-l border-slate-100 pl-2">

                    <span className="text-[10px] font-medium text-slate-400">
                      Overall
                    </span>

                    <StatusBadge
                      status={normalizedTask.parentStatus}
                    />

                  </div>

                )}

                <div className="ml-auto flex flex-wrap items-center gap-2">

                  <PriorityBadge
                    priority={normalizedTask.priority}
                  />

                  {normalizedTask.dueDate && (

                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[9px] font-semibold text-slate-600">
                      <CalendarDays size={12} />
                      Due {formatDate(normalizedTask.dueDate)}
                    </span>

                  )}

                </div>

              </div>

            </section>

            {/* =================================================
                OVERDUE REASON
            ================================================= */}

            {normalizedTask.status === "OVERDUE" &&
              originalTask &&
              onSubmitOverdueReason && (

                <section className="w-full min-w-0">

                  <EmployeeTaskOverdueReason
                    task={originalTask}
                    isSubmitting={isSubmittingOverdueReason}
                    onSubmit={onSubmitOverdueReason}
                  />

                </section>

              )}

            {/* =================================================
                DESCRIPTION
            ================================================= */}

            <section>

              <SectionTitle
                icon={<FileText size={16} />}
                title="Description"
              />

              <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">

                {normalizedTask.description ? (

                  <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                    {normalizedTask.description}
                  </p>

                ) : (

                  <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-4">

                    <FileText
                      size={16}
                      className="text-slate-400"
                    />

                    <p className="text-[11px] italic text-slate-400">
                      No description added.
                    </p>

                  </div>

                )}

              </div>

            </section>

            {/* =================================================
                ASSIGNMENT
            ================================================= */}

            <section>

              <SectionTitle
                icon={<UserRound size={16} />}
                title="Assignment Information"
              />

              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

                {/* EMPLOYEE */}

                <ProfileCard
                  icon={<UserRound size={17} />}
                  label="Assigned Employee"
                >

                  <div className="flex min-w-0 items-center gap-3">

                    <EmployeeAvatar
                      name={normalizedTask.employeeName}
                      initials={normalizedTask.employeeInitials}
                      avatar={
                        normalizedTask.employeeAvatar ||
                        normalizedTask.employeeProfileImage
                      }
                    />

                    <div className="min-w-0 flex-1">

                      <p className="break-words text-xs font-semibold text-slate-800">
                        {normalizedTask.employeeName ||
                          "Unassigned"}
                      </p>

                      {normalizedTask.employeeDesignation && (

                        <p className="mt-1 break-words text-[10px] text-slate-400">
                          {normalizedTask.employeeDesignation}
                        </p>

                      )}

                    </div>

                  </div>

                </ProfileCard>

                {/* CLIENT */}

                <ProfileCard
                  icon={<BriefcaseBusiness size={17} />}
                  label="Client"
                >

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                      <FolderKanban size={18} />
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="break-words text-xs font-semibold text-slate-800">
                        {normalizedTask.clientName ||
                          "No client assigned"}
                      </p>

                      {normalizedTask.clientId && (

                        <p className="mt-1 text-[10px] text-slate-400">
                          Client #{normalizedTask.clientId}
                        </p>

                      )}

                    </div>

                  </div>

                </ProfileCard>

              </div>

            </section>

            {/* =================================================
                SCHEDULE
            ================================================= */}

            <section>

              <SectionTitle
                icon={<CalendarDays size={16} />}
                title="Schedule Information"
              />

              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">

                <InfoCard
                  label="Start Date"
                  value={
                    normalizedTask.startDate
                      ? formatDate(normalizedTask.startDate)
                      : "Not set"
                  }
                  icon={<CalendarDays size={17} />}
                  color="blue"
                />

                <InfoCard
                  label="Due Date"
                  value={
                    normalizedTask.dueDate
                      ? formatDate(normalizedTask.dueDate)
                      : "Not set"
                  }
                  icon={<Flag size={17} />}
                  color="amber"
                />

                <InfoCard
                  label="Estimated Hours"
                  value={formatEstimatedHours(
                    normalizedTask.estimatedHours
                  )}
                  icon={<Clock3 size={17} />}
                  color="violet"
                />

              </div>

            </section>

            {/* =================================================
                PROGRESS
            ================================================= */}

            <section>

              <SectionTitle
                icon={<ChartNoAxesCombined size={16} />}
                title="Progress Overview"
              />

              <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">

                {/* INDIVIDUAL PROGRESS */}

                <ProgressCard
                  title="My Assignment Progress"
                  description="Your individual task completion"
                  progress={progress}
                  color="blue"
                />

                {/* COMPLETION DATE */}

                {normalizedTask.completedAt && (

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-3">

                    <div className="flex items-center gap-2">

                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                        <CheckCircle2 size={16} />
                      </div>

                      <p className="text-[10px] font-semibold text-emerald-700">
                        Assignment Completed On
                      </p>

                    </div>

                    <p className="text-[10px] font-semibold text-emerald-700">
                      {formatDateTime(
                        normalizedTask.completedAt
                      )}
                    </p>

                  </div>

                )}

                {/* OVERALL PROGRESS */}

                {normalizedTask.parentProgress !== undefined && (

                  <div className="border-t border-slate-100 pt-4">

                    <ProgressCard
                      title="Overall Task Progress"
                      description="Combined progress of all assigned employees"
                      progress={overallProgress}
                      color="indigo"
                    />

                  </div>

                )}

              </div>

            </section>

            {/* =================================================
                TASK INFORMATION
            ================================================= */}

            <section>

              <SectionTitle
                icon={<Database size={16} />}
                title="Task Information"
              />

              <div className="grid min-w-0 grid-cols-2 gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:grid-cols-4 sm:p-4">

                <SimpleInfo
                  label="Task ID"
                  value={`#${normalizedTask.id}`}
                />

                <SimpleInfo
                  label="Priority"
                  value={getPriorityLabel(
                    normalizedTask.priority
                  )}
                />

                <SimpleInfo
                  label="My Status"
                  value={formatStatus(
                    normalizedTask.status
                  )}
                />

                <SimpleInfo
                  label="My Progress"
                  value={`${progress}%`}
                />

                {normalizedTask.parentStatus && (

                  <SimpleInfo
                    label="Overall Status"
                    value={formatStatus(
                      normalizedTask.parentStatus
                    )}
                  />

                )}

                {normalizedTask.parentProgress !== undefined && (

                  <SimpleInfo
                    label="Overall Progress"
                    value={`${overallProgress}%`}
                  />

                )}

                {normalizedTask.createdAt && (

                  <SimpleInfo
                    label="Created"
                    value={formatDateTime(
                      normalizedTask.createdAt
                    )}
                  />

                )}

                {normalizedTask.updatedAt && (

                  <SimpleInfo
                    label="Updated"
                    value={formatDateTime(
                      normalizedTask.updatedAt
                    )}
                  />

                )}

              </div>

            </section>

            {/* =================================================
                COMPLETION NOTICE
            ================================================= */}

            {normalizedTask.status === "COMPLETED" && (

              <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-4">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                  <CheckCircle2 size={19} />
                </div>

                <div className="min-w-0">

                  <h4 className="text-xs font-bold text-emerald-700">
                    Your Assignment Completed
                  </h4>

                  <p className="mt-1 text-[10px] leading-5 text-emerald-600">
                    Your individual assignment has been
                    completed successfully.
                  </p>

                </div>

              </div>

            )}

          </div>

        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/80 px-4 py-3 sm:px-6">

          <div className="min-w-0">

            <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
              Task Reference
            </p>

            <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-600">
              {normalizedTask.taskCode ||
                `Task #${normalizedTask.id}`}
            </p>

          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="
              inline-flex
              shrink-0
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-[#2E3192]
              px-5
              py-2.5
              text-[11px]
              font-semibold
              text-white
              shadow-sm
              transition-all
              hover:bg-[#242779]
              hover:shadow-md
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <X size={14} />
            Close
          </button>

        </div>

      </div>

    </div>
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

      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
        {icon}
      </div>

      <h3 className="min-w-0 break-words text-[10px] font-bold uppercase tracking-[0.08em] text-slate-600">
        {title}
      </h3>

    </div>
  );
}

/* =========================================================
   PROFILE CARD
========================================================= */

function ProfileCard({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {

  return (
    <div className="group min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 transition-all duration-200 hover:border-indigo-100 hover:shadow-[0_5px_16px_rgba(46,49,146,0.06)] sm:p-4">

      <div className="mb-3 flex items-center gap-2">

        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </p>

      </div>

      {children}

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

      <div className={`mt-2 h-0.5 w-7 rounded-full transition-all duration-200 group-hover:w-12 ${colors.accent}`} />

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
  color,
}: {
  title: string;
  description: string;
  progress: number;
  color: "blue" | "indigo";
}) {

  const styles = {
    blue: {
      text: "text-blue-600",
      bar: "bg-blue-500",
    },
    indigo: {
      text: "text-[#2E3192]",
      bar: "bg-[#2E3192]",
    },
  }[color];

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

        <span className={`shrink-0 text-base font-bold ${styles.text}`}>
          {progress}%
        </span>

      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">

        <div
          className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
          style={{
            width: `${progress}%`,
          }}
        />

      </div>

      <div className="mt-2 flex justify-between text-[9px] text-slate-400">

        <span>Started</span>

        <span>{progress}% complete</span>

        <span>Completed</span>

      </div>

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
   EMPLOYEE AVATAR
========================================================= */

function EmployeeAvatar({
  name,
  initials,
  avatar,
}: {
  name?: string | null;
  initials?: string | null;
  avatar?: string | null;
}) {

  const employeeName = name || "Unassigned";

  const fallbackInitials =
    initials || getInitials(employeeName);

  if (avatar) {

    return (
      <img
        src={avatar}
        alt={employeeName}
        className="h-10 w-10 shrink-0 rounded-xl border border-slate-100 object-cover shadow-sm"
      />
    );

  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[11px] font-bold text-[#2E3192]">
      {fallbackInitials}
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
      className={`
        inline-flex
        items-center
        gap-1.5
        rounded-lg
        px-2.5
        py-1.5
        text-[9px]
        font-semibold
        ${getStatusClass(status)}
      `}
    >

      <span
        className={`
          h-1.5
          w-1.5
          rounded-full
          ${getStatusDotClass(status)}
        `}
      />

      {formatStatus(status)}

    </span>
  );
}

/* =========================================================
   STATUS HELPERS
========================================================= */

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
      className={`
        rounded-lg
        px-2.5
        py-1.5
        text-[9px]
        font-semibold
        ${getPriorityClass(priority)}
      `}
    >
      {getPriorityLabel(priority)}
    </span>
  );
}

/* =========================================================
   NORMALIZE TASK
========================================================= */

function normalizeTask(
  task: EmployeeTaskDetailsModalData | Task
): EmployeeTaskDetailsModalData {

  if ("task_code" in task) {

    const assignment = task.assignments?.[0];

    const employee = assignment?.employee;

    const employeeName =
      employee?.name ||
      [
        employee?.first_name,
        employee?.last_name,
      ]
        .filter(Boolean)
        .join(" ") ||
      "Unassigned";

    return {
      id: task.id,
      uuid: task.uuid,

      taskCode: task.task_code,

      title: task.title,
      description: task.description,

      clientId: task.client_id,
      clientName: task.client?.name ?? null,

      employeeId: employee?.id ?? null,
      employeeName,

      employeeDesignation:
        employee?.designation ?? null,

      employeeInitials: employee?.name
        ? getInitials(employeeName)
        : null,

      employeeAvatar:
        employee?.profile_image ?? null,

      employeeProfileImage:
        employee?.profile_image ?? null,

      priority: task.priority,

      // Individual employee assignment
      status: assignment?.status ?? "TODO",
      progress: assignment?.progress ?? 0,
      completedAt: assignment?.completed_at ?? null,

      // Parent task aggregate
      parentStatus: task.status,
      parentProgress: task.progress ?? 0,

      startDate: task.start_date,
      dueDate: task.due_date,

      estimatedHours: task.estimated_hours,

      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }

  return {
    ...task,

    taskCode: task.taskCode ?? null,

    employeeName:
      task.employeeName ?? "Unassigned",

    employeeAvatar:
      task.employeeAvatar ??
      task.employeeProfileImage ??
      null,

    progress: clampProgress(task.progress),
  };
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
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "EM"
  );
}

function clampProgress(
  value?: number | null
): number {

  const numericValue = Number(value ?? 0);

  if (Number.isNaN(numericValue)) {
    return 0;
  }

  return Math.min(100, Math.max(0, numericValue));
}

function getPriorityLabel(
  priority: TaskPriority
): string {

  const labels: Record<TaskPriority, string> = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    URGENT: "Urgent",
  };

  return labels[priority];
}

function getPriorityClass(
  priority: TaskPriority
): string {

  const classes: Record<TaskPriority, string> = {
    LOW: "bg-emerald-50 text-emerald-600",
    MEDIUM: "bg-blue-50 text-blue-600",
    HIGH: "bg-orange-50 text-orange-600",
    URGENT: "bg-red-50 text-red-600",
  };

  return classes[priority];
}

function formatDate(value: string): string {

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string): string {

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatEstimatedHours(
  value?: string | number | null
): string {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "Not set";
  }

  return `${value} hrs`;
}