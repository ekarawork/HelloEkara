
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

  const [manualSelectedIds, setManualSelectedIds] = useState<number[]>(
    selectedEmployeeIds
  );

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
                const employee = employeeMap.get(
                  member.employee_id
                );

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

    if (
      areIdsEqual(
        incomingIds,
        lastEmittedIdsRef.current
      )
    ) {
      return;
    }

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

    const nextIds = new Set(nextManualIds);

    selectedTeamIds.forEach((teamId) => {
      const team = teams.find(
        (item) => item.id === teamId
      );

      team?.employeeIds.forEach((id) => {
        nextIds.add(id);
      });
    });

    setManualSelectedIds(nextManualIds);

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

      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
              <UsersRound className="h-3.5 w-3.5" />
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-700">
              Task Assignment
            </p>
          </div>

          <p className="ml-9 mt-0.5 text-[10px] text-slate-400">
            Assign teams or individual employees.
          </p>
        </div>

        {selectedEmployees.length > 0 && (
          <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-[#2E3192]">
            {selectedEmployees.length} Selected
          </span>
        )}
      </div>

      {/* Assignment Button */}

      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => setOpen((previous) => !previous)}
        className={`group flex min-h-[64px] w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 ${
          open
            ? "border-indigo-300 bg-indigo-50/40 shadow-sm ring-2 ring-indigo-100"
            : "border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50/70 hover:shadow-sm"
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
                className="rounded-full border-[2.5px] border-white shadow-sm"
              >
                <EmployeeAvatar employee={employee} />
              </div>
            ))}

            {selectedEmployees.length > 3 && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[2.5px] border-white bg-indigo-100 text-[10px] font-bold text-[#2E3192]">
                +{selectedEmployees.length - 3}
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192] transition-colors group-hover:bg-indigo-100">
            <UserRound className="h-[18px] w-[18px]" />
          </div>
        )}

        {/* Assignment Information */}

        <div className="min-w-0 flex-1">
          {loading ? (
            <>
              <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
              <div className="mt-2 h-2.5 w-20 animate-pulse rounded bg-slate-100" />
            </>
          ) : selectedEmployees.length > 0 ? (
            <>
              <p className="truncate text-xs font-bold text-slate-800">
                {selectedEmployees.length}{" "}
                {selectedEmployees.length === 1
                  ? "Employee Assigned"
                  : "Employees Assigned"}
              </p>

              <p className="mt-1 truncate text-[10px] text-slate-400">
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
              <p className="text-xs font-semibold text-slate-700">
                Assign Employees or Teams
              </p>

              <p className="mt-1 text-[10px] text-slate-400">
                Click to select team members
              </p>
            </>
          )}
        </div>

        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all ${
          open
            ? "bg-indigo-100 text-[#2E3192]"
            : "bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-[#2E3192]"
        }`}>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {/* Selected Employee Chips */}

      {selectedEmployees.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {selectedEmployees.map((employee) => (
            <div
              key={employee.id}
              className="group flex max-w-full items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 py-1 pl-2 pr-1.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50"
            >
              <span className="max-w-[150px] truncate text-[10px] font-semibold text-[#2E3192]">
                {getEmployeeName(employee)}
              </span>

              <button
                type="button"
                disabled={disabled || loading}
                onClick={() => handleRemove(employee.id)}
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-indigo-400 transition hover:bg-red-100 hover:text-red-600 disabled:cursor-not-allowed"
                aria-label={`Remove ${getEmployeeName(employee)}`}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Dropdown */}

      {open && !disabled && !loading && (
        <div className="relative z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.10)]">
          {/* Dropdown Header */}

          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <div>
              <p className="text-[11px] font-bold text-slate-800">
                Assign Members
              </p>

              <p className="mt-0.5 text-[9px] text-slate-400">
                Select teams or employees
              </p>
            </div>

            <span className="rounded-md bg-indigo-50 px-2 py-1 text-[9px] font-bold text-[#2E3192]">
              {selectedEmployees.length} Assigned
            </span>
          </div>

          {/* Search */}

          <div className="border-b border-slate-100 p-2.5">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-50">
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${
                  activeTab === "teams" ? "teams" : "employees"
                }...`}
                autoFocus
                className="h-9 w-full bg-transparent text-[11px] font-medium text-slate-700 outline-none placeholder:font-normal placeholder:text-slate-400"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {/* Tabs */}

          <div className="flex gap-1 border-b border-slate-100 bg-white px-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab("teams");
                setSearch("");
              }}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-t-lg px-3 py-2.5 text-[11px] font-semibold transition ${
                activeTab === "teams"
                  ? "bg-indigo-50/70 text-[#2E3192] after:absolute after:bottom-0 after:left-3 after:right-3 after:h-[2px] after:rounded-full after:bg-[#2E3192]"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Teams

              {selectedTeamIds.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-100 px-1 text-[9px] font-bold text-[#2E3192]">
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
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-t-lg px-3 py-2.5 text-[11px] font-semibold transition ${
                activeTab === "employees"
                  ? "bg-indigo-50/70 text-[#2E3192] after:absolute after:bottom-0 after:left-3 after:right-3 after:h-[2px] after:rounded-full after:bg-[#2E3192]"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
              }`}
            >
              <UserRound className="h-3.5 w-3.5" />
              Employees

              {selectedEmployees.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-100 px-1 text-[9px] font-bold text-[#2E3192]">
                  {selectedEmployees.length}
                </span>
              )}
            </button>
          </div>

          {/* List */}

          <div className="max-h-60 overflow-y-auto p-2">
            {/* Clear All */}

            {selectedEmployees.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="mb-2 flex w-full items-center gap-3 rounded-lg border border-red-100 bg-red-50/50 px-3 py-2 text-left transition hover:border-red-200 hover:bg-red-50"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-red-500 shadow-sm">
                  <X className="h-3.5 w-3.5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-red-600">
                    Clear all assignments
                  </p>

                  <p className="mt-0.5 text-[9px] text-red-400">
                    Remove all selected teams and employees
                  </p>
                </div>
              </button>
            )}

            {/* Teams Tab */}

            {activeTab === "teams" && (
              <>
                {teamsLoading ? (
                  <div className="space-y-2 p-2">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="h-14 animate-pulse rounded-lg bg-slate-100"
                      />
                    ))}
                  </div>
                ) : filteredTeams.length > 0 ? (
                  <div className="space-y-1">
                    {filteredTeams.map((team) => {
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
                          className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-all ${
                            isSelected
                              ? "border-indigo-100 bg-indigo-50/80"
                              : "border-transparent hover:border-slate-100 hover:bg-slate-50"
                          }`}
                        >
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                            isSelected
                              ? "bg-indigo-100 text-[#2E3192]"
                              : "bg-violet-50 text-violet-600"
                          }`}>
                            <UsersRound className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-semibold text-slate-700">
                              {team.name}
                            </p>

                            <p className="mt-1 text-[9px] text-slate-400">
                              {team.employeeIds.length} active{" "}
                              {team.employeeIds.length === 1
                                ? "employee"
                                : "employees"}

                              {assignedCount > 0 &&
                                ` · ${assignedCount} assigned`}
                            </p>
                          </div>

                          {isSelected ? (
                            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2E3192] text-white shadow-sm">
                              <Check className="h-3 w-3" />
                            </div>
                          ) : (
                            <div className="h-5 w-5 shrink-0 rounded-full border border-slate-300 transition-colors group-hover:border-indigo-300" />
                          )}
                        </button>
                      );
                    })}
                  </div>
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
                  <div className="space-y-1">
                    {filteredEmployees.map((employee) => {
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
                          className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-all ${
                            isInactive
                              ? "cursor-not-allowed border-transparent opacity-45"
                              : isSelected
                                ? "border-indigo-100 bg-indigo-50/80"
                                : "border-transparent hover:border-slate-100 hover:bg-slate-50"
                          }`}
                        >
                          <div className="shrink-0 rounded-full border border-slate-100 bg-white p-0.5">
                            <EmployeeAvatar employee={employee} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex min-w-0 items-center gap-2">
                              <p className="truncate text-[11px] font-semibold text-slate-700">
                                {employeeName}
                              </p>

                              {isInactive && (
                                <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-[8px] font-semibold text-slate-400">
                                  Inactive
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex min-w-0 items-center gap-1.5">
                              <p className="truncate text-[9px] text-slate-400">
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
                            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2E3192] text-white shadow-sm">
                              <Check className="h-3 w-3" />
                            </div>
                          ) : (
                            <div className="h-5 w-5 shrink-0 rounded-full border border-slate-300" />
                          )}
                        </button>
                      );
                    })}
                  </div>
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

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-3 py-2.5">
            <div>
              <p className="text-[10px] font-semibold text-slate-700">
                {selectedEmployees.length}{" "}
                {selectedEmployees.length === 1
                  ? "Employee"
                  : "Employees"} Selected
              </p>

              <p className="mt-0.5 text-[9px] text-slate-400">
                Changes are applied automatically
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearch("");
              }}
              className="rounded-lg bg-[#2E3192] px-4 py-2 text-[10px] font-semibold text-white shadow-sm transition hover:bg-indigo-800 active:scale-[0.98]"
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
    <div className="px-4 py-9 text-center">
      <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <Search className="h-4 w-4" />
      </div>

      <p className="text-[11px] font-semibold text-slate-600">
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
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-bold text-[#2E3192]">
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
