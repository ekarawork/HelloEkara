
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RotateCcw,
  Trash2,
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

/* ========================= Types ========================= */

type TeamFormPayload = CreateTeamPayload | UpdateTeamPayload;

type TeamListResult = {
  rows?: Team[];
  teams?: Team[];
  count?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
};

/* ========================= Component ========================= */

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

  /* ========================= States ========================= */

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

  /* ========================= Trash ========================= */

const [trashTeams, setTrashTeams] = useState<Team[]>([]);
const [isTrashOpen, setIsTrashOpen] = useState(false);
const [isTrashLoading, setIsTrashLoading] = useState(false);

/* ========================= Trash Pagination ========================= */

const [trashCurrentPage, setTrashCurrentPage] = useState(1);
const [trashPageSize] = useState(10);

const [trashTotalPages, setTrashTotalPages] = useState(1);
const [trashTotalCount, setTrashTotalCount] = useState(0);

  /* ========================= Fetch Teams ========================= */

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

  /* ========================= Load Trash Teams ========================= */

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

/* ========================= View Trash ========================= */

const handleViewTrash = useCallback(() => {
  setTrashCurrentPage(1);
  setIsTrashOpen(true);
}, []);

/* ========================= Trash Load Effect ========================= */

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

/* ========================= Restore Team ========================= */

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

/* ========================= Permanent Delete Team ========================= */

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

  /* ========================= Load Teams ========================= */

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  /* ========================= Search ========================= */

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  /* ========================= Filter ========================= */

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setPage(1);
  };

  /* ========================= Add Team ========================= */

  const handleAddTeam = () => {
    setSelectedTeam(null);
    setIsFormOpen(true);
  };

  /* ========================= Edit Team ========================= */

  const handleEditTeam = (team: Team) => {
    setSelectedTeam(team);
    setIsFormOpen(true);
  };

  /* ========================= Close Form ========================= */

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedTeam(null);
  };

  /* ========================= Submit Team Form ========================= */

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

  /* ========================= Update Team Status ========================= */

  const handleStatusChange = async (
    team: Team,
    status: TeamStatus
  ) => {
    const updatedTeam = await updateTeamStatus(team.uuid, { status });
    if (updatedTeam) {
      await fetchTeams();
    }
  };

  /* ========================= Open Delete Modal ========================= */

  const handleDeleteTeam = (team: Team) => {
    setTeamToDelete(team);
    setIsDeleteModalOpen(true);
  };

  /* ========================= Close Delete Modal ========================= */

  const handleCloseDeleteModal = () => {
    if (isDeleting) {
      return;
    }
    setIsDeleteModalOpen(false);
    setTeamToDelete(null);
  };

  /* ========================= Confirm Delete ========================= */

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

  /* ========================= Pagination ========================= */

  const handlePreviousPage = () => {
    setPage((previous) => Math.max(1, previous - 1));
  };

  const handleNextPage = () => {
    setPage((previous) => Math.min(totalPages, previous + 1));
  };

  /* ========================= Render ========================= */

  return (
    <section className="w-full space-y-6">
      {/* ========================= Header ========================= */}

      <TeamsHeader
        search={search}
        filter={filter}
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
        onAddTeam={handleAddTeam}
        onViewTrash={handleViewTrash}
      />

      {/* ========================= Team Content ========================= */}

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

      {/* ========================= Pagination ========================= */}

      {teams.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {(page - 1) * limit + 1}
            </span>
            {" "}to{" "}
            <span className="font-semibold text-slate-700">
              {Math.min(page * limit, totalCount)}
            </span>
            {" "}of{" "}
            <span className="font-semibold text-slate-700">
              {totalCount}
            </span>
            {" "}teams
          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={handlePreviousPage}
              disabled={page <= 1 || isLoading}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="px-2 text-sm font-medium text-slate-600">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={page >= totalPages || isLoading}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>

          </div>
        </div>
      )}

      {/* ========================= Team Form ========================= */}

      <TeamForm
        isOpen={isFormOpen}
        team={selectedTeam}
        onClose={handleCloseForm}
        onSubmit={handleSubmitTeam}
        isSubmitting={isLoading}
      />

      {/* ========================= Team Delete Modal ========================= */}

      <TeamDeleteModal
        isOpen={isDeleteModalOpen}
        team={teamToDelete}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

<div
  className={`fixed inset-0 z-[100] ${
    isTrashOpen ? "visible" : "invisible"
  }`}
  aria-hidden={!isTrashOpen}
>
  {/* Backdrop */}

  <div
    onClick={() => setIsTrashOpen(false)}
    className={`absolute inset-0 bg-slate-900/40 transition-opacity ${
      isTrashOpen ? "opacity-100" : "opacity-0"
    }`}
  />

  {/* Modal */}

  <div className="absolute inset-0 flex items-center justify-center p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-trash-title"
      className={`w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl transition-all sm:p-6 ${
        isTrashOpen
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-3 scale-95 opacity-0"
      }`}
    >
      {/* Header */}

      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2
            id="team-trash-title"
            className="text-lg font-semibold text-slate-800"
          >
            Deleted Teams
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Teams that have been moved to trash.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsTrashOpen(false)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close trash"
        >
          ×
        </button>
      </div>

      {/* Loading */}

      {isTrashLoading ? (
        <div className="py-12 text-center">
          <p className="text-sm text-slate-500">
            Loading deleted teams...
          </p>
        </div>
      ) : trashTeams.length === 0 ? (
        /* Empty */

        <div className="py-12 text-center">
          <Trash2
            size={32}
            className="mx-auto mb-3 text-slate-300"
          />

          <p className="text-sm font-medium text-slate-600">
            Trash is empty
          </p>

          <p className="mt-1 text-xs text-slate-400">
            No soft-deleted teams found.
          </p>
        </div>
      ) : (
        /* Deleted Teams */

        <div className="max-h-[55vh] space-y-2 overflow-y-auto">
          {trashTeams.map((team) => (
            <div
              key={team.uuid}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-3"
            >
              {/* Team Information */}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {team.name}
                </p>

                <p className="mt-0.5 truncate text-xs text-slate-400">
                  {team.description || "No description"}
                </p>
              </div>

              {/* Actions */}

              <div className="flex shrink-0 items-center gap-1.5">
                {/* Restore */}

                <button
                  type="button"
                  onClick={() => handleRestoreTeam(team)}
                  title="Restore team"
                  aria-label={`Restore ${team.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-[#B9BAFF] hover:bg-[#F8F8FF] hover:text-[#2E3192]"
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
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-100 bg-white text-red-400 transition hover:bg-red-50 hover:text-red-600"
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

      {/* Footer */}

      <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {trashTotalCount} deleted teams
        </p>

        <div className="flex items-center justify-end gap-2">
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
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-xs font-medium text-slate-600">
            {trashCurrentPage} / {trashTotalPages}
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
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
    </section>
  );
}
