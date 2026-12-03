
"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Loader2,
  RefreshCw,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";

import type { EmployeeTask } from "@/src/types/employee/employeeTask.types";

interface EmployeeTaskTrashProps {
  tasks: EmployeeTask[];
  isLoading?: boolean;
  isRefreshing?: boolean;
  actionLoadingId?: string | null;
  onRestore: (task: EmployeeTask) => void | Promise<void>;
  onForceDelete: (task: EmployeeTask) => void | Promise<void>;
  onRefresh?: () => void;
}

export default function EmployeeTaskTrash({
  tasks,
  isLoading = false,
  isRefreshing = false,
  actionLoadingId = null,
  onRestore,
  onForceDelete,
  onRefresh,
}: EmployeeTaskTrashProps) {
  const [selectedTask, setSelectedTask] = useState<EmployeeTask | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const formatDate = (date?: string | null) => {
    if (!date) return "Not set";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not set";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleRestore = async (task: EmployeeTask) => {
    await onRestore(task);
  };

  const handlePermanentDelete = async () => {
    if (!selectedTask) return;

    setIsConfirming(true);

    try {
      await onForceDelete(selectedTask);
      setSelectedTask(null);
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Trash
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Restore tasks or permanently remove them from your account.
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading || isRefreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>
        )}
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="mb-4 h-5 w-3/4 rounded bg-gray-200" />
              <div className="mb-2 h-3 w-full rounded bg-gray-100" />
              <div className="mb-5 h-3 w-2/3 rounded bg-gray-100" />

              <div className="flex justify-between border-t border-gray-100 pt-4">
                <div className="h-8 w-20 rounded-lg bg-gray-100" />
                <div className="h-8 w-24 rounded-lg bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        /* Empty State */
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
            <Trash2 className="h-8 w-8 text-gray-400" />
          </div>

          <h3 className="text-base font-semibold text-gray-900">
            Your Trash Is Empty
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Tasks you move to Trash will appear here. You can restore them
            whenever you need.
          </p>
        </div>
      ) : (
        /* Task List */
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {tasks.map((task) => {
            const isActionLoading = actionLoadingId === task.uuid;

            return (
              <div
                key={task.uuid}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                {/* Task Header */}
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words text-base font-semibold text-gray-900">
                      {task.title}
                    </h3>

                    {task.category && (
                      <span className="mt-2 inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        {task.category}
                      </span>
                    )}
                  </div>

                  <span className="shrink-0 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                    In Trash
                  </span>
                </div>

                {/* Description */}
                {task.description && (
                  <p className="mb-4 line-clamp-2 text-sm leading-6 text-gray-500">
                    {task.description}
                  </p>
                )}

                {/* Task Dates */}
                <div className="mb-5 grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-3">
                  <div>
                    <p className="mb-1 text-xs text-gray-500">
                      Task Date
                    </p>

                    <div className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                      <CalendarDays className="h-4 w-4 text-gray-400" />
                      {formatDate(task.task_date)}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-gray-500">
                      Due Date
                    </p>

                    <div className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                      <CalendarDays className="h-4 w-4 text-gray-400" />
                      {formatDate(task.due_date)}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => handleRestore(task)}
                    disabled={isActionLoading || isConfirming}
                    className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isActionLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RotateCcw className="h-4 w-4" />
                    )}
                    Restore
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedTask(task)}
                    disabled={isActionLoading || isConfirming}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Permanently
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Permanent Delete Confirmation Modal */}
      {selectedTask && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isConfirming
            ) {
              setSelectedTask(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="force-delete-title"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>

                <h3
                  id="force-delete-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  Delete Permanently?
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                disabled={isConfirming}
                aria-label="Close modal"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="px-6 py-6">
              <p className="text-sm leading-6 text-gray-600">
                Are you sure you want to permanently delete this task?
                This action cannot be undone.
              </p>

              <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4">
                <p className="break-words text-sm font-semibold text-gray-900">
                  {selectedTask.title}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                disabled={isConfirming}
                className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handlePermanentDelete}
                disabled={isConfirming}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete Permanently
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
