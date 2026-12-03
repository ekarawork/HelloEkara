
"use client";

interface EmployeeTaskSkeletonProps {
  count?: number;
}

export default function EmployeeTaskSkeleton({
  count = 6,
}: EmployeeTaskSkeletonProps) {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          {/* Header */}
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div className="mt-1 h-5 w-5 shrink-0 rounded-md bg-gray-200" />

              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-5 w-3/4 rounded-md bg-gray-200" />
                <div className="h-3 w-1/3 rounded-md bg-gray-100" />
              </div>
            </div>

            <div className="h-7 w-24 shrink-0 rounded-full bg-gray-200" />
          </div>

          {/* Description */}
          <div className="mb-5 space-y-2">
            <div className="h-3 w-full rounded-md bg-gray-100" />
            <div className="h-3 w-4/5 rounded-md bg-gray-100" />
          </div>

          {/* Category and Priority */}
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <div className="h-6 w-20 rounded-full bg-gray-100" />
            <div className="h-6 w-16 rounded-full bg-gray-100" />
          </div>

          {/* Dates */}
          <div className="mb-5 grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-3">
            <div className="space-y-2">
              <div className="h-3 w-16 rounded bg-gray-200" />
              <div className="h-4 w-24 rounded bg-gray-100" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-16 rounded bg-gray-200" />
              <div className="h-4 w-24 rounded bg-gray-100" />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div className="h-4 w-24 rounded bg-gray-100" />

            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gray-100" />
              <div className="h-8 w-8 rounded-lg bg-gray-100" />
              <div className="h-8 w-8 rounded-lg bg-gray-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
