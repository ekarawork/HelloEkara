
"use client";

import {
  X,
  FileText,
  User,
  Hash,
  Clock3,
  StickyNote,
  CalendarPlus,
  UserRound,
  ShieldCheck,
  Flag,
  Database,
} from "lucide-react";

import type { ReactNode } from "react";

import { Poppins } from "next/font/google";

import type {
  SharedNote,
} from "@/src/types/common/sharedNote.types";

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

interface SharedNoteDetailsProps {
  note: SharedNote | null;
  isOpen: boolean;
  onClose: () => void;
}

/* =========================================================
   DATE FORMATTER
========================================================= */

const formatDateTime = (
  date: string | null | undefined
): string => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* =========================================================
   ROLE FORMATTER
========================================================= */

const formatRole = (
  role?: string
): string => {
  if (!role) return "Not available";

  switch (role) {
    case "SUPER_ADMIN":
      return "Super Admin";

    case "ADMIN":
      return "Admin";

    case "EMPLOYEE":
      return "Employee";

    default:
      return role.replaceAll("_", " ");
  }
};

/* =========================================================
   PRIORITY CONFIG
========================================================= */

const PRIORITY_CONFIG = {
  HIGH: {
    label: "High Priority",
    className:
      "border-rose-200 bg-rose-50 text-rose-700",
  },
  MEDIUM: {
    label: "Medium Priority",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
  },
  LOW: {
    label: "Low Priority",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
} as const;

/* =========================================================
   PRIORITY BADGE
========================================================= */

function SharedNotePriorityBadge({
  priority,
}: {
  priority: SharedNote["priority"];
}) {
  const config = PRIORITY_CONFIG[priority];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold ${config.className}`}
    >
      <Flag size={11} />
      {config.label}
    </span>
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function SharedNoteDetails({
  note,
  isOpen,
  onClose,
}: SharedNoteDetailsProps) {

  if (!isOpen || !note) {
    return null;
  }

  /* =====================================================
     NOTE DATA
  ===================================================== */

  const creatorName =
    `${note.creator?.first_name || ""} ${
      note.creator?.last_name || ""
    }`.trim() || "Unknown User";

  const creatorRole = formatRole(
    note.creator?.role
  );

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className={`
        ${poppins.className}
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-slate-900/45
        p-2 backdrop-blur-[2px]
        sm:p-5
      `}
      onClick={onClose}
    >

      {/* =====================================================
          MODAL CONTAINER
      ===================================================== */}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-shared-note-details-title"
        className="flex max-h-[calc(100vh-16px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[calc(100vh-40px)]"
        onClick={(event) => event.stopPropagation()}
      >

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">

          <div className="flex min-w-0 items-center gap-2.5">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
              <StickyNote size={18} />
            </div>

            <div className="min-w-0">

              <h2
                id="employee-shared-note-details-title"
                className="text-sm font-bold text-slate-900"
              >
                Shared Note Details
              </h2>

              <p className="mt-0.5 text-[10px] text-slate-500">
                Complete note and creator information
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close note details"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={17} />
          </button>

        </div>

        {/* =====================================================
            CONTENT
        ===================================================== */}

        <div className="task-scroll min-h-0 flex-1 space-y-5 overflow-y-auto p-3 sm:p-5">

          {/* =====================================================
              NOTE PROFILE HEADER
          ===================================================== */}

          <div className="relative w-full min-w-0 overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/60 p-3 sm:p-5">

            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

            <div className="relative flex min-w-0 items-center gap-2.5 sm:gap-3">

              {/* NOTE ICON */}

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-sm font-bold text-[#2E3192] shadow-sm sm:h-14 sm:w-14">
                <StickyNote
                  size={23}
                  strokeWidth={1.8}
                />
              </div>

              {/* NOTE INFORMATION */}

              <div className="min-w-0 flex-1">

                <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
                  {note.title}
                </h3>

                <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">

                  <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                    Created by
                  </span>

                  <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />

                  <span className="text-[10px] font-medium text-[#2E3192]">
                    {creatorName}
                  </span>

                </div>

              </div>

              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm sm:flex">
                <FileText
                  size={19}
                  strokeWidth={1.8}
                />
              </div>

            </div>

            {/* PRIORITY */}

            <div className="relative mt-4 flex flex-wrap items-center gap-2">

              <SharedNotePriorityBadge
                priority={note.priority}
              />

            </div>

          </div>

          {/* =====================================================
              CREATOR INFORMATION
          ===================================================== */}

          <DetailSection
            title="Creator Information"
            icon={<UserRound size={16} />}
          >

            <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

              <DetailItem
                icon={<User size={16} />}
                label="Creator Name"
                value={creatorName}
              />

              <DetailItem
                icon={<ShieldCheck size={16} />}
                label="User Role"
                value={creatorRole}
              />

              <DetailItem
                icon={<Hash size={16} />}
                label="User ID"
                value={
                  note.creator?.id
                    ? String(note.creator.id)
                    : "Not available"
                }
              />

              <DetailItem
                icon={<Hash size={16} />}
                label="User UUID"
                value={
                  note.creator?.uuid || "Not available"
                }
              />

            </div>

          </DetailSection>

          {/* =====================================================
              NOTE INFORMATION
          ===================================================== */}

          <DetailSection
            title="Note Information"
            icon={<Database size={16} />}
          >

            <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

              <DetailItem
                icon={<StickyNote size={16} />}
                label="Note Title"
                value={note.title}
              />

              <DetailItem
                icon={<Flag size={16} />}
                label="Priority"
                value={
                  PRIORITY_CONFIG[note.priority].label
                }
              />

              <DetailItem
                icon={<Hash size={16} />}
                label="Note UUID"
                value={note.uuid}
              />

              <DetailItem
                icon={<Hash size={16} />}
                label="Created By ID"
                value={String(note.created_by)}
              />

            </div>

          </DetailSection>

          {/* =====================================================
              DESCRIPTION
          ===================================================== */}

          <DetailSection
            title="Note Description"
            icon={<FileText size={16} />}
          >

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">

              <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                {note.description || "No description provided."}
              </p>

            </div>

          </DetailSection>

          {/* =====================================================
              RECORD INFORMATION
          ===================================================== */}

          <DetailSection
            title="Record Information"
            icon={<CalendarPlus size={16} />}
          >

            <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

              <DetailItem
                icon={<CalendarPlus size={16} />}
                label="Created At"
                value={formatDateTime(note.createdAt)}
              />

              <DetailItem
                icon={<Clock3 size={16} />}
                label="Last Updated"
                value={formatDateTime(note.updatedAt)}
              />

              <DetailItem
                icon={<UserRound size={16} />}
                label="Created By"
                value={creatorName}
              />

              <DetailItem
                icon={<ShieldCheck size={16} />}
                label="Creator Role"
                value={creatorRole}
              />

            </div>

          </DetailSection>

        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-4 py-3 sm:px-5">

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#2E3192] px-5 text-xs font-semibold text-white transition hover:bg-[#252879]"
          >
            Close
          </button>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="w-full min-w-0 max-w-full">

      <div className="mb-3 flex min-w-0 items-center gap-2">

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <h4 className="min-w-0 break-words text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600">
          {title}
        </h4>

      </div>

      <div className="box-border w-full min-w-0 max-w-full rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_2px_10px_rgba(15,23,42,0.025)] transition-all duration-200 hover:border-indigo-100 sm:p-3">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="group box-border flex w-full min-w-0 max-w-full items-start gap-2 overflow-hidden rounded-xl border border-transparent bg-slate-50/70 px-2.5 py-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/40 sm:gap-3 sm:px-3">

      {icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm transition-colors duration-200 group-hover:border-indigo-100 group-hover:text-[#2E3192]">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-medium text-slate-400">
          {label}
        </p>

        <p
          title={value}
          className="mt-1 break-words text-xs font-semibold leading-5 text-slate-700 [overflow-wrap:anywhere]"
        >
          {value}
        </p>

      </div>

    </div>
  );
}
