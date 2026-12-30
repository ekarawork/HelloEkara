
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { Poppins } from "next/font/google";

import {
  RotateCcw,
  Trash2,
  X,
  UsersRound,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";

import useTeams from "@/src/hooks/admin/useTeams";

import TeamsHeader from "./TeamsHeader";
import TeamsTable from "./TeamsTable";
import TeamForm from "./TeamForm";
import TeamDeleteModal from "./TeamDeleteModal";
import TeamsSkeleton from "./TeamsSkeleton";

import type {
  CreateTeamPayload,
  Team,
  TeamListQuery,
  TeamStatus,
  UpdateTeamPayload,
} from "@/src/types/admin/team.types";

/* ========================= FONT ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* ========================= TYPES ========================= */

type TeamFormPayload = CreateTeamPayload | UpdateTeamPayload;

type TeamListResult = {
  rows?: Team[];
  teams?: Team[];
  count?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
};

/* ========================= COMPONENT ========================= */

export default function TeamsPage() {
  const {
    isLoading,
    getTeams,
    createTeam,
    updateTeam,
    updateTeamStatus,
    deleteTeam,
    getTrashTeams,
    restoreTeam,
    forceDeleteTeam,
  } = useTeams();

  /* ========================= STATES ========================= */

  const [teams, setTeams] = useState<Team[]>([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  /* ========================= TRASH STATES ========================= */

  const [trashTeams, setTrashTeams] = useState<Team[]>([]);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isTrashLoading, setIsTrashLoading] = useState(false);

  /* ========================= TRASH PAGINATION ========================= */

  const [trashCurrentPage, setTrashCurrentPage] = useState(1);
  const [trashPageSize] = useState(10);

  const [trashTotalPages, setTrashTotalPages] = useState(1);
  const [trashTotalCount, setTrashTotalCount] = useState(0);

  /* ========================= FETCH TEAMS ========================= */

  const fetchTeams = useCallback(async () => {
    const query: TeamListQuery = {
      page,
      limit,
      search: search.trim(),
      ...(filter !== "All" && {
        status: filter as TeamStatus,
      }),
    };

    const response = await getTeams(query);

    if (!response) {
      return;
    }

    const result = response as TeamListResult;

    setTeams(result.rows ?? result.teams ?? []);
    setTotalCount(result.count ?? 0);
    setTotalPages(result.totalPages ?? 1);
  }, [getTeams, page, limit, search, filter]);

  /* ========================= LOAD TRASH TEAMS ========================= */

  const loadTrashTeams = useCallback(
    async (page: number) => {
      setIsTrashLoading(true);

      try {
        const data = await getTrashTeams({
          page,
          limit: trashPageSize,
        });

        if (data) {
          const result = data as TeamListResult;

          setTrashTeams(result.rows ?? result.teams ?? []);
          setTrashTotalPages(result.totalPages ?? 1);
          setTrashTotalCount(result.count ?? 0);
        }
      } finally {
        setIsTrashLoading(false);
      }
    },
    [getTrashTeams, trashPageSize]
  );

  /* ========================= VIEW TRASH ========================= */

  const handleViewTrash = useCallback(() => {
    setTrashCurrentPage(1);
    setIsTrashOpen(true);
  }, []);

  /* ========================= TRASH LOAD EFFECT ========================= */

  useEffect(() => {
    if (!isTrashOpen) {
      return;
    }

    loadTrashTeams(trashCurrentPage);
  }, [
    isTrashOpen,
    trashCurrentPage,
    loadTrashTeams,
  ]);

  /* ========================= RESTORE TEAM ========================= */

  const handleRestoreTeam = useCallback(
    async (team: Team) => {
      if (!team.uuid) {
        return;
      }

      const restoredTeam = await restoreTeam(team.uuid);

      if (!restoredTeam) {
        return;
      }

      await fetchTeams();

      if (
        trashTeams.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((previous) => previous - 1);
        return;
      }

      await loadTrashTeams(trashCurrentPage);
    },
    [
      restoreTeam,
      fetchTeams,
      trashTeams.length,
      trashCurrentPage,
      loadTrashTeams,
    ]
  );

  /* ========================= PERMANENT DELETE TEAM ========================= */

  const handleForceDeleteTeam = useCallback(
    async (team: Team) => {
      if (!team.uuid) {
        return;
      }

      const deleted = await forceDeleteTeam(team.uuid);

      if (!deleted) {
        return;
      }

      if (
        trashTeams.length === 1 &&
        trashCurrentPage > 1
      ) {
        setTrashCurrentPage((previous) => previous - 1);
        return;
      }

      await loadTrashTeams(trashCurrentPage);
    },
    [
      forceDeleteTeam,
      trashTeams.length,
      trashCurrentPage,
      loadTrashTeams,
    ]
  );

  /* ========================= LOAD TEAMS ========================= */

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  /* ========================= SEARCH ========================= */

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  /* ========================= FILTER ========================= */

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setPage(1);
  };

  /* ========================= ADD TEAM ========================= */

  const handleAddTeam = () => {
    setSelectedTeam(null);
    setIsFormOpen(true);
  };

  /* ========================= EDIT TEAM ========================= */

  const handleEditTeam = (team: Team) => {
    setSelectedTeam(team);
    setIsFormOpen(true);
  };

  /* ========================= CLOSE FORM ========================= */

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedTeam(null);
  };

  /* ========================= SUBMIT TEAM FORM ========================= */

  const handleSubmitTeam = async (payload: TeamFormPayload) => {
    let result: Team | null = null;

    if (selectedTeam) {
      result = await updateTeam(
        selectedTeam.uuid,
        payload as UpdateTeamPayload
      );
    } else {
      result = await createTeam(payload as CreateTeamPayload);
    }

    if (result) {
      handleCloseForm();
      await fetchTeams();
    }
  };

  /* ========================= UPDATE TEAM STATUS ========================= */

  const handleStatusChange = async (
    team: Team,
    status: TeamStatus
  ) => {
    const updatedTeam = await updateTeamStatus(
      team.uuid,
      { status }
    );

    if (updatedTeam) {
      await fetchTeams();
    }
  };

  /* ========================= OPEN DELETE MODAL ========================= */

  const handleDeleteTeam = (team: Team) => {
    setTeamToDelete(team);
    setIsDeleteModalOpen(true);
  };

  /* ========================= CLOSE DELETE MODAL ========================= */

  const handleCloseDeleteModal = () => {
    if (isDeleting) {
      return;
    }

    setIsDeleteModalOpen(false);
    setTeamToDelete(null);
  };

  /* ========================= CONFIRM DELETE ========================= */

  const handleConfirmDelete = async () => {
    if (!teamToDelete || isDeleting) {
      return;
    }

    setIsDeleting(true);

    try {
      const success = await deleteTeam(teamToDelete.uuid);

      if (success) {
        setIsDeleteModalOpen(false);
        setTeamToDelete(null);

        if (teams.length === 1 && page > 1) {
          setPage((previous) => previous - 1);
        } else {
          await fetchTeams();
        }
      }
    } finally {
      setIsDeleting(false);
    }
  };

  /* ========================= MAIN PAGINATION ========================= */

  const handlePreviousPage = () => {
    setPage((previous) => Math.max(1, previous - 1));
  };

  const handleNextPage = () => {
    setPage((previous) => Math.min(totalPages, previous + 1));
  };

  /* ========================= DISPLAY COUNTS ========================= */

  const startCount =
    totalCount === 0 ? 0 : (page - 1) * limit + 1;

  const endCount = Math.min(page * limit, totalCount);

  /* ========================= RENDER ========================= */

  return (
    <section className={`${poppins.className} w-full space-y-4`}>

      {/* ========================= HEADER ========================= */}

      <TeamsHeader
        search={search}
        filter={filter}
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
        onAddTeam={handleAddTeam}
        onViewTrash={handleViewTrash}
      />

      {/* ========================= TEAM CONTENT ========================= */}

      {isLoading && teams.length === 0 ? (
        <TeamsSkeleton />
      ) : (
        <TeamsTable
          teams={teams}
          onEdit={handleEditTeam}
          onDelete={handleDeleteTeam}
          onStatusChange={handleStatusChange}
          onMembersAdded={fetchTeams}
        />
      )}

      {/* ========================= MAIN PAGINATION ========================= */}

      {teams.length > 0 && (
        <div className="rounded-2xl border border-[#E7E5ED] bg-white px-4 py-3 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            {/* Showing Count */}

            <p className="text-[11px] font-medium text-[#777985]">
              Showing{" "}
              <span className="font-semibold text-[#2E3192]">
                {startCount}
              </span>
              {" "}to{" "}
              <span className="font-semibold text-[#2E3192]">
                {endCount}
              </span>
              {" "}of{" "}
              <span className="font-semibold text-[#2E3192]">
                {totalCount}
              </span>
              {" "}teams
            </p>

            {/* Pagination Controls */}

            <div className="flex items-center justify-between gap-2 sm:justify-end">

              <button
                type="button"
                onClick={handlePreviousPage}
                disabled={page <= 1 || isLoading}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E7E5ED] bg-white px-3 text-[10px] font-semibold text-slate-600 transition hover:border-[#C9C9F0] hover:bg-[#F5F5FF] hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <div className="flex h-9 min-w-[76px] items-center justify-center rounded-lg bg-[#F0F0FF] px-3 text-[11px] font-semibold text-[#2E3192]">
                {page}
                <span className="mx-1.5 text-[#9A99C5]">/</span>
                {totalPages}
              </div>

              <button
                type="button"
                onClick={handleNextPage}
                disabled={page >= totalPages || isLoading}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E7E5ED] bg-white px-3 text-[10px] font-semibold text-slate-600 transition hover:border-[#C9C9F0] hover:bg-[#F5F5FF] hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================= TEAM FORM ========================= */}

      <TeamForm
        isOpen={isFormOpen}
        team={selectedTeam}
        onClose={handleCloseForm}
        onSubmit={handleSubmitTeam}
        isSubmitting={isLoading}
      />

      {/* ========================= TEAM DELETE MODAL ========================= */}

      <TeamDeleteModal
        isOpen={isDeleteModalOpen}
        team={teamToDelete}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      {/* ========================= DELETED TEAMS MODAL ========================= */}

      <div
        className={`fixed inset-0 z-[100] transition-all duration-300 ${
          isTrashOpen
            ? "visible"
            : "invisible pointer-events-none"
        }`}
        aria-hidden={!isTrashOpen}
      >
        {/* Backdrop */}

        <div
          onClick={() => setIsTrashOpen(false)}
          className={`absolute inset-0 bg-slate-950/45 backdrop-blur-[2px] transition-opacity duration-300 ${
            isTrashOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Modal Wrapper */}

        <div className="absolute inset-0 flex items-center justify-center overflow-y-auto p-3 sm:p-5">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-trash-title"
            className={`relative flex max-h-[calc(100dvh-24px)] w-full max-w-[650px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.22)] transition-all duration-300 sm:max-h-[calc(100dvh-40px)] ${
              isTrashOpen
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-3 scale-[0.98] opacity-0"
            }`}
          >

            {/* Gradient Accent */}

            <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-[#2E3192] via-[#6260D9] to-[#9B8AFB]" />

            {/* ========================= TRASH HEADER ========================= */}

            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF] text-[#2E3192]">
                  <Trash2 size={19} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <h2
                    id="team-trash-title"
                    className="text-sm font-bold text-slate-900"
                  >
                    Deleted Teams
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Restore deleted teams or permanently remove them.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsTrashOpen(false)}
                aria-label="Close trash"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={17} />
              </button>
            </div>

            {/* ========================= TRASH SUMMARY ========================= */}

            <div className="shrink-0 px-5 pt-4 sm:px-6">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E5ED] bg-[#F8F8FF] px-4 py-3">

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                    <UsersRound size={15} />
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold text-slate-700">
                      Deleted Teams
                    </p>

                    <p className="mt-0.5 text-[9px] text-slate-400">
                      Teams currently in trash
                    </p>
                  </div>
                </div>

                <span className="rounded-lg bg-white px-3 py-1.5 text-[11px] font-bold text-[#2E3192] shadow-sm">
                  {trashTotalCount}
                </span>
              </div>
            </div>

            {/* ========================= TRASH CONTENT ========================= */}

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">

              {isTrashLoading ? (
                /* Loading Skeleton */

                <div className="space-y-3">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="flex animate-pulse items-center gap-3 rounded-xl border border-slate-100 p-3"
                    >
                      <div className="h-11 w-11 rounded-xl bg-slate-100" />

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="h-3 w-36 rounded bg-slate-100" />
                        <div className="h-2.5 w-52 max-w-full rounded bg-slate-100" />
                      </div>

                      <div className="flex gap-2">
                        <div className="h-8 w-8 rounded-lg bg-slate-100" />
                        <div className="h-8 w-8 rounded-lg bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : trashTeams.length === 0 ? (
                /* Empty State */

                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-5 py-12 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F0FF] text-[#2E3192]">
                    <Trash2 size={24} strokeWidth={1.7} />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-slate-700">
                    Trash is empty
                  </p>

                  <p className="mt-1 text-[10px] text-slate-400">
                    No deleted teams found. Deleted teams will appear here.
                  </p>
                </div>
              ) : (
                /* Deleted Team Cards */

                <div className="space-y-2.5">
                  {trashTeams.map((team) => (
                    <div
                      key={team.uuid}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E5ED] bg-white p-3 transition-all hover:border-[#D2D1F3] hover:bg-[#FCFCFF] sm:px-4"
                    >
                      {/* Team Information */}

                      <div className="flex min-w-0 items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF] text-xs font-bold text-[#2E3192]">
                          {team.name
                            .trim()
                            .split(/\s+/)
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((word) => word[0])
                            .join("")
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800">
                            {team.name}
                          </p>

                          <p className="mt-1 truncate text-[10px] text-slate-400">
                            {team.description || "No description added"}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}

                      <div className="flex shrink-0 items-center gap-1.5">

                        {/* Restore */}

                        <button
                          type="button"
                          onClick={() => handleRestoreTeam(team)}
                          title="Restore team"
                          aria-label={`Restore ${team.name}`}
                          disabled={isTrashLoading}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCDCF0] bg-white text-[#2E3192] transition hover:border-[#B9BAFF] hover:bg-[#F0F0FF] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <RotateCcw
                            size={15}
                            strokeWidth={1.8}
                          />
                        </button>

                        {/* Permanent Delete */}

                        <button
                          type="button"
                          onClick={() => handleForceDeleteTeam(team)}
                          title="Permanently delete"
                          aria-label={`Permanently delete ${team.name}`}
                          disabled={isTrashLoading}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 bg-white text-red-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2
                            size={15}
                            strokeWidth={1.8}
                          />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ========================= TRASH FOOTER ========================= */}

            <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-3 sm:px-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                {/* Count */}

                <p className="text-[10px] font-medium text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-[#2E3192]">
                    {trashTeams.length > 0
                      ? (trashCurrentPage - 1) * trashPageSize + 1
                      : 0}
                  </span>
                  {" "}to{" "}
                  <span className="font-semibold text-[#2E3192]">
                    {Math.min(
                      trashCurrentPage * trashPageSize,
                      trashTotalCount
                    )}
                  </span>
                  {" "}of{" "}
                  <span className="font-semibold text-[#2E3192]">
                    {trashTotalCount}
                  </span>
                  {" "}deleted teams
                </p>

                {/* Trash Pagination */}

                <div className="flex items-center justify-between gap-2 sm:justify-end">

                  <button
                    type="button"
                    onClick={() =>
                      setTrashCurrentPage((previous) =>
                        Math.max(1, previous - 1)
                      )
                    }
                    disabled={
                      trashCurrentPage <= 1 ||
                      isTrashLoading
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={13} />
                    Previous
                  </button>

                  <span className="flex h-8 min-w-[65px] items-center justify-center rounded-lg bg-[#F0F0FF] px-2 text-[10px] font-semibold text-[#2E3192]">
                    {trashCurrentPage}
                    <span className="mx-1 text-[#9A99C5]">/</span>
                    {trashTotalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setTrashCurrentPage((previous) =>
                        Math.min(trashTotalPages, previous + 1)
                      )
                    }
                    disabled={
                      trashCurrentPage >= trashTotalPages ||
                      isTrashLoading
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
