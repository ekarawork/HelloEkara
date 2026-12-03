
"use client";

export default function DataEntryDailyFormSkeleton() {
  return (
    <div className="w-full animate-pulse space-y-5">

      {/* CLIENT + SERVICE */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="h-3 w-14 rounded bg-zinc-200" />
          <div className="h-9 w-full rounded-lg bg-zinc-200" />
        </div>

        <div className="space-y-2">
          <div className="h-3 w-24 rounded bg-zinc-200" />
          <div className="h-9 w-full rounded-lg bg-zinc-200" />
        </div>
      </div>

      {/* PERFORMANCE DATE */}

      <div className="space-y-2">
        <div className="h-3 w-32 rounded bg-zinc-200" />
        <div className="h-9 w-full rounded-lg bg-zinc-200" />
      </div>

      {/* DAILY SPEND */}

      <div className="space-y-2">
        <div className="h-3 w-24 rounded bg-zinc-200" />
        <div className="h-9 w-full rounded-lg bg-zinc-200" />
      </div>

      {/* IMPRESSIONS + CLICKS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="h-3 w-32 rounded bg-zinc-200" />
          <div className="h-9 w-full rounded-lg bg-zinc-200" />
        </div>

        <div className="space-y-2">
          <div className="h-3 w-12 rounded bg-zinc-200" />
          <div className="h-9 w-full rounded-lg bg-zinc-200" />
        </div>
      </div>

      {/* LEADS */}

      <div className="space-y-2">
        <div className="h-3 w-12 rounded bg-zinc-200" />
        <div className="h-9 w-full rounded-lg bg-zinc-200" />
      </div>

      {/* INFO */}

      <div className="space-y-2 rounded-lg border border-zinc-100 bg-zinc-50 px-3 py-3">
        <div className="h-3 w-28 rounded bg-zinc-200" />
        <div className="h-3 w-full max-w-[320px] rounded bg-zinc-200" />
      </div>

      {/* FOOTER */}

      <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <div className="h-9 w-20 rounded-lg bg-zinc-200" />
        <div className="h-9 w-36 rounded-lg bg-zinc-200" />
      </div>
    </div>
  );
}
