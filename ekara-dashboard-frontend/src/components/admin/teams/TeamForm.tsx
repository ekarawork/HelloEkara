
"use client";

import {
  ChangeEvent,
  FormEvent,
  ReactNode,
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
  Users,
  Info,
  LoaderCircle,
  ShieldCheck,
  FileText,
  ChevronDown,
} from "lucide-react";

import { Poppins } from "next/font/google";

import useEmployee from "@/src/hooks/admin/useEmployee";
import useTeams from "@/src/hooks/admin/useTeams";

import type { Employee } from "@/src/types/admin/employee.types";

import type {
  CreateTeamPayload,
  Team,
  TeamStatus,
  UpdateTeamPayload,
} from "@/src/types/admin/team.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

export type TeamFormData = {
  name: string;
  description: string;
  status: TeamStatus;
  employee_ids: number[];
};

/* =========================================================
   PROPS
========================================================= */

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

/* =========================================================
   DEFAULT FORM DATA
========================================================= */

const defaultFormData: TeamFormData = {
  name: "",
  description: "",
  status: "ACTIVE",
  employee_ids: [],
};

/* =========================================================
   COMPONENT
========================================================= */

export default function TeamForm({
  isOpen,
  team,
  onClose,
  onSubmit,
  isSubmitting = false,
  error = null,
}: TeamFormProps) {
  const isEditMode = Boolean(team);

  const { getEmployees } = useEmployee();

  const { getTeam } = useTeams();

  /* =====================================================
     FORM STATE
  ===================================================== */

  const [formData, setFormData] =
    useState<TeamFormData>(defaultFormData);

  const [employees, setEmployees] = useState<Employee[]>([]);

  const [employeeSearch, setEmployeeSearch] = useState("");

  const [isEmployeesLoading, setIsEmployeesLoading] =
    useState(false);

  const [isTeamLoading, setIsTeamLoading] = useState(false);

  const [validationError, setValidationError] =
    useState<string | null>(null);

    const [isStatusDropdownOpen, setIsStatusDropdownOpen] =
  useState(false);
  /* =====================================================
     INITIAL DATA
  ===================================================== */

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
          ...defaultFormData,
          employee_ids: [],
        });

        setIsTeamLoading(false);
        return;
      }

      setIsTeamLoading(true);

      try {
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
      } finally {
        if (isMounted) {
          setIsTeamLoading(false);
        }
      }
    };

    initializeForm();

    return () => {
      isMounted = false;
    };
  }, [isOpen, team?.uuid, getTeam]);

  /* =====================================================
     FETCH ACTIVE EMPLOYEES
  ===================================================== */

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

  /* =====================================================
     FILTER EMPLOYEES
  ===================================================== */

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

  /* =====================================================
     SELECTED COUNT
  ===================================================== */

  const selectedCount = formData.employee_ids.length;

  /* =====================================================
     INPUT CHANGE
  ===================================================== */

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

  /* =====================================================
     STATUS CHANGE
  ===================================================== */

