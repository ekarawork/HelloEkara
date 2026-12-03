
"use client";

import {
  ClipboardList,
  Plus,
  Sparkles,
  RotateCcw,
  SearchX,
} from "lucide-react";

interface EmployeeTaskEmptyProps {
  onCreateTask: () => void;
  hasFilters?: boolean;
  onClearFilters?: () => void;
}

export default function EmployeeTaskEmpty({
  onCreateTask,
  hasFilters = false,
  onClearFilters,
}: EmployeeTaskEmptyProps) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center sm:px-8">

      {/* ========================= ICON ========================= */}

      <div className="relative mb-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-[#2E3192]/10 bg-[#2E3192]/[0.06]">
          {hasFilters ? (
            <SearchX
              size={30}
              className="text-[#2E3192]"
            />
          ) : (
            <ClipboardList
              size={30}
              className="text-[#2E3192]"
            />
          )}
        </div>

        {!hasFilters && (
          <div className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-indigo-100 text-[#2E3192]">
            <Sparkles size={13} />
          </div>
        )}
      </div>

      {/* ========================= HEADING ========================= */}

      <h3 className="text-base font-bold text-slate-800">
        {hasFilters
          ? "No Tasks Found"
          : "No Personal Tasks Yet"}
      </h3>

      {/* ========================= DESCRIPTION ========================= */}

      <p className="mt-1.5 max-w-md text-xs leading-5 text-slate-500">
        {hasFilters
          ? "No tasks match your current search or filters. Try adjusting your filters to see more results."
          : "You don't have any personal tasks yet. Create your first task and start organizing your daily work."}
      </p>

      {/* ========================= ACTIONS ========================= */}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">

        {hasFilters ? (
          onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/[0.04] hover:text-[#2E3192]"
            >
              <RotateCcw size={13} />
              Clear Filters
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={onCreateTask}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#252879] active:scale-[0.98]"
          >
            <Plus size={15} />
            Create Your First Task
          </button>
        )}

      </div>
    </div>
  );
}
