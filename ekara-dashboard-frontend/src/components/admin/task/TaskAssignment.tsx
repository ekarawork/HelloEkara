
"use client";

import {
  Check,
  ChevronDown,
  Search,
  UserRound,
  UsersRound,
  X,
  Users,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  TaskEmployee,
} from "@/src/types/admin/task.types";

import type {
  Team,
} from "@/src/types/admin/team.types";

import {
  teamService,
} from "@/src/services/admin/team.service";

/* ========================= Props ========================= */

interface TaskAssignmentProps {
  employees: TaskEmployee[];
  selectedEmployeeIds?: number[];
  onChange?: (employees: TaskEmployee[]) => void;
  disabled?: boolean;
  loading?: boolean;
}

interface TeamOption {
  id: number;
  uuid: string;
  name: string;
  description: string | null;
  employeeIds: number[];
}

/* ========================= Component ========================= */

export default function TaskAssignment({
  employees,
  selectedEmployeeIds = [],
  onChange,
  disabled = false,
  loading = false,
}: TaskAssignmentProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"teams" | "employees">("teams");

  const [teams, setTeams] = useState<TeamOption[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(false);

  // Employees selected individually.
  const [manualSelectedIds, setManualSelectedIds] = useState<number[]>(
    selectedEmployeeIds
  );

  // Teams selected inside this component.
  const [selectedTeamIds, setSelectedTeamIds] = useState<number[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  const lastEmittedIdsRef = useRef<number[]>(
    [...selectedEmployeeIds]
  );

  /* ========================= Helpers ========================= */

  const normalizeIds = useCallback((ids: number[]) => {
    return [...new Set(ids)].sort((a, b) => a - b);
  }, []);

  const areIdsEqual = useCallback(
    (first: number[], second: number[]) => {
      const normalizedFirst = normalizeIds(first);
      const normalizedSecond = normalizeIds(second);

      return (
        normalizedFirst.length === normalizedSecond.length &&
        normalizedFirst.every(
          (id, index) => id === normalizedSecond[index]
        )
      );
    },
    [normalizeIds]
  );

  /* ========================= Fetch Teams ========================= */

  useEffect(() => {
    let isMounted = true;

    const fetchTeams = async () => {
      setTeamsLoading(true);

      try {
       const response = await teamService.getTeams({
          page: 1,
          limit: 100,
          status: "ACTIVE",
        });

        if (!isMounted) return;

        const activeTeams = (response.rows || []).filter(
          (team: Team) => team.status === "ACTIVE"
        );

        const teamMembersResults = await Promise.all(
          activeTeams.map(async (team: Team) => {
            try {
              const members = await teamService.getTeamMembers(
                team.uuid
              );

              return {
                team,
                members,
              };
            } catch (error) {
              console.error(
                `Failed to fetch members for team ${team.name}:`,
                error
              );

              return {
                team,
                members: [],
              };
            }
          })
        );

        if (!isMounted) return;

        const employeeMap = new Map(
          employees.map((employee) => [
            employee.id,
            employee,
          ])
        );

        const formattedTeams: TeamOption[] =
          teamMembersResults.map(({ team, members }) => {
            const employeeIds = members
              .filter((member) => {
                const employee =
                  employeeMap.get(member.employee_id);

                return (
                  employee &&
                  employee.status !== "INACTIVE"
                );
              })
              .map((member) => member.employee_id);

            return {
              id: team.id,
              uuid: team.uuid,
              name: team.name,
              description: team.description,
              employeeIds: [...new Set(employeeIds)],
            };
          });

        setTeams(formattedTeams);
      } catch (error) {
        console.error("Failed to fetch teams:", error);

        if (isMounted) {
          setTeams([]);
        }
      } finally {
        if (isMounted) {
          setTeamsLoading(false);
        }
      }
    };

    fetchTeams();

    return () => {
      isMounted = false;
    };
  }, [employees]);

  /* ========================= Sync External Form Changes ========================= */

  useEffect(() => {
    const incomingIds = normalizeIds(selectedEmployeeIds);

    // Ignore updates emitted by this component itself.
    if (
      areIdsEqual(
        incomingIds,
        lastEmittedIdsRef.current
      )
    ) {
      return;
    }

    // External form reset or task change.
    setManualSelectedIds(incomingIds);
    setSelectedTeamIds([]);

    lastEmittedIdsRef.current = incomingIds;
  }, [
    selectedEmployeeIds,
    normalizeIds,
    areIdsEqual,
  ]);

  /* ========================= Selected Employee IDs ========================= */

  const finalSelectedIds = useMemo(() => {
    const ids = new Set(manualSelectedIds);

    selectedTeamIds.forEach((teamId) => {
      const team = teams.find(
        (item) => item.id === teamId
      );

      team?.employeeIds.forEach((employeeId) => {
        ids.add(employeeId);
      });
    });

    return [...ids];
  }, [
    manualSelectedIds,
    selectedTeamIds,
    teams,
  ]);

  /* ========================= Selected Employees ========================= */

  const selectedEmployees = useMemo(() => {
    return employees.filter((employee) =>
      finalSelectedIds.includes(employee.id)
    );
  }, [
    employees,
    finalSelectedIds,
  ]);

  /* ========================= Emit Selection ========================= */

  const emitSelection = useCallback(
    (ids: number[]) => {
      const uniqueIds = [...new Set(ids)];

      lastEmittedIdsRef.current = uniqueIds;

      const nextEmployees = employees.filter((employee) =>
        uniqueIds.includes(employee.id)
      );

      onChange?.(nextEmployees);
    },
    [employees, onChange]
  );

  /* ========================= Filter Teams ========================= */

  const filteredTeams = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return teams;

    return teams.filter((team) => {
      return (
        team.name.toLowerCase().includes(query) ||
        team.description?.toLowerCase().includes(query)
      );
    });
  }, [teams, search]);

  /* ========================= Filter Employees ========================= */

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return employees;

    return employees.filter((employee) => {
      const employeeName = getEmployeeName(employee);

      return (
        employeeName.toLowerCase().includes(query) ||
        employee.designation?.toLowerCase().includes(query) ||
        employee.department?.toLowerCase().includes(query) ||
        employee.employee_code?.toLowerCase().includes(query) ||
        employee.email?.toLowerCase().includes(query)
      );
    });
  }, [employees, search]);

  /* ========================= Close Dropdown ========================= */

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  /* ========================= Select / Unselect Team ========================= */

  const handleTeamSelect = (team: TeamOption) => {
    if (disabled || loading) return;

    const isSelected = selectedTeamIds.includes(team.id);

    const nextTeamIds = isSelected
      ? selectedTeamIds.filter((id) => id !== team.id)
      : [...selectedTeamIds, team.id];

    setSelectedTeamIds(nextTeamIds);

    const nextEmployeeIds = new Set(manualSelectedIds);

    nextTeamIds.forEach((teamId) => {
      const selectedTeam = teams.find(
        (item) => item.id === teamId
      );

      selectedTeam?.employeeIds.forEach((employeeId) => {
        nextEmployeeIds.add(employeeId);
      });
    });

    emitSelection([...nextEmployeeIds]);
  };

  /* ========================= Select / Unselect Employee ========================= */

  const handleEmployeeSelect = (
    employee: TaskEmployee
  ) => {
    if (
      disabled ||
      loading ||
      employee.status === "INACTIVE"
    ) {
      return;
    }

    const isSelected = finalSelectedIds.includes(
      employee.id
    );

    const nextManualIds = isSelected
      ? manualSelectedIds.filter(
          (id) => id !== employee.id
        )
      : [...manualSelectedIds, employee.id];

    setManualSelectedIds(nextManualIds);

    const nextIds = new Set(nextManualIds);

    selectedTeamIds.forEach((teamId) => {
      const team = teams.find(
        (item) => item.id === teamId
      );

      team?.employeeIds.forEach((employeeId) => {
        nextIds.add(employeeId);
      });
    });

    emitSelection([...nextIds]);
  };

  /* ========================= Remove Employee ========================= */

  const handleRemove = (employeeId: number) => {
    if (disabled || loading) return;

    const nextManualIds = manualSelectedIds.filter(
      (id) => id !== employeeId
    );

    // Remove the employee from manually selected IDs.
    // If another selected team contains this employee,
    // the employee will remain assigned through that team.
    const nextIds = new Set(nextManualIds);

    selectedTeamIds.forEach((teamId) => {
      const team = teams.find(
        (item) => item.id === teamId
      );

      team?.employeeIds.forEach((id) => {
        nextIds.add(id);
      });
    });

    const belongsToSelectedTeam = selectedTeamIds.some(
      (teamId) => {
        const team = teams.find(
          (item) => item.id === teamId
        );

        return team?.employeeIds.includes(employeeId);
      }
    );

    if (belongsToSelectedTeam) {
      // The employee is still part of a selected team.
      // Remove the entire team selection only if the user
      // wants to remove the employee individually is not possible
      // without changing team membership.
      setManualSelectedIds(nextManualIds);
    } else {
      setManualSelectedIds(nextManualIds);
    }

    emitSelection([...nextIds]);
  };

  /* ========================= Clear All ========================= */

  const handleClearAll = () => {
    if (disabled || loading) return;

    setManualSelectedIds([]);
    setSelectedTeamIds([]);

    emitSelection([]);

    setSearch("");
  };

  /* ========================= Render ========================= */

  return (
    <div
      ref={containerRef}
      className="w-full"
    >
      {/* Section Header */}

      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Task Assignment
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Select teams or individual employees for this task.
          </p>
        </div>

        <UsersRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      </div>

      {/* Assignment Button */}

      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => setOpen((previous) => !previous)}
        className={`flex min-h-[58px] w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
          open
            ? "border-blue-300 bg-blue-50/40 ring-2 ring-blue-100"
            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
        } ${
          disabled || loading
            ? "cursor-not-allowed opacity-60"
            : ""
        }`}
      >
        {/* Selected Avatars */}

        {selectedEmployees.length > 0 ? (
          <div className="flex shrink-0 -space-x-2">
            {selectedEmployees.slice(0, 3).map((employee) => (
              <div
                key={employee.id}
                className="rounded-full border-2 border-white"
              >
                <EmployeeAvatar employee={employee} />
              </div>
            ))}

            {selectedEmployees.length > 3 && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white bg-blue-50 text-[10px] font-semibold text-blue-600">
                +{selectedEmployees.length - 3}
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <UserRound className="h-4 w-4" />
          </div>
        )}

        {/* Assignment Information */}

        <div className="min-w-0 flex-1">
          {loading ? (
            <>
              <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
              <div className="mt-1.5 h-2.5 w-20 animate-pulse rounded bg-slate-100" />
            </>
          ) : selectedEmployees.length > 0 ? (
            <>
              <p className="truncate text-xs font-semibold text-slate-800">
                {selectedEmployees.length}{" "}
                {selectedEmployees.length === 1
                  ? "employee assigned"
                  : "employees assigned"}
              </p>

              <p className="mt-0.5 truncate text-[10px] text-slate-400">
                {selectedEmployees
                  .slice(0, 2)
                  .map(getEmployeeName)
                  .join(", ")}

                {selectedEmployees.length > 2 &&
                  ` +${selectedEmployees.length - 2} more`}
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-medium text-slate-600">
                Assign employees or teams
              </p>

              <p className="mt-0.5 text-[10px] text-slate-400">
                No employees assigned
              </p>
            </>
          )}
        </div>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Selected Employee Chips */}

      {selectedEmployees.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selectedEmployees.map((employee) => (
            <div
              key={employee.id}
              className="flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2 py-1"
            >
              <span className="max-w-[140px] truncate text-[10px] font-medium text-blue-700">
                {getEmployeeName(employee)}
              </span>

              <button
                type="button"
                disabled={disabled || loading}
                onClick={() => handleRemove(employee.id)}
                className="flex h-3.5 w-3.5 items-center justify-center rounded-full text-blue-400 transition hover:bg-blue-100 hover:text-blue-700 disabled:cursor-not-allowed"
                aria-label={`Remove ${getEmployeeName(employee)}`}
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Dropdown */}

      {open && !disabled && !loading && (
        <div className="relative z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {/* Search */}

          <div className="border-b border-slate-100 p-2.5">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${
                  activeTab === "teams" ? "teams" : "employees"
                }...`}
                autoFocus
                className="h-9 w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Tabs */}

          <div className="flex border-b border-slate-100 px-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab("teams");
                setSearch("");
              }}
              className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-2 text-xs font-medium transition ${
                activeTab === "teams"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Teams
              {selectedTeamIds.length > 0 && (
                <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[9px] text-blue-700">
                  {selectedTeamIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("employees");
                setSearch("");
              }}
              className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-2 text-xs font-medium transition ${
                activeTab === "employees"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <UserRound className="h-3.5 w-3.5" />
              Employees
              {selectedEmployees.length > 0 && (
                <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[9px] text-blue-700">
                  {selectedEmployees.length}
                </span>
              )}
            </button>
          </div>

          {/* List */}

          <div className="max-h-60 overflow-y-auto p-1.5">
            {/* Clear All */}

            {selectedEmployees.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-red-50"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-red-500">
                  <X className="h-3.5 w-3.5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-red-600">
                    Clear all assignments
                  </p>

                  <p className="text-[10px] text-slate-400">
                    Remove all selected teams and employees
                  </p>
                </div>
              </button>
            )}

            {/* Teams Tab */}

            {activeTab === "teams" && (
              <>
                {teamsLoading ? (
                  <div className="space-y-2 p-3">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="h-12 animate-pulse rounded-lg bg-slate-100"
                      />
                    ))}
                  </div>
                ) : filteredTeams.length > 0 ? (
                  filteredTeams.map((team) => {
                    const isSelected =
                      selectedTeamIds.includes(team.id);

                    const assignedCount = team.employeeIds.filter(
                      (id) => finalSelectedIds.includes(id)
                    ).length;

                    return (
                      <button
                        key={team.id}
                        type="button"
                        onClick={() => handleTeamSelect(team)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                          isSelected
                            ? "bg-blue-50"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                          <UsersRound className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-slate-700">
                            {team.name}
                          </p>

                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {team.employeeIds.length} active{" "}
                            {team.employeeIds.length === 1
                              ? "employee"
                              : "employees"}
                            {assignedCount > 0 &&
                              ` · ${assignedCount} assigned`}
                          </p>
                        </div>

                        {isSelected ? (
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-3 w-3" />
                          </div>
                        ) : (
                          <div className="h-5 w-5 shrink-0 rounded-full border border-slate-300" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <EmptyState
                    title="No teams found"
                    description="Try another team name or create an active team."
                  />
                )}
              </>
            )}

            {/* Employees Tab */}

            {activeTab === "employees" && (
              <>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((employee) => {
                    const isSelected =
                      finalSelectedIds.includes(employee.id);

                    const isInactive =
                      employee.status === "INACTIVE";

                    const employeeName =
                      getEmployeeName(employee);

                    return (
                      <button
                        key={employee.id}
                        type="button"
                        disabled={isInactive}
                        onClick={() =>
                          handleEmployeeSelect(employee)
                        }
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                          isInactive
                            ? "cursor-not-allowed opacity-50"
                            : isSelected
                              ? "bg-blue-50"
                              : "hover:bg-slate-50"
                        }`}
                      >
                        <EmployeeAvatar employee={employee} />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-xs font-medium text-slate-700">
                              {employeeName}
                            </p>

                            {isInactive && (
                              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[8px] font-medium text-slate-400">
                                Inactive
                              </span>
                            )}
                          </div>

                          <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
                            <p className="truncate text-[10px] text-slate-400">
                              {employee.designation ||
                                employee.department ||
                                "Employee"}
                            </p>

                            {employee.employee_code && (
                              <>
                                <span className="text-[9px] text-slate-300">
                                  •
                                </span>

                                <p className="shrink-0 text-[9px] text-slate-400">
                                  {employee.employee_code}
                                </p>
                              </>
                            )}
                          </div>
                        </div>

                        {isSelected ? (
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-3 w-3" />
                          </div>
                        ) : (
                          <div className="h-5 w-5 shrink-0 rounded-full border border-slate-300" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <EmptyState
                    title="No employees found"
                    description="Try a different employee name, department or code."
                  />
                )}
              </>
            )}
          </div>

          {/* Footer */}

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-2">
            <p className="text-[10px] text-slate-400">
              {selectedEmployees.length} employee
              {selectedEmployees.length !== 1 ? "s" : ""} selected
            </p>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearch("");
              }}
              className="rounded-md bg-blue-600 px-2.5 py-1.5 text-[10px] font-medium text-white transition hover:bg-blue-700"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ========================= Empty State ========================= */

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="px-4 py-8 text-center">
      <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
        <Search className="h-4 w-4 text-slate-400" />
      </div>

      <p className="text-xs font-medium text-slate-600">
        {title}
      </p>

      <p className="mt-1 text-[10px] text-slate-400">
        {description}
      </p>
    </div>
  );
}

/* ========================= Employee Avatar ========================= */

function EmployeeAvatar({
  employee,
}: {
  employee: TaskEmployee;
}) {
  const employeeName = getEmployeeName(employee);

  if (employee.profile_image) {
    return (
      <img
        src={employee.profile_image}
        alt={employeeName}
        className="h-9 w-9 shrink-0 rounded-full object-cover"
      />
    );
  }

  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-semibold text-blue-600">
      {getEmployeeInitials(employee)}
    </div>
  );
}

/* ========================= Helpers ========================= */

function getEmployeeName(employee: TaskEmployee) {
  if (employee.name?.trim()) {
    return employee.name.trim();
  }

  const fullName = [
    employee.first_name,
    employee.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || "Employee";
}

function getEmployeeInitials(employee: TaskEmployee) {
  const name = getEmployeeName(employee);

  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "EM"
  );
}
