
"use client";

import { useMemo, useState, useEffect } from "react";

import {
  Ellipsis,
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
} from "lucide-react";

import useEmployee from "@/src/hooks/admin/useEmployee";
import useTeams from "@/src/hooks/admin/useTeams";

import type { Employee } from "@/src/types/admin/employee.types";
import type { Team, TeamStatus } from "@/src/types/admin/team.types";

import TeamStatusBadge from "./TeamStatusBadge";

/* ========================= Props ========================= */

interface TeamsTableProps {
  teams: Team[];
  onEdit?: (team: Team) => void;
  onDelete?: (team: Team) => void;
  onStatusChange?: (team: Team, status: TeamStatus) => void;
  onMembersAdded?: () => void | Promise<void>;
}

/* ========================= Component ========================= */

export default function TeamsTable({
  teams,
  onEdit,
  onDelete,
  onStatusChange,
  onMembersAdded,
}: TeamsTableProps) {
  const [openMenu, setOpenMenu] = useState<string | number | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  /* ========================= Team Initials ========================= */

  const getInitials = (name: string): string => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return name.slice(0, 2).toUpperCase();
  };

  /* ========================= Member Count ========================= */

  const getMemberCount = (team: Team): number => {
    return (
      team.member_count ??
      team.teamMembers?.length ??
      team.members?.length ??
      0
    );
  };

  /* ========================= Created Date ========================= */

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

  /* ========================= Toggle Action Menu ========================= */

  const handleMenuToggle = (teamId: string | number) => {
    setOpenMenu((current) => (current === teamId ? null : teamId));
  };

  /* ========================= Action Handler ========================= */

  const handleAction = (
    callback: ((team: Team) => void) | undefined,
    team: Team
  ) => {
    setOpenMenu(null);
    callback?.(team);
  };

  /* ========================= Status Handler ========================= */

  const handleStatusChange = (team: Team) => {
    const newStatus: TeamStatus =
      team.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    setOpenMenu(null);
    onStatusChange?.(team, newStatus);
  };

  /* ========================= Add Members Handler ========================= */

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

  /* ========================= Action Menu ========================= */

  const renderActionMenu = (team: Team) => {
    const teamId = team.uuid || team.id;
    const isActive = team.status === "ACTIVE";

    if (openMenu !== teamId) {
      return null;
    }

    return (
      <div className="absolute right-0 top-11 z-30 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.12)]">

        {/* Edit */}

        <button
          type="button"
          onClick={() => handleAction(onEdit, team)}
          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-slate-600 transition-colors hover:bg-[#F0F0FF] hover:text-[#2E3192]"
        >
          <Pencil size={15} strokeWidth={1.8} />
          Edit team
        </button>

        {/* Add Team Members */}

        <button
          type="button"
          onClick={() => handleOpenAddMembers(team)}
          disabled={!team.uuid}
          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-[#2E3192] transition-colors hover:bg-[#F0F0FF] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserPlus size={15} strokeWidth={1.8} />
          Add team member
        </button>

        {/* Activate / Deactivate */}

        <button
          type="button"
          onClick={() => handleStatusChange(team)}
          className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium transition-colors ${
            isActive
              ? "text-amber-600 hover:bg-amber-50"
              : "text-emerald-600 hover:bg-emerald-50"
          }`}
        >
          <Power size={15} strokeWidth={1.8} />
          {isActive ? "Deactivate team" : "Activate team"}
        </button>

        {/* Delete */}

        <button
          type="button"
          onClick={() => handleAction(onDelete, team)}
          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-red-500 transition-colors hover:bg-red-50"
        >
          <Trash2 size={15} strokeWidth={1.8} />
          Delete team
        </button>
      </div>
    );
  };

  /* ========================= Render ========================= */

  return (
    <>
      <section className="mt-4 w-full">
        <div className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.03)]">

          {/* ========================= DESKTOP TABLE ========================= */}

          <div className="hidden overflow-visible xl:block">
            <table className="w-full min-w-[950px] border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                    Team
                  </th>

                  <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                    Description
                  </th>

                  <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                    Members
                  </th>

                  <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                    Status
                  </th>

                  <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                    Created Date
                  </th>

                  <th className="w-16 px-5 py-4" />
                </tr>
              </thead>

              <tbody>
                {teams.map((team) => {
                  const teamId = team.uuid || team.id;
                  const memberCount = getMemberCount(team);

                  return (
                    <tr
                      key={teamId}
                      className="border-b border-slate-100 last:border-b-0 transition-colors hover:bg-slate-50/50"
                    >
                      {/* Team */}

                      <td className="px-5 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF] text-xs font-bold text-[#2E3192]">
                            {getInitials(team.name)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {team.name}
                            </p>

                            <p className="mt-0.5 text-[11px] text-slate-400">
                              Team
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Description */}

                      <td className="px-5 py-4">
                        <p className="max-w-[250px] truncate text-xs text-slate-600">
                          {team.description || "No description added"}
                        </p>
                      </td>

                      {/* Members */}

                      <td className="px-5 py-4">
                        <div className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                          <UsersRound
                            size={15}
                            strokeWidth={1.8}
                            className="text-[#2E3192]"
                          />

                          <span className="text-xs font-semibold text-slate-700">
                            {memberCount}
                          </span>

                          <span className="text-[11px] text-slate-400">
                            {memberCount === 1 ? "Member" : "Members"}
                          </span>
                        </div>
                      </td>

                      {/* Status */}

                      <td className="px-5 py-4">
                        <TeamStatusBadge status={team.status} />
                      </td>

                      {/* Created Date */}

                      <td className="px-5 py-4">
                        <span className="text-xs text-slate-600">
                          {getCreatedDate(team)}
                        </span>
                      </td>

                      {/* Actions */}

                      <td className="relative px-5 py-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleMenuToggle(teamId)}
                            className={`flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-all duration-200 ${
                              openMenu === teamId
                                ? "bg-[#F0F0FF] text-[#2E3192]"
                                : "hover:bg-slate-100 hover:text-slate-700"
                            }`}
                            aria-label={`Actions for ${team.name}`}
                            aria-expanded={openMenu === teamId}
                          >
                            <Ellipsis size={18} strokeWidth={1.8} />
                          </button>

                          {renderActionMenu(team)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ========================= TABLET / MOBILE CARDS ========================= */}

          <div className="divide-y divide-slate-100 xl:hidden">
            {teams.map((team) => {
              const teamId = team.uuid || team.id;
              const memberCount = getMemberCount(team);

              return (
                <div key={teamId} className="relative p-4 sm:p-5">

                  {/* Top */}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF] text-xs font-bold text-[#2E3192]">
                        {getInitials(team.name)}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {team.name}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-400">
                          {team.description || "No description added"}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Actions */}

                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMenuToggle(teamId)}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-all duration-200 ${
                          openMenu === teamId
                            ? "bg-[#F0F0FF] text-[#2E3192]"
                            : "hover:bg-slate-100 hover:text-slate-700"
                        }`}
                        aria-label={`Actions for ${team.name}`}
                        aria-expanded={openMenu === teamId}
                      >
                        <Ellipsis size={18} strokeWidth={1.8} />
                      </button>

                      {renderActionMenu(team)}
                    </div>
                  </div>

                  {/* Details */}

                  <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">

                    {/* Members */}

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                        Members
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <UsersRound size={14} className="text-[#2E3192]" />

                        <span className="text-xs font-semibold text-slate-700">
                          {memberCount}
                        </span>

                        <span className="text-[11px] text-slate-400">
                          {memberCount === 1 ? "Member" : "Members"}
                        </span>
                      </div>
                    </div>

                    {/* Status */}

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                        Status
                      </p>

                      <div className="mt-2">
                        <TeamStatusBadge status={team.status} />
                      </div>
                    </div>

                    {/* Created Date */}

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                        Created Date
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <CalendarDays
                          size={14}
                          className="text-slate-400"
                        />

                        <span className="text-xs text-slate-600">
                          {getCreatedDate(team)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty State */}

          {teams.length === 0 && (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0F0FF] text-[#2E3192]">
                <UsersRound size={22} strokeWidth={1.7} />
              </div>

              <p className="mt-3 text-sm font-semibold text-slate-700">
                No teams found
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Create a new team to start organizing your employees.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ========================= Add Team Member Modal ========================= */}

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

/* ========================= Add Team Members Modal ========================= */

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

  /* ========================= Fetch Employees & Team Details ========================= */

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

  /* ========================= Available Employees ========================= */

  const availableEmployees = useMemo(() => {
    const existingIds = new Set(existingEmployeeIds);

    return employees.filter(
      (employee) => !existingIds.has(Number(employee.id))
    );
  }, [employees, existingEmployeeIds]);

  /* ========================= Filter Employees ========================= */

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

  /* ========================= Employee Name ========================= */

  const getEmployeeName = (employee: Employee): string => {
    const name =
      `${employee.first_name || ""} ${
        employee.last_name || ""
      }`.trim();

    return name || "Unnamed Employee";
  };

  /* ========================= Toggle Employee ========================= */

  const handleEmployeeToggle = (employeeId: number) => {
    setSelectedEmployeeIds((previous) =>
      previous.includes(employeeId)
        ? previous.filter((id) => id !== employeeId)
        : [...previous, employeeId]
    );
  };

  /* ========================= Select All ========================= */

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

  /* ========================= Submit ========================= */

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

  /* ========================= Render ========================= */

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 px-3 py-4 backdrop-blur-[2px] sm:px-5"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSubmitting
        ) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[calc(100vh-32px)] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.22)]">

        {/* Header */}

        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F0FF] text-[#2E3192]">
                <UserPlus size={17} />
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
            <div className="flex items-center gap-2">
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
                className="text-[10px] font-semibold text-[#2E3192] hover:text-[#27297f] disabled:opacity-50"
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
