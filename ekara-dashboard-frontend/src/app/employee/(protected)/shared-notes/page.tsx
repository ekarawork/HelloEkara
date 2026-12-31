
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  RefreshCw,
  StickyNote,
  FileText,
  AlertCircle,
  Clock3,
  CheckCircle2,
  Plus,
} from "lucide-react";

import type { ReactNode } from "react";

import {
  motion,
  type Variants,
} from "framer-motion";

import { Poppins } from "next/font/google";

/* =========================================================
   COMPONENTS
========================================================= */

import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";

import SharedNoteFilters from "@/src/components/employee/sharednote/sharednoteFilters";

import SharedNoteList from "@/src/components/employee/sharednote/sharedNoteList";

import SharedNoteDetails from "@/src/components/employee/sharednote/sharednoteDetails";

import SharedNotePagination from "@/src/components/employee/sharednote/sharednotePagination";

import SharedNoteFormModal from "@/src/components/employee/sharednote/sharedNoteFormModal";

/* =========================================================
   HOOK
========================================================= */

import useSharedNote from "@/src/hooks/common/useSharedNote";

/* =========================================================
   TYPES
========================================================= */

import type {
  SharedNote,
  SharedNotePriority,
} from "@/src/types/common/sharedNote.types";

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

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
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

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -10,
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
   PAGE
========================================================= */

