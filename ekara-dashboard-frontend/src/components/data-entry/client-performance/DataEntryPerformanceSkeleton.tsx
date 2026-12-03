
"use client";

export default function DataEntryPerformanceSkeleton() {
  return (
    <div className="w-full space-y-5 animate-pulse">

      {/* ========================= DASHBOARD STATS ========================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* Leads */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-zinc-200" />

            <div className="space-y-2">
              <div className="h-4 w-16 rounded bg-zinc-200" />
              <div className="h-7 w-20 rounded bg-zinc-200" />
            </div>
          </div>

          <div className="mt-5 h-3 w-32 rounded bg-zinc-200" />
        </div>

        {/* Spend */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-zinc-200" />

            <div className="space-y-2">
              <div className="h-4 w-16 rounded bg-zinc-200" />
              <div className="h-7 w-24 rounded bg-zinc-200" />
            </div>
          </div>

          <div className="mt-5 h-3 w-32 rounded bg-zinc-200" />
        </div>

        {/* Impressions */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-zinc-200" />

            <div className="space-y-2">
              <div className="h-4 w-24 rounded bg-zinc-200" />
              <div className="h-7 w-24 rounded bg-zinc-200" />
            </div>
          </div>

          <div className="mt-5 h-3 w-32 rounded bg-zinc-200" />
        </div>

        {/* Clicks */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-zinc-200" />

            <div className="space-y-2">
              <div className="h-4 w-16 rounded bg-zinc-200" />
              <div className="h-7 w-20 rounded bg-zinc-200" />
            </div>
          </div>

          <div className="mt-5 h-3 w-32 rounded bg-zinc-200" />
        </div>

      </div>

      {/* ========================= DAILY LEADS CHART ========================= */}

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">

        {/* Chart Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="h-5 w-28 rounded bg-zinc-200" />
            <div className="h-3 w-44 rounded bg-zinc-200" />
          </div>

          {/* Period Filter */}
          <div className="h-10 w-24 rounded-xl bg-zinc-200" />
        </div>

        {/* Chart */}
        <div className="mt-6 h-[280px] w-full sm:h-[300px]">

          <div className="flex h-full">

            {/* Y Axis */}
            <div className="flex w-10 flex-col justify-between py-1">
              <div className="h-3 w-7 rounded bg-zinc-200" />
              <div className="h-3 w-7 rounded bg-zinc-200" />
              <div className="h-3 w-7 rounded bg-zinc-200" />
              <div className="h-3 w-7 rounded bg-zinc-200" />
              <div className="h-3 w-7 rounded bg-zinc-200" />
            </div>

            {/* Chart Area */}
            <div className="relative flex-1">

              {/* Horizontal Grid Lines */}
              <div className="absolute inset-0 flex flex-col justify-between py-1">
                <div className="border-t border-dashed border-zinc-200" />
                <div className="border-t border-dashed border-zinc-200" />
                <div className="border-t border-dashed border-zinc-200" />
                <div className="border-t border-dashed border-zinc-200" />
                <div className="border-t border-dashed border-zinc-200" />
              </div>

              {/* Fake Chart Area */}
              <div className="absolute inset-x-0 bottom-0 top-4 overflow-hidden">
                <div className="absolute bottom-0 left-0 h-[65%] w-full rounded-t-[50%] bg-zinc-200/70" />

                {/* Fake Line */}
                <div className="absolute bottom-[65%] left-0 right-0 h-1 rounded-full bg-zinc-200" />
              </div>

            </div>
          </div>

          {/* X Axis */}
          <div className="ml-10 mt-3 flex justify-between">
            <div className="h-3 w-6 rounded bg-zinc-200" />
            <div className="h-3 w-6 rounded bg-zinc-200" />
            <div className="h-3 w-6 rounded bg-zinc-200" />
            <div className="h-3 w-6 rounded bg-zinc-200" />
            <div className="h-3 w-6 rounded bg-zinc-200" />
          </div>

        </div>
      </div>

    </div>
  );
}
