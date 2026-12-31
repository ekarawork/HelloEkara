
"use client";

import { Poppins } from "next/font/google";

import {
  Eye,
  CalendarDays,
  Clock3,
  StickyNote,
  Inbox,
  AlertCircle,
  ShieldCheck,
  Users,
} from "lucide-react";

import type {
  SharedNote,
  SharedNotePriority,
} from "@/src/types/common/sharedNote.types";

/* ========================= Font ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/* ========================= Props ========================= */

interface SharedNoteListProps {
  notes: SharedNote[];
  isLoading?: boolean;
  onView: (note: SharedNote) => void;
}

/* ========================= Columns ========================= */

const COLUMNS = [
  {
    priority: "HIGH",
    label: "High Priority",
    Icon: AlertCircle,
    header: "bg-rose-500",
    empty: "No high priority notes",
  },
  {
    priority: "MEDIUM",
    label: "Medium Priority",
    Icon: Clock3,
    header: "bg-amber-500",
    empty: "No medium priority notes",
  },
  {
    priority: "LOW",
    label: "Low Priority",
    Icon: ShieldCheck,
    header: "bg-emerald-500",
    empty: "No low priority notes",
  },
] as const;

/* ========================= Date Formatter ========================= */

const formatDate = (
  date: string | null | undefined
): string => {
  if (!date) return "Not added";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not added";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* ========================= Creator Name ========================= */

const getCreatorName = (
  note: SharedNote
): string => {
  const name = `${note.creator?.first_name || ""} ${
    note.creator?.last_name || ""
  }`.trim();

  return name || "Unknown User";
};

/* ========================= Creator Initials ========================= */

const getCreatorInitials = (
  note: SharedNote
): string => {
  const firstName =
    note.creator?.first_name?.trim() || "";

  const lastName =
    note.creator?.last_name?.trim() || "";

  if (firstName && lastName) {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  }

  const name = firstName || lastName || "User";

  return name.slice(0, 2).toUpperCase();
};

/* ========================= Role Formatter ========================= */

const formatRole = (
  role?: string
): string => {
  if (!role) return "User";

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

/* ========================= Priority Badge ========================= */

function SharedNotePriorityBadge({
  priority,
}: {
  priority: SharedNotePriority;
}) {
  const styles = {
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
  };

  const current = styles[priority];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-1 text-[9px] font-semibold ${current.className}`}
    >
      {current.label}
    </span>
  );
}

/* ========================= Loading Skeleton ========================= */

function SharedNoteBoardSkeleton() {
  return (
    <div
      className={`${poppins.className} grid w-full min-w-0 grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-3`}
    >
      {COLUMNS.map((column) => (
        <div
          key={column.priority}
          className="min-w-0 animate-pulse"
        >
          <div className="h-10 rounded-lg bg-slate-200" />

          <div className="mt-3 space-y-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="h-3 w-20 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-3/4 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />

                <div className="mt-5 h-6 w-20 rounded-full bg-slate-100" />

                <div className="mt-5 border-t border-slate-100 pt-3">
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ========================= Empty State ========================= */

function BoardEmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex min-h-[150px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white/70 px-3 py-6 text-center">
      <StickyNote
        size={22}
        strokeWidth={1.6}
        className="text-slate-300"
      />

      <p className="mt-2 text-[11px] font-medium text-slate-400">
        {message}
      </p>
    </div>
  );
}

/* ========================= Note Card ========================= */

function SharedNoteBoardCard({
  note,
  onView,
}: {
  note: SharedNote;
  onView: (note: SharedNote) => void;
}) {
  const creatorName = getCreatorName(note);
  const creatorInitials = getCreatorInitials(note);

  return (
    <div className="group relative min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_8px_20px_rgba(15,23,42,0.07)]">

      {/* Note Header */}

      <div className="flex items-start justify-between gap-2">

        <div className="flex min-w-0 items-start gap-2">

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F0FF]">
            <StickyNote
              size={16}
              className="text-[#2E3192]"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h4
              title={note.title}
              className="line-clamp-2 break-words text-[12px] font-semibold leading-5 text-slate-800"
            >
              {note.title}
            </h4>

            <p className="mt-0.5 text-[9px] font-medium text-slate-400">
              Shared Note
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={() => onView(note)}
          title="View note details"
          aria-label={`View note ${note.title}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-[#F0F0FF] hover:text-[#2E3192]"
        >
          <Eye size={16} strokeWidth={1.8} />
        </button>

      </div>

      {/* Description */}

      <p
        title={note.description || ""}
        className="mt-3 line-clamp-3 min-h-[51px] break-words text-[10px] leading-[17px] text-slate-400"
      >
        {note.description || "No description provided"}
      </p>

      {/* Creator */}

      <div className="mt-3 flex min-w-0 items-center gap-2 border-t border-slate-100 pt-3">

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[9px] font-bold text-slate-700">
          {creatorInitials}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-semibold text-slate-700">
            {creatorName}
          </p>

          <p className="mt-0.5 truncate text-[9px] text-slate-400">
            {formatRole(note.creator?.role)}
          </p>
        </div>

      </div>

      {/* Created Date */}

      <div className="mt-3 rounded-lg bg-slate-50 px-2 py-2">

        <div className="flex items-center gap-1 text-slate-400">
          <CalendarDays size={11} />

          <span className="text-[9px] font-semibold">
            Created Date
          </span>
        </div>

        <p className="mt-1 truncate text-[10px] font-medium text-slate-600">
          {formatDate(note.createdAt)}
        </p>

      </div>

      {/* Priority */}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

        <SharedNotePriorityBadge
          priority={note.priority}
        />

        <span className="text-[9px] font-medium text-slate-400">
          Shared
        </span>

      </div>

    </div>
  );
}

/* ========================= Main Component ========================= */

export default function SharedNoteList({
  notes,
  isLoading = false,
  onView,
}: SharedNoteListProps) {

  /* ========================= Group Notes ========================= */

  const groupedNotes = COLUMNS.reduce(
    (groups, column) => {
      groups[column.priority] = notes.filter(
        (note) => note.priority === column.priority
      );

      return groups;
    },
    {} as Record<string, SharedNote[]>
  );

  /* ========================= Loading ========================= */

  if (isLoading) {
    return (
      <section className="mt-4 w-full">
        <SharedNoteBoardSkeleton />
      </section>
    );
  }

  /* ========================= Empty ========================= */

  if (notes.length === 0) {
    return (
      <section className={`${poppins.className} mt-4 w-full`}>
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-[0_4px_20px_rgba(15,23,42,0.03)]">

          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <Inbox
              size={25}
              className="text-slate-400"
            />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-slate-800">
            No Shared Notes Found
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Try changing your search or filters.
          </p>

        </div>
      </section>
    );
  }

  /* ========================= Render ========================= */

  return (
    <section className={`${poppins.className} mt-4 w-full min-w-0`}>

      {/* Board Header */}

      <div className="mb-3 flex items-center justify-between gap-3">

        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Shared Notes Board
          </h2>

          <p className="mt-0.5 text-[10px] text-slate-400">
            Shared notes grouped by priority
          </p>
        </div>

        <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500">
          {notes.length} notes shown
        </span>

      </div>

      {/* Priority Columns */}

      <div className="grid w-full min-w-0 grid-cols-1 items-start gap-3 pb-4 sm:grid-cols-2 lg:grid-cols-3">

        {COLUMNS.map((column) => {
          const Icon = column.Icon;

          const columnNotes =
            groupedNotes[column.priority] || [];

          return (
            <section
              key={column.priority}
              className="relative w-full min-w-0 overflow-visible rounded-xl border border-slate-200 bg-slate-50/80"
            >

              {/* Column Header */}

              <div
                className={`flex min-h-10 items-center justify-between gap-2 rounded-t-xl px-3 py-2.5 text-white ${column.header}`}
              >

                <div className="flex min-w-0 items-center gap-2">

                  <Icon
                    size={14}
                    strokeWidth={2.3}
                  />

                  <h3 className="truncate text-[11px] font-semibold">
                    {column.label}
                  </h3>

                  <span className="rounded bg-white/20 px-1.5 py-0.5 text-[9px] font-bold tabular-nums">
                    {columnNotes.length}
                  </span>

                </div>

              </div>

              {/* Column Notes */}

              <div className="min-h-[180px] space-y-3 p-2">

                {columnNotes.length === 0 ? (
                  <BoardEmptyState
                    message={column.empty}
                  />
                ) : (
                  columnNotes.map((note) => (
                    <div
                      key={note.uuid}
                      className="relative z-0 min-w-0 transition duration-200 hover:z-10"
                    >
                      <SharedNoteBoardCard
                        note={note}
                        onView={onView}
                      />
                    </div>
                  ))
                )}

              </div>

            </section>
          );
        })}

      </div>

    </section>
  );
}
