
"use client";

import {
  Search,
  RotateCcw,
  SlidersHorizontal,
  CalendarDays,
} from "lucide-react";

import type {
  EmployeeTaskListQuery,
  EmployeeTaskStatus,
  EmployeeTaskPriority,
} from "@/src/types/admin/employeeTask.types";

/* ========================= Props ========================= */

interface EmployeeTaskFiltersProps {
  filters: EmployeeTaskListQuery;
  onFilterChange: (
    filters: EmployeeTaskListQuery
  ) => void;
  onReset: () => void;
  employees: {
    id: number;
    first_name: string;
    last_name: string;
    employee_code: string;
  }[];
}

/* ========================= Component ========================= */

const EmployeeTaskFilters = ({
  filters,
  onFilterChange,
  onReset,
  employees,
}: EmployeeTaskFiltersProps) => {

  /* ========================= Handle Filter Change ========================= */

  const handleChange = (
    key: keyof EmployeeTaskListQuery,
    value: string | number | undefined
  ) => {
    onFilterChange({
      ...filters,
      [key]: value === "" ? undefined : value,
      page: 1,
    });
  };

  /* ========================= Active Filters ========================= */

  const hasActiveFilters = Object.entries(filters).some(
    ([key, value]) =>
      key !== "page" &&
      key !== "limit" &&
      value !== undefined &&
      value !== ""
  );

  /* ========================= Render ========================= */

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-4">

      {/* ========================= Header ========================= */}

      <div className="mb-4 flex items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
            <SlidersHorizontal size={16} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Filters
            </h3>

            <p className="text-xs text-slate-400">
              Filter employee tasks by criteria
            </p>
          </div>

        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-[#2E3192]/10 hover:text-[#2E3192]"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        )}

      </div>

      {/* ========================= Search ========================= */}

      <div className="mb-4 space-y-1.5">

        <label className="block text-xs font-medium text-slate-500">
          Search Tasks
        </label>

        <div className="relative">

          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={filters.search ?? ""}
            onChange={(event) =>
              handleChange("search", event.target.value)
            }
            placeholder="Search by task title or description..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
          />

        </div>

      </div>

      {/* ========================= Dropdown Filters ========================= */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

        {/* Employee */}

        <FilterSelect
          label="Employee"
          value={String(filters.employee_id ?? "ALL")}
          onChange={(value) =>
            handleChange(
              "employee_id",
              value === "ALL" ? undefined : Number(value)
            )
          }
        >
          <option value="ALL">All Employees</option>

          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.first_name} {employee.last_name} ({employee.employee_code})
            </option>
          ))}
        </FilterSelect>

        {/* Status */}

        <FilterSelect
          label="Status"
          value={filters.status ?? "ALL"}
          onChange={(value) =>
            handleChange(
              "status",
              value === "ALL"
                ? undefined
                : value as EmployeeTaskStatus
            )
          }
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="OVERDUE">Overdue</option>
          <option value="CANCELLED">Cancelled</option>
        </FilterSelect>

        {/* Priority */}

        <FilterSelect
          label="Priority"
          value={filters.priority ?? "ALL"}
          onChange={(value) =>
            handleChange(
              "priority",
              value === "ALL"
                ? undefined
                : value as EmployeeTaskPriority
            )
          }
        >
          <option value="ALL">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </FilterSelect>

      </div>

      {/* ========================= Date Filters ========================= */}

      <div className="mt-5 border-t border-slate-100 pt-4">

        <div className="mb-3 flex items-center gap-2">

          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
            <CalendarDays size={15} />
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-700">
              Date Filters
            </h4>

            <p className="text-[11px] text-slate-400">
              Select an exact task date or due date
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          {/* Task Date */}

          <FilterDate
            label="Task Date"
            value={filters.start_date ?? ""}
            onChange={(value) =>
              handleChange("start_date", value)
            }
          />

          {/* Due Date */}

          <FilterDate
            label="Due Date"
            value={filters.due_start_date ?? ""}
            onChange={(value) =>
              handleChange("due_start_date", value)
            }
          />

        </div>

      </div>

    </div>
  );
};

export default EmployeeTaskFilters;

/* ========================= Filter Select ========================= */

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: FilterSelectProps) {
  return (
    <div className="space-y-1.5">

      <label className="block text-xs font-medium text-slate-500">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
      >
        {children}
      </select>

    </div>
  );
}

/* ========================= Filter Date ========================= */

interface FilterDateProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function FilterDate({
  label,
  value,
  onChange,
}: FilterDateProps) {
  return (
    <div className="space-y-1.5">

      <label className="block text-xs font-medium text-slate-500">
        {label}
      </label>

      <input
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
      />

    </div>
  );
}
