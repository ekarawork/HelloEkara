
"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  StickyNote,
  ChevronLeft,
  ChevronRight,
  Clock3,
  UserRound,
  RefreshCw,
} from "lucide-react";

import { AnimatePresence, motion } from "framer-motion";

import type { SharedNote } from "@/src/types/common/sharedNote.types";

/* =========================================================
   PROPS
========================================================= */

interface TodaySharedNotesProps {
  notes: SharedNote[];
  isLoading?: boolean;
}

/* =========================================================
   HELPERS
========================================================= */

const isToday = (dateValue: string) => {
  const date = new Date(dateValue);
  const today = new Date();

  return (
    !Number.isNaN(date.getTime()) &&
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
};

const formatTime = (dateValue: string) => {
  return new Date(dateValue).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getCreatorName = (note: SharedNote) => {
  const firstName = note.creator?.first_name || "";
  const lastName = note.creator?.last_name || "";

  return `${firstName} ${lastName}`.trim() || "Team Member";
};

/* =========================================================
   PRIORITY CONFIG
========================================================= */

const priorityConfig = {
  HIGH: {
    label: "High Priority",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
  },
  MEDIUM: {
    label: "Medium Priority",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
  },
  LOW: {
    label: "Low Priority",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
};

/* =========================================================
   COMPONENT
========================================================= */

export default function TodaySharedNotes({
  notes,
  isLoading = false,
}: TodaySharedNotesProps) {

  const [activeIndex, setActiveIndex] = useState(0);

  /* =======================================================
     TODAY NOTES
  ======================================================= */

  const todayNotes = useMemo(() => {
    return notes
      .filter((note) => isToday(note.createdAt))
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [notes]);

  /* =======================================================
     RESET ACTIVE INDEX
  ======================================================= */

  useEffect(() => {
    setActiveIndex(0);
  }, [todayNotes.length]);

  /* =======================================================
     AUTO ROTATE EVERY 4 SECONDS
  ======================================================= */

  useEffect(() => {
    if (todayNotes.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((previousIndex) =>
        (previousIndex + 1) % todayNotes.length
      );
    }, 4000);

    return () => clearInterval(interval);
  }, [todayNotes.length]);

  /* =======================================================
     MANUAL NAVIGATION
  ======================================================= */

  const handlePrevious = () => {
    setActiveIndex((previousIndex) =>
      (previousIndex - 1 + todayNotes.length) % todayNotes.length
    );
  };

  const handleNext = () => {
    setActiveIndex((previousIndex) =>
      (previousIndex + 1) % todayNotes.length
    );
  };

  /* =======================================================
     ACTIVE NOTE
  ======================================================= */

  const activeNote = todayNotes[activeIndex];

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <div className="w-full rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 animate-pulse items-center justify-center rounded-xl bg-indigo-50" />

          <div className="flex-1 space-y-2">
            <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
          </div>

        </div>

      </div>
    );
  }

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (todayNotes.length === 0) {
    return (
      <div className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-indigo-200 bg-white px-4 py-4 shadow-sm sm:px-5">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
          <StickyNote size={19} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-800">
            Today&apos;s Shared Notes
          </p>

          <p className="mt-1 text-xs text-slate-500">
            No notes added today. Team updates will appear here.
          </p>
        </div>

      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  const config = priorityConfig[activeNote.priority];

  return (
    <section className="relative w-full overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-[0_4px_20px_rgba(46,49,146,0.05)]">

      {/* TOP ACCENT */}

      <div className="absolute left-0 top-0 h-full w-1 bg-[#2E3192]" />

      <div className="px-4 py-4 sm:px-5 sm:py-5">

        {/* HEADER */}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
              <StickyNote size={19} />
            </div>

            <div className="min-w-0">

              <div className="flex flex-wrap items-center gap-2">

                <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                  Today&apos;s Shared Notes
                </h2>

                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-[#2E3192]">
                  {todayNotes.length}
                </span>

              </div>

              <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                Latest updates shared by your team
              </p>

            </div>

          </div>

          {/* ROTATION STATUS */}

          <div className="flex items-center gap-2">

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">

              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />

              Live Updates

            </span>

          </div>

        </div>

        {/* NOTE CONTENT */}

        <div className="min-h-[105px] rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 sm:p-4">

          <AnimatePresence mode="wait">

            <motion.div
              key={activeNote.uuid}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >

              {/* PRIORITY AND TIME */}

              <div className="flex flex-wrap items-center justify-between gap-2">

                <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-bold ${config.className}`}>

                  <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} />

                  {config.label}

                </span>

                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                  <Clock3 size={12} />
                  {formatTime(activeNote.createdAt)}
                </span>

              </div>

              {/* TITLE */}

              <h3 className="break-words text-sm font-bold text-slate-800 sm:text-base">
                {activeNote.title}
              </h3>

              {/* DESCRIPTION */}

              <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-600 sm:text-sm">
                {activeNote.description}
              </p>

              {/* CREATOR */}

              <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3">

                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[10px] font-bold text-[#2E3192]">
                  {getCreatorName(activeNote)
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="min-w-0">

                  <p className="truncate text-[11px] font-semibold text-slate-700">
                    {getCreatorName(activeNote)}
                  </p>

                  <p className="text-[9px] text-slate-400">
                    Posted by {activeNote.creator?.role?.replace("_", " ") || "Team Member"}
                  </p>

                </div>

                <div className="ml-auto flex items-center gap-1.5">

                  <UserRound size={13} className="text-slate-400" />

                  <span className="text-[10px] text-slate-400">
                    Team Note
                  </span>

                </div>

              </div>

            </motion.div>

          </AnimatePresence>

        </div>

        {/* FOOTER / NAVIGATION */}

        <div className="mt-3 flex items-center justify-between gap-3">

          <div className="flex items-center gap-1.5">

            {todayNotes.map((note, index) => (
              <button
                key={note.uuid}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show note ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  index === activeIndex
                    ? "w-6 bg-[#2E3192]"
                    : "w-1.5 bg-slate-300 hover:bg-indigo-300"
                }`}
              />
            ))}

          </div>

          <div className="flex items-center gap-2">

            <span className="text-[10px] font-medium tabular-nums text-slate-400">
              {activeIndex + 1} / {todayNotes.length}
            </span>

            {todayNotes.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevious}
                  aria-label="Previous note"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronLeft size={15} />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next note"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronRight size={15} />
                </button>
              </>
            )}

          </div>

        </div>

      </div>

    </section>
  );
}