const handleStatusChange = (value: TeamStatus) => {
  setFormData((previous) => ({
    ...previous,
    status: value,
  }));

  setValidationError(null);
  setIsStatusDropdownOpen(false);
};

  /* =====================================================
     EMPLOYEE SELECTION
  ===================================================== */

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

  /* =====================================================
     SELECT ALL VISIBLE
  ===================================================== */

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

  /* =====================================================
     EMPLOYEE NAME
  ===================================================== */

  const getEmployeeName = (employee: Employee) => {
    const name =
      `${employee.first_name || ""} ${
        employee.last_name || ""
      }`.trim();

    return name || "Unnamed Employee";
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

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

  /* =====================================================
     RENDER
  ===================================================== */

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[100] box-border flex w-screen max-w-[100vw] items-center justify-center overflow-x-hidden overflow-y-auto bg-slate-950/50 px-3 py-3 backdrop-blur-[3px] sm:px-5 sm:py-5`}
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSubmitting
        ) {
          onClose?.();
        }
      }}
    >
      <div className="relative flex max-h-[calc(100dvh-24px)] w-full min-w-0 max-w-[760px] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.25)] sm:max-h-[calc(100dvh-40px)]">

        {/* TOP ACCENT */}

        <div className="absolute left-0 right-0 top-0 z-20 h-[3px] bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* HEADER */}

        <div className="shrink-0 border-b border-slate-100 bg-white px-4 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-6">
          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] sm:h-12 sm:w-12">
              {isEditMode ? (
                <UsersRound
                  size={21}
                  strokeWidth={1.8}
                />
              ) : (
                <Users
                  size={21}
                  strokeWidth={1.8}
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                {isEditMode ? "Edit Team" : "Create New Team"}
              </h2>

              <p className="mt-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
                {isEditMode
                  ? "Update team information and manage team members."
                  : "Create a team and assign employees to organize your workforce."}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close form"
              disabled={isSubmitting}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-all duration-200 hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={17} />
            </button>

          </div>
        </div>

        {/* ERROR */}

        {(validationError || error) && (
          <div className="mx-4 mt-3 flex shrink-0 items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[10px] font-medium leading-relaxed text-red-600 sm:mx-6 sm:text-xs">
            <Info
              size={15}
              className="mt-0.5 shrink-0"
            />

            <span>{validationError || error}</span>
          </div>
        )}

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div
            className="
              min-h-0 flex-1 overflow-y-auto overscroll-contain
              px-4 py-4 sm:px-6 sm:py-5
              [&::-webkit-scrollbar]:w-[5px]
              [&::-webkit-scrollbar-track]:bg-slate-50
              [&::-webkit-scrollbar-thumb]:rounded-full
              [&::-webkit-scrollbar-thumb]:bg-indigo-200
              hover:[&::-webkit-scrollbar-thumb]:bg-[#2E3192]
              [scrollbar-color:#c7d2fe_#f8fafc]
              [scrollbar-width:thin]
            "
          >
            <div className="space-y-5">

              {/* TEAM INFORMATION */}

              <FormSection
                title="Team Information"
                description="Enter the basic details and identity of your team."
                icon={<UsersRound size={15} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <div className="min-w-0 sm:col-span-2">
                    <FormField
                      label="Team name"
                      name="name"
                      placeholder="e.g. Design Team"
                      value={formData.name}
                      onChange={handleChange}
                      icon={<UsersRound size={16} />}
                      disabled={isSubmitting || isTeamLoading}
                      required
                      maxLength={150}
                    />
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <FormLabel>
                      Description
                    </FormLabel>

                    <div className="group relative mt-1.5">
                      <div className="pointer-events-none absolute left-3 top-3 z-[1] text-slate-400 transition-colors group-focus-within:text-[#2E3192]">
                        <FileText size={16} />
                      </div>

                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Write a short description about this team..."
                        rows={4}
                        maxLength={5000}
                        disabled={isSubmitting || isTeamLoading}
                        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-10 pr-3 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    </div>

                    <p className="mt-1.5 text-right text-[9px] text-slate-400">
                      {formData.description.length}/5000
                    </p>
                  </div>

                </div>
              </FormSection>

                {/* TEAM SETTINGS */}

                <FormSection
                  title="Team Settings"
                  description="Manage the current status of your team."
                  icon={<ShieldCheck size={15} />}
                >
                  <CustomStatusSelect
                    label="Team status"
                    value={formData.status}
                    selectedLabel={
                      formData.status === "ACTIVE"
                        ? "Active"
                        : "Inactive"
                    }
                    disabled={isSubmitting || isTeamLoading}
                    isOpen={isStatusDropdownOpen}
                    onToggle={() =>
                      setIsStatusDropdownOpen((previous) => !previous)
                    }
                    onClose={() => setIsStatusDropdownOpen(false)}
                    onSelect={(value) =>
                      handleStatusChange(value as TeamStatus)
                    }
                  />
                </FormSection>

              {/* TEAM MEMBERS */}

              <FormSection
                title="Team Members"
                description="Search and select active employees to add to this team."
                icon={<Users size={15} />}
              >
                {/* SELECTED COUNT */}

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3 py-3">

                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                      <UsersRound size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-slate-700">
                        Selected employees
                      </p>

                      <p className="mt-0.5 text-[9px] text-slate-400">
                        Team member assignment
                      </p>
                    </div>
                  </div>

                  <div className="flex h-8 min-w-9 items-center justify-center rounded-lg bg-[#2E3192] px-2.5 text-xs font-bold text-white shadow-sm">
                    {selectedCount}
                  </div>

                </div>

                {/* SEARCH */}

                <div className="relative mt-3">
                  <Search
                    size={16}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#2E3192]"
                  />

                  <input
                    type="text"
                    value={employeeSearch}
                    onChange={(event) =>
                      setEmployeeSearch(event.target.value)
                    }
                    placeholder="Search by name, email or employee code..."
                    disabled={isSubmitting || isEmployeesLoading}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3 text-[10px] font-medium text-slate-700 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[11px]"
                  />
                </div>

                {/* LIST TOOLBAR */}

                {!isEmployeesLoading &&
                  filteredEmployees.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

                      <span className="text-[9px] font-medium text-slate-400">
                        {filteredEmployees.length} employees available
                      </span>

                      <button
                        type="button"
                        onClick={handleSelectAll}
                        disabled={isSubmitting || isTeamLoading}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-[#2E3192] transition-colors hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check size={13} />

                        {filteredEmployees.every((employee) =>
                          formData.employee_ids.includes(employee.id)
                        )
                          ? "Deselect all"
                          : "Select all"}
                      </button>

                    </div>
                  )}

                {/* EMPLOYEE LIST */}

                <div className="mt-2 max-h-[280px] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.025)] [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-indigo-200 [scrollbar-width:thin]">

                  {isEmployeesLoading || isTeamLoading ? (
                    <div className="space-y-3 p-4">
                      {[1, 2, 3, 4].map((item) => (
                        <div
                          key={item}
                          className="flex animate-pulse items-center gap-3"
                        >
                          <div className="h-10 w-10 rounded-xl bg-slate-100" />

                          <div className="flex-1 space-y-2">
                            <div className="h-2.5 w-32 rounded bg-slate-100" />
                            <div className="h-2 w-44 rounded bg-slate-100" />
                          </div>

                          <div className="h-5 w-5 rounded-md bg-slate-100" />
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
                            aria-pressed={isSelected}
                            className={`group flex w-full items-center gap-3 px-3 py-3 text-left transition-all duration-200 sm:px-3.5 ${
                              isSelected
                                ? "bg-indigo-50/70"
                                : "bg-white hover:bg-slate-50"
                            } disabled:cursor-not-allowed disabled:opacity-60`}
                          >

                            {/* AVATAR */}

                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border text-[10px] font-semibold transition-colors ${
                                isSelected
                                  ? "border-indigo-100 bg-white text-[#2E3192]"
                                  : "border-slate-100 bg-slate-100 text-slate-500"
                              }`}
                            >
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

                            {/* EMPLOYEE DETAILS */}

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

                            {/* SELECTED BADGE */}

                            <div
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                                isSelected
                                  ? "border-[#2E3192] bg-[#2E3192] text-white shadow-sm"
                                  : "border-slate-300 bg-white text-transparent group-hover:border-indigo-300"
                              }`}
                            >
                              <Check
                                size={13}
                                strokeWidth={2.5}
                              />
                            </div>

                          </button>
                        );
                      })}

                    </div>
                  ) : (
                    <div className="px-4 py-10 text-center">

                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-300">
                        <UserRound size={23} strokeWidth={1.6} />
                      </div>

                      <p className="mt-3 text-[11px] font-semibold text-slate-600">
                        No employees found
                      </p>

                      <p className="mt-1 text-[9px] leading-relaxed text-slate-400">
                        Try another search or add active employees.
                      </p>

                    </div>
                  )}

                </div>

                {/* INFO */}

                <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
                  <Info
                    size={13}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />

                  <p className="text-[9px] leading-relaxed text-slate-500">
                    Employees can belong to multiple teams. Selecting or
                    deselecting employees will update the team membership
                    when you save.
                  </p>
                </div>

              </FormSection>

              {/* INFORMATION */}

              <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  <Info size={16} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                    Team information
                  </p>

                  <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
                    {isEditMode
                      ? "Review the team details and selected employees before updating the team."
                      : "Please review the team name, status and assigned employees before creating the team."}
                  </p>
                </div>

              </div>

            </div>
          </div>

          {/* FOOTER */}

          <div className="z-10 shrink-0 border-t border-slate-100 bg-white px-4 py-3.5 sm:px-6">
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting || isTeamLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting || isTeamLoading ? (
                  <>
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                    Saving...
                  </>
                ) : (
                  isEditMode
                    ? "Update Team"
                    : "Create Team"
                )}
              </button>

            </div>
          </div>

        </form>
      </div>
    </div>
  );
}

/* =========================================================
   FORM SECTION
========================================================= */

function FormSection({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">

      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-[11px] font-bold text-slate-800 sm:text-xs">
            {title}
          </h3>

          <p className="mt-0.5 text-[9px] text-slate-400 sm:text-[10px]">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  type?: string;
  icon?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  onChange: (
    event: ChangeEvent<HTMLInputElement>
  ) => void;
}

function FormField({
  label,
  name,
  value,
  placeholder,
  type = "text",
  icon,
  disabled = false,
  required = false,
  maxLength,
  onChange,
}: FormFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel>
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </FormLabel>

      <div className="group relative mt-1.5">

        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 z-[1] flex -translate-y-1/2 items-center justify-center text-slate-400 transition-colors duration-200 group-focus-within:text-[#2E3192]">
            {icon}
          </div>
        )}

        <input
          type={type}
          name={name}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          required={required}
          onChange={onChange}
          disabled={disabled}
          className={`h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            icon ? "pl-10 pr-3" : "px-3"
          }`}
        />

      </div>
    </div>
  );
}

/* =========================================================
   FORM LABEL
========================================================= */

function FormLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <label className="block text-[10px] font-semibold text-slate-600 sm:text-[11px]">
      {children}
    </label>
  );
}


/* =========================================================
   CUSTOM STATUS SELECT
========================================================= */

interface CustomStatusSelectProps {
  label: string;
  value: string;
  selectedLabel: string;
  disabled?: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelect: (value: string) => void;
}

function CustomStatusSelect({
  label,
  value,
  selectedLabel,
  disabled = false,
  isOpen,
  onToggle,
  onClose,
  onSelect,
}: CustomStatusSelectProps) {
  const options = [
    {
      value: "ACTIVE",
      label: "Active",
    },
    {
      value: "INACTIVE",
      label: "Inactive",
    },
  ];

  return (
    <div className="relative min-w-0">

      <FormLabel>
        {label}
      </FormLabel>

      {/* SELECT TRIGGER */}

      <button
        type="button"
        disabled={disabled}
        onClick={onToggle}
        className={`group mt-1.5 flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
          isOpen
            ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
            : ""
        }`}
      >
        <span className="min-w-0 truncate text-[11px] font-medium text-slate-700">
          {selectedLabel}
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-slate-400 transition-transform duration-200 group-hover:text-[#2E3192] ${
            isOpen
              ? "rotate-180 text-[#2E3192]"
              : ""
          }`}
        />
      </button>

      {/* DROPDOWN OPTIONS */}

      {isOpen && (
        <>
          <button
            type="button"
            aria-label={`Close ${label} dropdown`}
            onClick={onClose}
            className="fixed inset-0 z-[110] cursor-default bg-transparent"
          />

          <div className="absolute left-0 top-[calc(100%+10px)] z-[120] max-h-[260px] w-full overflow-y-auto rounded-[18px] border border-slate-200 bg-white p-2 shadow-[0_15px_45px_rgba(15,23,42,0.16)]">

            <div className="space-y-1">

              {options.map((option) => {
                const isSelected =
                  value === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      onSelect(option.value)
                    }
                    className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-150 ${
                      isSelected
                        ? "bg-indigo-50 text-[#2E3192]"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#2E3192]"
                    }`}
                  >
                    <span className="text-[11px] font-medium">
                      {option.label}
                    </span>

                    {isSelected && (
                      <Check
                        size={15}
                        strokeWidth={2.5}
                        className="shrink-0 text-[#2E3192]"
                      />
                    )}
                  </button>
                );
              })}

            </div>

          </div>
        </>
      )}

    </div>
  );
}