export default function EmployeeSharedNotesPage() {

  /* =======================================================
     NOTES STATE
  ======================================================= */

  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize] = useState(9);

  const [hasLoadedNotes, setHasLoadedNotes] =
    useState(false);

  /* =======================================================
     FILTER STATES
  ======================================================= */

  const [search, setSearch] = useState("");

  const [priority, setPriority] = useState<
    SharedNotePriority | "ALL"
  >("ALL");

  /* =======================================================
     NOTE DETAILS & CREATE MODAL
  ======================================================= */

  const [selectedNote, setSelectedNote] =
    useState<SharedNote | null>(null);

  const [isNoteDetailsOpen, setIsNoteDetailsOpen] =
    useState(false);

  const [isCreateNoteOpen, setIsCreateNoteOpen] =
    useState(false);

  /* =======================================================
     SHARED NOTE HOOK
  ======================================================= */

  const {
    notes,
    counts,
    getAllSharedNotes,
    createSharedNote,
    isLoading,
    isSubmitting,
    error,
    clearError,
  } = useSharedNote();

  /* =======================================================
     LOAD NOTES
  ======================================================= */

  const loadNotes = useCallback(async () => {
    await getAllSharedNotes(
      priority === "ALL"
        ? {}
        : { priority }
    );

    setCurrentPage(1);
    setHasLoadedNotes(true);
  }, [
    getAllSharedNotes,
    priority,
  ]);

  /* =======================================================
     INITIAL NOTES LOAD
  ======================================================= */

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  /* =======================================================
     SEARCH & FILTER NOTES
  ======================================================= */

  const filteredNotes = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return notes.filter((note) => {

      const creatorName = `${
        note.creator?.first_name || ""
      } ${
        note.creator?.last_name || ""
      }`.toLowerCase();

      const matchesSearch =
        !searchValue ||
        note.title.toLowerCase().includes(searchValue) ||
        (note.description || "")
          .toLowerCase()
          .includes(searchValue) ||
        creatorName.includes(searchValue);

      const matchesPriority =
        priority === "ALL" ||
        note.priority === priority;

      return matchesSearch && matchesPriority;
    });

  }, [
    notes,
    search,
    priority,
  ]);

  /* =======================================================
     PAGINATION
  ======================================================= */

  const totalCount = filteredNotes.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalCount / pageSize)
  );

  const paginatedNotes = useMemo(() => {

    const startIndex =
      (currentPage - 1) * pageSize;

    return filteredNotes.slice(
      startIndex,
      startIndex + pageSize
    );

  }, [
    filteredNotes,
    currentPage,
    pageSize,
  ]);

  /* =======================================================
     FILTER CHANGE
  ======================================================= */

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      setCurrentPage(1);
    },
    []
  );

  const handlePriorityChange = useCallback(
    (value: SharedNotePriority | "ALL") => {
      setPriority(value);
      setCurrentPage(1);
    },
    []
  );

  /* =======================================================
     RESET FILTERS
  ======================================================= */

  const handleResetFilters = useCallback(() => {
    setSearch("");
    setPriority("ALL");
    setCurrentPage(1);
  }, []);

  /* =======================================================
     CREATE NOTE
  ======================================================= */

  const handleCreateNote = useCallback(
    async (payload: {
      title: string;
      description: string;
      priority: SharedNotePriority;
    }) => {

      const success = await createSharedNote(payload);

      if (success) {
        setIsCreateNoteOpen(false);
        setCurrentPage(1);
      }

      return success;
    },
    [createSharedNote]
  );

  /* =======================================================
     CLOSE CREATE MODAL
  ======================================================= */

  const handleCloseCreateNote = useCallback(() => {
    setIsCreateNoteOpen(false);
  }, []);

  /* =======================================================
     VIEW NOTE
  ======================================================= */

  const handleViewNote = useCallback(
    (note: SharedNote) => {
      clearError();

      setSelectedNote(note);
      setIsNoteDetailsOpen(true);
    },
    [clearError]
  );

  /* =======================================================
     CLOSE NOTE DETAILS
  ======================================================= */

  const handleCloseNoteDetails = useCallback(() => {
    setIsNoteDetailsOpen(false);
    setSelectedNote(null);
  }, []);

  /* =======================================================
     REFRESH NOTES
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    clearError();

    await loadNotes();
  }, [
    clearError,
    loadNotes,
  ]);

  /* =======================================================
     INITIAL LOADING
  ======================================================= */

  const showInitialLoading =
    !hasLoadedNotes && isLoading;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute
      allowedRoles={["EMPLOYEE"]}
    >

      <div
        className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}
      >

        {/* =================================================
            NAVBAR
        ================================================= */}

        <EmployeeNavbar />

        {/* =================================================
            MAIN CONTENT WRAPPER
        ================================================= */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-3 py-4 sm:px-4 lg:px-5 lg:py-5"
          >

            {/* DECORATIVE BACKGROUND */}

            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-50/70 blur-2xl" />

            <div className="pointer-events-none absolute -bottom-16 right-1/3 h-32 w-32 rounded-full bg-blue-50/60 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <StickyNote
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">

                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Shared Notes
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Create and view important notes shared between admins and employees.
                  </p>

                </div>

              </div>

              {/* HEADER ACTIONS */}

              <div className="flex shrink-0 items-center gap-2">

                {/* ADD NOTE */}

                <button
                  type="button"
                  onClick={() => {
                    clearError();
                    setIsCreateNoteOpen(true);
                  }}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-4 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#252879] hover:shadow-md active:scale-95 sm:text-sm"
                >
                  <Plus
                    size={16}
                    strokeWidth={2.2}
                  />

                  Add Note
                </button>

                {/* REFRESH */}

                <button
                  type="button"
                  onClick={() => {
                    void handleRefresh();
                  }}
                  disabled={isLoading}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >

                  <RefreshCw
                    size={15}
                    strokeWidth={2}
                    className={
                      isLoading
                        ? "animate-spin"
                        : ""
                    }
                  />

                  <span>
                    {isLoading
                      ? "Refreshing..."
                      : "Refresh"}
                  </span>

                </button>

              </div>

            </div>

          </motion.header>

          {/* =================================================
              ERROR MESSAGE
          ================================================= */}

          {error && (

            <motion.section
              initial={{
                opacity: 0,
                y: -10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              className="w-full px-3 pt-3 sm:px-4 lg:px-5"
            >

              <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

                <div className="flex min-w-0 items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">
                    <AlertCircle size={17} />
                  </div>

                  <div className="min-w-0">

                    <p className="text-xs font-bold text-red-700 sm:text-sm">
                      Failed to load shared notes
                    </p>

                    <p className="mt-1 break-words text-xs leading-5 text-red-600 sm:text-sm">
                      {error}
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={() => {
                    void handleRefresh();
                  }}
                  disabled={isLoading}
                  className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >

                  <RefreshCw
                    size={14}
                    strokeWidth={1.8}
                    className={
                      isLoading
                        ? "animate-spin"
                        : ""
                    }
                  />

                  Try Again

                </button>

              </div>

            </motion.section>

          )}

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full min-w-0 space-y-3 lg:space-y-4"
            >

              {/* =================================================
                  SHARED NOTE STATS
              ================================================= */}

              <motion.section
                variants={itemVariants}
                className="grid w-full min-w-0 grid-cols-2 gap-3 lg:grid-cols-4"
              >

                {/* ALL NOTES */}

                <SharedNoteStatCard
                  title="Total Notes"
                  count={counts.all}
                  icon={<FileText size={18} />}
                  iconClass="bg-indigo-50 text-[#2E3192]"
                  isLoading={showInitialLoading}
                />

                {/* HIGH PRIORITY */}

                <SharedNoteStatCard
                  title="High Priority"
                  count={counts.HIGH}
                  icon={<AlertCircle size={18} />}
                  iconClass="bg-rose-50 text-rose-600"
                  isLoading={showInitialLoading}
                />

                {/* MEDIUM PRIORITY */}

                <SharedNoteStatCard
                  title="Medium Priority"
                  count={counts.MEDIUM}
                  icon={<Clock3 size={18} />}
                  iconClass="bg-amber-50 text-amber-600"
                  isLoading={showInitialLoading}
                />

                {/* LOW PRIORITY */}

                <SharedNoteStatCard
                  title="Low Priority"
                  count={counts.LOW}
                  icon={<CheckCircle2 size={18} />}
                  iconClass="bg-emerald-50 text-emerald-600"
                  isLoading={showInitialLoading}
                />

              </motion.section>

              {/* =================================================
                  SHARED NOTE FILTERS
              ================================================= */}

              <motion.section
                variants={itemVariants}
                className="w-full min-w-0"
              >

                <SharedNoteFilters
                  search={search}
                  priority={priority}
                  onSearchChange={handleSearchChange}
                  onPriorityChange={handlePriorityChange}
                  onReset={handleResetFilters}
                />

              </motion.section>

              {/* =================================================
                  INITIAL LOADING
              ================================================= */}

              {showInitialLoading && (

                <motion.div
                  variants={itemVariants}
                  className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-4 py-12 shadow-[0_4px_20px_rgba(15,23,42,0.025)]"
                >

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">

                    <RefreshCw
                      size={21}
                      className="animate-spin"
                    />

                  </div>

                  <p className="mt-4 text-sm font-semibold text-slate-700">
                    Loading shared notes...
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Please wait while we fetch the latest notes.
                  </p>

                </motion.div>

              )}

              {/* =================================================
                  SHARED NOTE LIST
              ================================================= */}

              {hasLoadedNotes && (

                <motion.section
                  variants={itemVariants}
                  className="w-full min-w-0"
                >

                  <SharedNoteList
                    notes={paginatedNotes}
                    isLoading={isLoading}
                    onView={handleViewNote}
                  />

                </motion.section>

              )}

              {/* =================================================
                  SHARED NOTE PAGINATION
              ================================================= */}

              {hasLoadedNotes && totalPages > 1 && (

                <motion.section
                  variants={itemVariants}
                  className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
                >

                  <SharedNotePagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />

                </motion.section>

              )}

            </motion.div>

          </main>

        </div>

        {/* =================================================
            CREATE NOTE MODAL
        ================================================= */}

        <SharedNoteFormModal
          isOpen={isCreateNoteOpen}
          onClose={handleCloseCreateNote}
          onSubmit={handleCreateNote}
          isSubmitting={isSubmitting}
        />

        {/* =================================================
            NOTE DETAILS MODAL
        ================================================= */}

        <SharedNoteDetails
          note={selectedNote}
          isOpen={isNoteDetailsOpen}
          onClose={handleCloseNoteDetails}
        />

      </div>

    </ProtectedRoute>
  );
}

/* =========================================================
   SHARED NOTE STAT CARD
========================================================= */

function SharedNoteStatCard({
  title,
  count,
  icon,
  iconClass,
  isLoading,
}: {
  title: string;
  count: number;
  icon: ReactNode;
  iconClass: string;
  isLoading?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_3px_12px_rgba(15,23,42,0.025)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-md sm:p-4">

      <div className="flex items-center justify-between gap-2">

        <p className="truncate text-[10px] font-semibold text-slate-500 sm:text-xs">
          {title}
        </p>

        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
        >
          {icon}
        </div>

      </div>

      {isLoading ? (
        <div className="mt-3 h-7 w-12 animate-pulse rounded-md bg-slate-100" />
      ) : (
        <p className="mt-2 text-xl font-bold tabular-nums text-slate-800 sm:text-2xl">
          {count}
        </p>
      )}

      <p className="mt-1 text-[9px] font-medium text-slate-400">
        Shared notes
      </p>

    </div>
  );
}
