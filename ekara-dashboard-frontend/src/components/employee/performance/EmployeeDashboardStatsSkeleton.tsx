
"use client";

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeDashboardStatsSkeleton() {
  return (
    <section className="w-full animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-start justify-between gap-4">
              {/* Content Skeleton */}

              <div className="min-w-0 flex-1 space-y-3">
                {/* Title */}

                <div className="h-4 w-28 rounded bg-slate-200" />

                {/* Value */}

                <div className="h-8 w-20 rounded-lg bg-slate-200" />

                {/* Description */}

                <div className="h-3 w-40 max-w-full rounded bg-slate-100" />
              </div>

              {/* Icon Skeleton */}

              <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-200" />
            </div>

            {/* Subtle bottom line */}

            <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-1/2 rounded-full bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
