
"use client";

/* =========================================================
   SKELETON COMPONENT
========================================================= */

export default function DashboardSkeleton() {
  return (
    <div className="w-full space-y-6 animate-pulse">

      {/* =====================================================
          WELCOME SKELETON
      ===================================================== */}

      <section className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div className="min-w-0 flex-1 space-y-4">
            <div className="h-6 w-40 rounded-full bg-slate-200" />

            <div className="h-9 w-72 max-w-full rounded-lg bg-slate-200" />

            <div className="h-3 w-full max-w-md rounded bg-slate-100" />
          </div>

          <div className="h-16 w-48 shrink-0 rounded-xl bg-slate-100" />

        </div>
      </section>

      {/* =====================================================
          STATS SKELETON
      ===================================================== */}

      <section className="w-full">
        <div className="mb-4 h-5 w-40 rounded bg-slate-200" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={`stat-${index}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-3 w-32 rounded bg-slate-200" />
                  <div className="h-8 w-24 rounded-lg bg-slate-200" />
                  <div className="h-3 w-40 max-w-full rounded bg-slate-100" />
                </div>

                <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================
          MAIN CONTENT GRID
      ===================================================== */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* LEFT CONTENT */}

        <div className="space-y-6 xl:col-span-2">

          {/* RECENT ENTRIES SKELETON */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="h-5 w-36 rounded bg-slate-200" />
                <div className="h-3 w-52 rounded bg-slate-100" />
              </div>

              <div className="h-8 w-20 rounded-lg bg-slate-100" />
            </div>

            <div className="overflow-hidden">
              <div className="grid grid-cols-6 gap-4 border-b border-slate-100 pb-4">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={`heading-${index}`}
                    className="h-3 rounded bg-slate-200"
                  />
                ))}
              </div>

              <div className="space-y-5 pt-5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={`entry-${index}`}
                    className="grid grid-cols-6 items-center gap-4"
                  >
                    {Array.from({ length: 6 }).map((_, cellIndex) => (
                      <div
                        key={`cell-${index}-${cellIndex}`}
                        className={`h-4 rounded bg-slate-100 ${
                          cellIndex === 0 ? "w-28" : "w-16"
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

          </section>

          {/* NOTIFICATIONS SKELETON */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

            <div className="mb-5 space-y-2">
              <div className="h-5 w-36 rounded bg-slate-200" />
              <div className="h-3 w-48 rounded bg-slate-100" />
            </div>

            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={`notification-${index}`}
                  className="flex items-center gap-3"
                >
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-200" />

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3 w-40 max-w-full rounded bg-slate-200" />
                    <div className="h-3 w-full max-w-xs rounded bg-slate-100" />
                  </div>

                </div>
              ))}
            </div>

          </section>

        </div>

        {/* RIGHT SIDEBAR */}

        <div className="space-y-6">

          {/* QUICK ACTIONS SKELETON */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

            <div className="mb-5 space-y-2">
              <div className="h-5 w-32 rounded bg-slate-200" />
              <div className="h-3 w-44 rounded bg-slate-100" />
            </div>

            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={`action-${index}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"
                >
                  <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-200" />

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-3 w-28 rounded bg-slate-200" />
                    <div className="h-3 w-full max-w-36 rounded bg-slate-100" />
                  </div>

                  <div className="h-4 w-4 rounded bg-slate-100" />
                </div>
              ))}
            </div>

          </section>

          {/* PROGRESS SKELETON */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]">

            <div className="mb-6 flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-5 w-36 rounded bg-slate-200" />
                <div className="h-3 w-44 rounded bg-slate-100" />
              </div>

              <div className="h-10 w-10 rounded-xl bg-slate-200" />
            </div>

            <div className="space-y-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={`progress-${index}`}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-slate-200" />

                      <div className="space-y-2">
                        <div className="h-3 w-28 rounded bg-slate-200" />
                        <div className="h-3 w-36 rounded bg-slate-100" />
                      </div>
                    </div>

                    <div className="h-5 w-8 rounded bg-slate-200" />
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-100" />
                </div>
              ))}
            </div>

            <div className="mt-6 h-14 rounded-xl bg-slate-100" />

          </section>

        </div>

      </div>

    </div>
  );
}
