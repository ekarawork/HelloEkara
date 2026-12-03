
"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  X,
  UsersRound,
  Search,
  Check,
  UserRound,
} from "lucide-react";

import useEmployee from "@/src/hooks/admin/useEmployee";
import useTeams from "@/src/hooks/admin/useTeams";
import type { Employee } from "@/src/types/admin/employee.types";

import type {
  CreateTeamPayload,
  Team,
  TeamStatus,
  UpdateTeamPayload,
} from "@/src/types/admin/team.types";

/* ========================= Types ========================= */

export type TeamFormData = {
  name: string;
  description: string;
  status: TeamStatus;
  employee_ids: number[];
};

/* ========================= Props ========================= */

interface TeamFormProps {
  isOpen: boolean;

  team?: Team | null;

  onClose?: () => void;

  onSubmit?: (
    data: CreateTeamPayload | UpdateTeamPayload
  ) => void | Promise<void>;

  isSubmitting?: boolean;

  error?: string | null;
}

/* ========================= Component ========================= */

export default function TeamForm({
  isOpen,
  team,
  onClose,
  onSubmit,
  isSubmitting = false,
  error = null,
}: TeamFormProps) {
  const isEditMode = Boolean(team);

  const {
    getEmployees,
  } = useEmployee();


  const {
  getTeam,
} = useTeams();

  /* ========================= Form State ========================= */

  const [formData, setFormData] = useState<TeamFormData>({
    name: "",
    description: "",
    status: "ACTIVE",
    employee_ids: [],
  });

  const [employees, setEmployees] = useState<Employee[]>([]);

  const [employeeSearch, setEmployeeSearch] = useState("");

  const [isEmployeesLoading, setIsEmployeesLoading] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(
    null
  );

  /* ========================= Initial Data ========================= */

/* ========================= Initial Data ========================= */

useEffect(() => {
  if (!isOpen) {
    return;
  }

  let isMounted = true;

  const initializeForm = async () => {
    setEmployeeSearch("");
    setValidationError(null);

    if (!team) {
      setFormData({
        name: "",
        description: "",
        status: "ACTIVE",
        employee_ids: [],
      });

      return;
    }

    // Fetch complete team details for edit mode
    const teamDetails = await getTeam(team.uuid);

    if (!isMounted) {
      return;
    }

    const selectedTeam = teamDetails || team;

    const existingEmployeeIds =
      selectedTeam.teamMembers?.map(
        (member) => Number(member.employee_id)
      ) ?? [];

    setFormData({
      name: selectedTeam.name || "",
      description: selectedTeam.description || "",
      status: selectedTeam.status || "ACTIVE",
      employee_ids: existingEmployeeIds,
    });
  };

  initializeForm();

  return () => {
    isMounted = false;
  };
}, [isOpen, team?.uuid, getTeam]);

  /* ========================= Fetch Active Employees ========================= */

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let isMounted = true;

    const fetchEmployees = async () => {
      setIsEmployeesLoading(true);

      try {
        const response = await getEmployees({
          page: 1,
          limit: 100,
          status: "ACTIVE",
        });

        if (!isMounted) {
          return;
        }

        setEmployees(response?.rows ?? []);
      } finally {
        if (isMounted) {
          setIsEmployeesLoading(false);
        }
      }
    };

    fetchEmployees();

    return () => {
      isMounted = false;
    };
  }, [isOpen, getEmployees]);

  /* ========================= Filter Employees ========================= */

  const filteredEmployees = useMemo(() => {
    const searchValue = employeeSearch.trim().toLowerCase();

    if (!searchValue) {
      return employees;
    }

    return employees.filter((employee) => {
      const name =
        `${employee.first_name || ""} ${
          employee.last_name || ""
        }`.toLowerCase();

      const email = employee.email?.toLowerCase() || "";

      const employeeCode =
        employee.employee_code?.toLowerCase() || "";

      return (
        name.includes(searchValue) ||
        email.includes(searchValue) ||
        employeeCode.includes(searchValue)
      );
    });
  }, [employees, employeeSearch]);

  /* ========================= Selected Employee Count ========================= */

  const selectedCount = formData.employee_ids.length;

  /* ========================= Input Change ========================= */

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError(null);
  };

  /* ========================= Status Change ========================= */

  const handleStatusChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    setFormData((previous) => ({
      ...previous,
      status: event.target.value as TeamStatus,
    }));

    setValidationError(null);
  };

  /* ========================= Employee Selection ========================= */

  const handleEmployeeToggle = (employeeId: number) => {
    setFormData((previous) => {
      const alreadySelected =
        previous.employee_ids.includes(employeeId);

      return {
        ...previous,
        employee_ids: alreadySelected
          ? previous.employee_ids.filter(
              (id) => id !== employeeId
            )
          : [...previous.employee_ids, employeeId],
      };
    });

    setValidationError(null);
  };

  /* ========================= Select All Visible ========================= */

  const handleSelectAll = () => {
    const visibleIds = filteredEmployees.map(
      (employee) => employee.id
    );

    const allSelected = visibleIds.every((id) =>
      formData.employee_ids.includes(id)
    );

    setFormData((previous) => ({
      ...previous,
      employee_ids: allSelected
        ? previous.employee_ids.filter(
            (id) => !visibleIds.includes(id)
          )
        : Array.from(
            new Set([
              ...previous.employee_ids,
              ...visibleIds,
            ])
          ),
    }));

    setValidationError(null);
  };

  /* ========================= Employee Name ========================= */

  const getEmployeeName = (employee: Employee) => {
    const name =
      `${employee.first_name || ""} ${
        employee.last_name || ""
      }`.trim();

    return name || "Unnamed Employee";
  };

  /* ========================= Submit ========================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError(null);

    const name = formData.name.trim();
    const description = formData.description.trim();

    if (!name) {
      setValidationError("Team name is required.");
      return;
    }

    if (name.length < 2) {
      setValidationError(
        "Team name must be at least 2 characters."
      );
      return;
    }

    if (name.length > 150) {
      setValidationError(
        "Team name cannot exceed 150 characters."
      );
      return;
    }

    if (description.length > 5000) {
      setValidationError(
        "Description cannot exceed 5000 characters."
      );
      return;
    }

    const payload = {
      name,
      description,
      status: formData.status,
      employee_ids: formData.employee_ids,
    };

    await onSubmit?.(payload);
  };

  /* ========================= Render ========================= */

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 px-3 py-4 backdrop-blur-[2px] sm:px-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose?.();
        }
      }}
    >
      <div className="flex max-h-[calc(100vh-32px)] w-full max-w-[650px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.22)]">

        {/* ========================= Header ========================= */}

        <div className="shrink-0 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">

            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {isEditMode ? "Edit Team" : "Create New Team"}
              </h2>

              <p className="mt-0.5 text-[10px] text-slate-400 sm:text-[11px]">
                {isEditMode
                  ? "Update team information and manage team members."
                  : "Create a team and assign employees to organize your workforce."}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              disabled={isSubmitting}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={16} strokeWidth={1.8} />
            </button>

          </div>
        </div>

        {/* ========================= Error ========================= */}

        {(validationError || error) && (
          <div className="shrink-0 border-b border-red-100 bg-red-50 px-5 py-2.5 text-[10px] text-red-600 sm:px-6">
            {validationError || error}
          </div>
        )}

        {/* ========================= Form ========================= */}

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <div className="space-y-4 px-5 py-4 sm:px-6">

            {/* ========================= Team Name ========================= */}

            <div>
              <FormLabel>
                Team name <span className="text-red-500">*</span>
              </FormLabel>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Design Team"
                maxLength={150}
                disabled={isSubmitting}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50"
              />
            </div>

            {/* ========================= Description ========================= */}

            <div>
              <FormLabel>
                Description
              </FormLabel>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write a short description about this team..."
                rows={3}
                maxLength={5000}
                disabled={isSubmitting}
                className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50"
              />

              <p className="mt-1 text-right text-[9px] text-slate-400">
                {formData.description.length}/5000
              </p>
            </div>

            {/* ========================= Status ========================= */}

            <div>
              <FormLabel>
                Team status
              </FormLabel>

              <select
                value={formData.status}
                onChange={handleStatusChange}
                disabled={isSubmitting}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition-all focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50"
              >
                <option value="ACTIVE">
                  Active
                </option>

                <option value="INACTIVE">
                  Inactive
                </option>
              </select>
            </div>

            {/* ========================= Employee Selection ========================= */}

            <div className="border-t border-slate-100 pt-4">

              {/* Heading */}

              <div className="flex flex-wrap items-center justify-between gap-2">

                <div>
                  <FormLabel>
                    Select team members
                  </FormLabel>

                  <p className="mt-1 text-[9px] text-slate-400">
                    Select one or multiple active employees.
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#F0F0FF] px-2.5 py-1.5 text-[10px] font-semibold text-[#2E3192]">
                  <UsersRound size={13} />

                  {selectedCount} selected
                </div>

              </div>

              {/* Search */}

              <div className="relative mt-3">

                <Search
                  size={15}
                  strokeWidth={1.8}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={employeeSearch}
                  onChange={(event) =>
                    setEmployeeSearch(event.target.value)
                  }
                  placeholder="Search employees..."
                  disabled={isSubmitting}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[10px] text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:bg-slate-50"
                />

              </div>

              {/* Select All */}

              {!isEmployeesLoading &&
                filteredEmployees.length > 0 && (
                  <div className="mt-3 flex items-center justify-between">

                    <span className="text-[9px] text-slate-400">
                      {filteredEmployees.length} employees available
                    </span>

                    <button
                      type="button"
                      onClick={handleSelectAll}
                      disabled={isSubmitting}
                      className="text-[10px] font-semibold text-[#2E3192] transition hover:text-[#27297f] disabled:opacity-50"
                    >
                      {filteredEmployees.every((employee) =>
                        formData.employee_ids.includes(employee.id)
                      )
                        ? "Deselect all"
                        : "Select all"}
                    </button>

                  </div>
                )}

              {/* Employee List */}

              <div className="mt-2 max-h-[230px] overflow-y-auto rounded-lg border border-slate-200">

                {isEmployeesLoading ? (
                  <div className="space-y-3 p-4">
                    {[1, 2, 3, 4].map((item) => (
                      <div
                        key={item}
                        className="flex animate-pulse items-center gap-3"
                      >
                        <div className="h-9 w-9 rounded-full bg-slate-100" />

                        <div className="flex-1 space-y-2">
                          <div className="h-2.5 w-32 rounded bg-slate-100" />
                          <div className="h-2 w-44 rounded bg-slate-100" />
                        </div>

                      </div>
                    ))}
                  </div>
                ) : filteredEmployees.length > 0 ? (
                  <div className="divide-y divide-slate-100">

                    {filteredEmployees.map((employee) => {
                      const isSelected =
                        formData.employee_ids.includes(employee.id);

                      const employeeName =
                        getEmployeeName(employee);

                      return (
                        <button
                          key={employee.id}
                          type="button"
                          onClick={() =>
                            handleEmployeeToggle(employee.id)
                          }
                          disabled={isSubmitting}
                          className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                            isSelected
                              ? "bg-[#F0F0FF]/70"
                              : "bg-white hover:bg-slate-50"
                          } disabled:cursor-not-allowed disabled:opacity-60`}
                        >

                          {/* Avatar */}

                          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">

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

                          {/* Employee Details */}

                          <div className="min-w-0 flex-1">

                            <p className="truncate text-[11px] font-semibold text-slate-800">
                              {employeeName}
                            </p>

                            <p className="mt-0.5 truncate text-[9px] text-slate-400">
                              {employee.designation ||
                                employee.department ||
                                employee.email}
                            </p>

                          </div>

                          {/* Checkbox */}

                          <div
                            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors ${
                              isSelected
                                ? "border-[#2E3192] bg-[#2E3192] text-white"
                                : "border-slate-300 bg-white text-transparent"
                            }`}
                          >
                            <Check
                              size={12}
                              strokeWidth={2.5}
                            />
                          </div>

                        </button>
                      );
                    })}

                  </div>
                ) : (
                  <div className="px-4 py-9 text-center">

                    <UserRound
                      size={22}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-[11px] font-medium text-slate-600">
                      No employees found
                    </p>

                    <p className="mt-1 text-[9px] text-slate-400">
                      Try another search or add active employees.
                    </p>

                  </div>
                )}

              </div>

              {/* Selected Summary */}

              <p className="mt-2 text-[9px] text-slate-400">
                Employees can belong to multiple teams.
              </p>

            </div>

          </div>

          {/* ========================= Footer ========================= */}

          <div className="sticky bottom-0 border-t border-slate-100 bg-white px-5 py-3 sm:px-6">
            <div className="flex items-center justify-end gap-2">

              {/* Cancel */}

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              {/* Submit */}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-[10px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#27297f] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Saving..."
                  : isEditMode
                    ? "Update Team"
                    : "Create Team"}
              </button>

            </div>
          </div>

        </form>
      </div>
    </div>
  );
}

/* ========================= Form Label ========================= */

function FormLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <label className="block text-[10px] font-medium text-slate-500">
      {children}
    </label>
  );
}
