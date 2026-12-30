
"use client";

import { useMemo, useState, useEffect } from "react";
import { Poppins } from "next/font/google";

import {
  EllipsisVertical,
  UsersRound,
  Pencil,
  Trash2,
  CalendarDays,
  Power,
  UserPlus,
  Search,
  X,
  Check,
  UserRound,
  Loader2,
  Users,
  FileText,
} from "lucide-react";

import useEmployee from "@/src/hooks/admin/useEmployee";
import useTeams from "@/src/hooks/admin/useTeams";

import type { Employee } from "@/src/types/admin/employee.types";
import type { Team, TeamStatus } from "@/src/types/admin/team.types";

import TeamStatusBadge from "./TeamStatusBadge";

/* ========================= FONT ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* ========================= PROPS ========================= */

interface TeamsTableProps {
  teams: Team[];
  onEdit?: (team: Team) => void;
  onDelete?: (team: Team) => void;
  onStatusChange?: (team: Team, status: TeamStatus) => void;
  onMembersAdded?: () => void | Promise<void>;
}

/* ========================= COMPONENT ========================= */

export default function TeamsTable({
  teams,
  onEdit,
  onDelete,
  onStatusChange,
  onMembersAdded,
}: TeamsTableProps) {
  const [openMenu, setOpenMenu] = useState<string | number | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  /* ========================= TEAM INITIALS ========================= */

  const getInitials = (name: string): string => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return name.slice(0, 2).toUpperCase();
  };

  /* ========================= MEMBER COUNT ========================= */

  const getMemberCount = (team: Team): number => {
    return (
      team.member_count ??
      team.teamMembers?.length ??
      team.members?.length ??
      0
    );
  };

  /* ========================= CREATED DATE ========================= */

  const getCreatedDate = (team: Team): string => {
    if (!team.createdAt) {
      return "Not available";
    }

    const date = new Date(team.createdAt);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* ========================= MENU TOGGLE ========================= */

  const handleMenuToggle = (teamId: string | number) => {
    setOpenMenu((current) => (current === teamId ? null : teamId));
  };

  /* ========================= ACTION HANDLER ========================= */

  const handleAction = (
    callback: ((team: Team) => void) | undefined,
    team: Team
  ) => {
    setOpenMenu(null);
    callback?.(team);
  };

  /* ========================= STATUS HANDLER ========================= */

  const handleStatusChange = (team: Team) => {
    const newStatus: TeamStatus =
      team.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    setOpenMenu(null);
    onStatusChange?.(team, newStatus);
  };

  /* ========================= ADD MEMBERS HANDLER ========================= */

  const handleOpenAddMembers = (team: Team) => {
    setOpenMenu(null);
    setSelectedTeam(team);
  };

  const handleCloseAddMembers = () => {
    setSelectedTeam(null);
  };

  const handleMembersAdded = async () => {
    setSelectedTeam(null);
    await onMembersAdded?.();
  };

  /* ========================= ACTION MENU ========================= */

  const renderActionMenu = (team: Team) => {
    const isActive = team.status === "ACTIVE";

    return (
      <div className="absolute right-0 top-10 z-40 w-48 overflow-hidden rounded-xl border border-[#E7E5ED] bg-white py-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.14)]">
        <button
          type="button"
          onClick={() => handleAction(onEdit, team)}
          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-slate-600 transition-colors hover:bg-[#F0F0FF] hover:text-[#2E3192]"
        >
          <Pencil size={14} strokeWidth={1.8} />
          Edit team
        </button>

        <button
          type="button"
          onClick={() => handleOpenAddMembers(team)}
          disabled={!team.uuid}
          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-[#2E3192] transition-colors hover:bg-[#F0F0FF] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserPlus size={14} strokeWidth={1.8} />
          Add team member
        </button>

        <button
          type="button"
          onClick={() => handleStatusChange(team)}
          className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium transition-colors ${
            isActive
              ? "text-amber-600 hover:bg-amber-50"
              : "text-emerald-600 hover:bg-emerald-50"
          }`}
        >
          <Power size={14} strokeWidth={1.8} />
          {isActive ? "Deactivate team" : "Activate team"}
        </button>

        <div className="my-1 h-px bg-slate-100" />

        <button
          type="button"
          onClick={() => handleAction(onDelete, team)}
          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-red-500 transition-colors hover:bg-red-50"
        >
          <Trash2 size={14} strokeWidth={1.8} />
          Delete team
        </button>
      </div>
    );
  };

  /* ========================= RENDER ========================= */

  return (
    <>
      <section className={`${poppins.className} relative mt-3 w-full`}>
        {teams.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 px-0 pb-4 pt-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {teams.map((team) => {
              const teamId = team.uuid || team.id;
              const memberCount = getMemberCount(team);
              const isMenuOpen = openMenu === teamId;
              const isActive = team.status === "ACTIVE";

              return (
                <article
                  key={teamId}
                  className={`relative flex min-w-0 flex-col rounded-[20px] border border-[#E7E5ED] bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.06)] transition-all duration-200 ${
                    isMenuOpen
                      ? "z-30"
                      : "z-0 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
                  }`}
                >
                  {/* ================= ACTION MENU ================= */}

                  <div className="absolute right-3 top-3 z-20">
                    <button
                      type="button"
                      onClick={() => handleMenuToggle(teamId)}
                      aria-label={`Actions for ${team.name}`}
                      aria-expanded={isMenuOpen}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                        isMenuOpen
                          ? "bg-[#F0F0FF] text-[#2E3192]"
                          : "text-[#777985] hover:bg-[#F0F0FF] hover:text-[#2E3192]"
                      }`}
                    >
                      <EllipsisVertical size={19} strokeWidth={2} />
                    </button>

                    {isMenuOpen && renderActionMenu(team)}
                  </div>

                  {/* ================= TEAM PROFILE ================= */}

                  <div className="flex flex-col items-center pt-3 text-center">
                    <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border-4 border-[#F0F0FF] bg-[#E7E6FF] text-xl font-bold text-[#2E3192]">
                      {getInitials(team.name)}
                    </div>

                    <h3
                      title={team.name}
                      className="mt-3 w-full break-words text-[15px] font-semibold leading-6 text-[#24242E]"
                    >
                      {team.name}
                    </h3>

                    <p className="mt-0.5 text-[11px] font-medium text-[#777985]">
                      Team
                    </p>

                    <div className="mt-2">
                      <TeamStatusBadge status={team.status} />
                    </div>
                  </div>

                  {/* ================= DESCRIPTION ================= */}

                  <div className="mt-5 min-h-[65px] rounded-xl bg-[#F5F5F7] px-3 py-3">
                    <div className="flex items-start gap-2.5">
                      <FileText
                        size={15}
                        strokeWidth={1.8}
                        className="mt-0.5 shrink-0 text-[#777985]"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#92929C]">
                          Description
                        </p>

                        <p
                          title={team.description || ""}
                          className="mt-1 line-clamp-2 break-words text-[11px] font-medium leading-5 text-[#52525E]"
                        >
                          {team.description || "No description added"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* ================= TEAM DETAILS ================= */}

                  <div className="mt-2 flex flex-1 flex-col rounded-xl bg-[#F0F0FF] px-3 py-3">
                    {/* Members */}

                    <div className="flex items-center gap-2.5">
                      <UsersRound
                        size={15}
                        strokeWidth={1.8}
                        className="shrink-0 text-[#6260A5]"
                      />

                      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span className="text-[10px] font-medium text-[#777599]">
                          Members
                        </span>

                        <span className="text-[11px] font-semibold text-[#2E3192]">
                          {memberCount}{" "}
                          {memberCount === 1 ? "Member" : "Members"}
                        </span>
                      </div>
                    </div>

                    <div className="my-3 h-px bg-[#DCDCF0]" />

                    {/* Team Status */}

                    <div className="flex items-center gap-2.5">
                      <Power
                        size={15}
                        strokeWidth={1.8}
                        className="shrink-0 text-[#6260A5]"
                      />

                      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span className="text-[10px] font-medium text-[#777599]">
                          Status
                        </span>

                        <span
                          className={`text-[11px] font-semibold ${
                            isActive
                              ? "text-emerald-600"
                              : "text-rose-500"
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>

                    <div className="my-3 h-px bg-[#DCDCF0]" />

                    {/* Created Date */}

                    <div className="flex items-center gap-2.5">
                      <CalendarDays
                        size={15}
                        strokeWidth={1.8}
                        className="shrink-0 text-[#6260A5]"
                      />

                      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span className="text-[10px] font-medium text-[#777599]">
                          Created Date
                        </span>

                        <span className="text-right text-[11px] font-medium text-[#52525E]">
                          {getCreatedDate(team)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ================= QUICK ACTION ================= */}

                  <button
                    type="button"
                    onClick={() => handleOpenAddMembers(team)}
                    disabled={!team.uuid}
                    className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#DCDCF0] bg-white text-[11px] font-semibold text-[#2E3192] transition-colors hover:border-[#2E3192] hover:bg-[#F0F0FF] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <UserPlus size={14} />
                    Add Team Members
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          /* ================= EMPTY STATE ================= */

          <div className="relative rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F0FF]">
              <UsersRound size={24} className="text-[#2E3192]" />
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-700">
              No teams found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Create a new team to start organizing your employees.
            </p>
          </div>
        )}
      </section>

      {/* ========================= ADD TEAM MEMBERS MODAL ========================= */}

      {selectedTeam && (
        <AddTeamMembersModal
          team={selectedTeam}
          onClose={handleCloseAddMembers}
          onSuccess={handleMembersAdded}
        />
      )}
    </>
  );
}

/* ========================= ADD TEAM MEMBERS MODAL ========================= */

interface AddTeamMembersModalProps {
  team: Team;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

function AddTeamMembersModal({
  team,
  onClose,
  onSuccess,
}: AddTeamMembersModalProps) {
  const { getEmployees } = useEmployee();
  const { getTeam, addTeamMembers } = useTeams();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [existingEmployeeIds, setExistingEmployeeIds] = useState<number[]>([]);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<number[]>([]);

  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ========================= FETCH EMPLOYEES & TEAM DETAILS ========================= */

  useEffect(() => {
    let isMounted = true;

    const initializeModal = async () => {
      setIsLoading(true);

      try {
        const [employeeResponse, teamDetails] = await Promise.all([
          getEmployees({
            page: 1,
            limit: 100,
            status: "ACTIVE",
          }),
          getTeam(team.uuid),
        ]);

        if (!isMounted) return;

        setEmployees(employeeResponse?.rows ?? []);

        const memberIds =
          teamDetails?.teamMembers?.map((member) =>
            Number(member.employee_id)
          ) ?? [];

        setExistingEmployeeIds(memberIds);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeModal();

    return () => {
      isMounted = false;
    };
  }, [team.uuid, getEmployees, getTeam]);

  /* ========================= AVAILABLE EMPLOYEES ========================= */

  const availableEmployees = useMemo(() => {
    const existingIds = new Set(existingEmployeeIds);

    return employees.filter(
      (employee) => !existingIds.has(Number(employee.id))
    );
  }, [employees, existingEmployeeIds]);

  /* ========================= FILTER EMPLOYEES ========================= */

  const filteredEmployees = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return availableEmployees;
    }

    return availableEmployees.filter((employee) => {
      const name =
        `${employee.first_name || ""} ${
          employee.last_name || ""
        }`.toLowerCase();

      const email = employee.email?.toLowerCase() || "";
      const employeeCode = employee.employee_code?.toLowerCase() || "";

      return (
        name.includes(searchValue) ||
        email.includes(searchValue) ||
        employeeCode.includes(searchValue)
      );
    });
  }, [availableEmployees, search]);

  /* ========================= EMPLOYEE NAME ========================= */

  const getEmployeeName = (employee: Employee): string => {
    const name =
      `${employee.first_name || ""} ${
        employee.last_name || ""
      }`.trim();

    return name || "Unnamed Employee";
  };

  /* ========================= TOGGLE EMPLOYEE ========================= */

  const handleEmployeeToggle = (employeeId: number) => {
    setSelectedEmployeeIds((previous) =>
      previous.includes(employeeId)
        ? previous.filter((id) => id !== employeeId)
        : [...previous, employeeId]
    );
  };

  /* ========================= SELECT ALL ========================= */

  const handleSelectAll = () => {
    const visibleIds = filteredEmployees.map((employee) => employee.id);

    const allSelected = visibleIds.every((id) =>
      selectedEmployeeIds.includes(id)
    );

    setSelectedEmployeeIds((previous) =>
      allSelected
        ? previous.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...previous, ...visibleIds]))
    );
  };

  /* ========================= SUBMIT ========================= */

  const handleSubmit = async () => {
    if (selectedEmployeeIds.length === 0 || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await addTeamMembers(team.uuid, {
        employee_ids: selectedEmployeeIds,
      });

      if (result) {
        await onSuccess();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ========================= RENDER ========================= */

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 px-3 py-4 backdrop-blur-[2px] sm:px-5`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[calc(100dvh-32px)] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.22)]">
        {/* Header */}

        <div className="relative flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-[#2E3192] via-[#6260D9] to-[#9B8AFB]" />

          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F0FF] text-[#2E3192]">
              <UserPlus size={18} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Add Team Members
              </h2>

              <p className="mt-0.5 text-[10px] text-slate-400">
                Add employees to {team.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={17} />
          </button>
        </div>

        {/* Search */}

        <div className="shrink-0 px-5 pt-4 sm:px-6">
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email or employee code..."
              disabled={isLoading || isSubmitting}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] text-slate-400">
                {filteredEmployees.length} available
              </span>

              {existingEmployeeIds.length > 0 && (
                <span className="rounded-md bg-slate-100 px-2 py-1 text-[9px] text-slate-500">
                  {existingEmployeeIds.length} already added
                </span>
              )}
            </div>

            {!isLoading && filteredEmployees.length > 0 && (
              <button
                type="button"
                onClick={handleSelectAll}
                disabled={isSubmitting}
                className="shrink-0 text-[10px] font-semibold text-[#2E3192] hover:text-[#27297f] disabled:opacity-50"
              >
                {filteredEmployees.every((employee) =>
                  selectedEmployeeIds.includes(employee.id)
                )
                  ? "Deselect all"
                  : "Select all"}
              </button>
            )}
          </div>
        </div>

        {/* Employee List */}

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3 sm:px-6">
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {isLoading ? (
              <div className="space-y-4 p-5">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="flex animate-pulse items-center gap-3"
                  >
                    <div className="h-10 w-10 rounded-full bg-slate-100" />

                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-32 rounded bg-slate-100" />
                      <div className="h-2.5 w-44 rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredEmployees.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {filteredEmployees.map((employee) => {
                  const isSelected = selectedEmployeeIds.includes(
                    employee.id
                  );

                  const employeeName = getEmployeeName(employee);

                  return (
                    <button
                      key={employee.id}
                      type="button"
                      onClick={() => handleEmployeeToggle(employee.id)}
                      disabled={isSubmitting}
                      className={`flex w-full items-center gap-3 px-3 py-3 text-left transition-colors ${
                        isSelected
                          ? "bg-[#F0F0FF]/70"
                          : "bg-white hover:bg-slate-50"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      {/* Avatar */}

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">
                        {employee.profile_image ? (
                          <img
                            src={employee.profile_image}
                            alt={employeeName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          employeeName
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()
                        )}
                      </div>

                      {/* Details */}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-800">
                          {employeeName}
                        </p>

                        <p className="mt-0.5 truncate text-[10px] text-slate-400">
                          {employee.designation ||
                            employee.department ||
                            employee.email}
                        </p>

                        {employee.employee_code && (
                          <p className="mt-0.5 text-[9px] text-slate-400">
                            {employee.employee_code}
                          </p>
                        )}
                      </div>

                      {/* Checkbox */}

                      <div
                        className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded border transition-colors ${
                          isSelected
                            ? "border-[#2E3192] bg-[#2E3192] text-white"
                            : "border-slate-300 bg-white text-transparent"
                        }`}
                      >
                        <Check size={12} strokeWidth={2.5} />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="px-4 py-12 text-center">
                <UserRound
                  size={25}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-xs font-semibold text-slate-600">
                  {availableEmployees.length === 0
                    ? "All available employees are already in this team"
                    : "No employees found"}
                </p>

                <p className="mt-1 text-[10px] text-slate-400">
                  {availableEmployees.length === 0
                    ? "There are no new active employees to add."
                    : "Try searching with another name or employee code."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}

        <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[10px] text-slate-500">
              <span className="font-semibold text-[#2E3192]">
                {selectedEmployeeIds.length}
              </span>{" "}
              employee(s) selected
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-[10px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={
                  isLoading ||
                  isSubmitting ||
                  selectedEmployeeIds.length === 0
                }
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#27297f] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <UserPlus size={13} />
                    Add Members
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
