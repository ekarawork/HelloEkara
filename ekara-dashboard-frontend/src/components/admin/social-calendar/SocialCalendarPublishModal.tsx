"use client";

import {
  CheckCircle2,
  X,
  AlertCircle,
  Send,
  Globe2,
  Sparkles,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import type {
  SocialCalendarPost,
  SocialCalendarPlatform,
} from "@/src/types/admin/socialCalendar.types";

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarPublishModalProps {
  open: boolean;
  post: SocialCalendarPost | null;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/* =========================================================
   PLATFORM LABELS
========================================================= */

const platformLabels: Record<SocialCalendarPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarPublishModal({
  open,
  post,
  isLoading = false,
  onClose,
  onConfirm,
}: SocialCalendarPublishModalProps) {
  if (!open || !post) {
    return null;
  }

  const platformName = platformLabels[post.platform] || post.platform;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 px-4 py-6 backdrop-blur-[5px]"
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isLoading
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="publish-modal-title"
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white shadow-[0_25px_80px_-20px_rgba(15,23,42,0.35)]"
      >
        {/* =================================================
            HEADER
        ================================================= */}

        <div className="relative overflow-hidden bg-gradient-to-br from-[#2E3192] via-[#4145B5] to-[#6266D8] px-6 pb-6 pt-5">
          {/* Decorative Elements */}

          <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -right-2 -top-8 h-28 w-28 rounded-full border border-white/10" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner backdrop-blur-sm">
                <Send className="h-5 w-5 text-white" />
              </div>

              <div>
                <div className="mb-1 flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-indigo-200" />

                  <span className="text-[9px] font-semibold uppercase tracking-[2px] text-indigo-100">
                    Social Calendar
                  </span>
                </div>

                <h2
                  id="publish-modal-title"
                  className="text-lg font-bold tracking-tight text-white"
                >
                  Confirm Published Post
                </h2>

                <p className="mt-1 text-[11px] text-indigo-100">
                  Verify your post publication
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              aria-label="Close modal"
              className="rounded-xl border border-white/15 bg-white/10 p-2 text-white/80 transition-all hover:bg-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative mt-5 flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-sm">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-200" />

            <p className="text-[11px] font-medium leading-5 text-white/90">
              Please verify the publication before confirming.
            </p>
          </div>
        </div>

        {/* =================================================
            BODY
        ================================================= */}

        <div className="space-y-5 px-6 py-6">
          {/* Confirmation Message */}

          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Has this post been published successfully?
            </h3>

            <p className="mt-1.5 text-xs leading-5 text-slate-500">
              Confirm only after publishing the post on the selected
              social media platform.
            </p>
          </div>

          {/* POST INFORMATION */}

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100">
                <Globe2 className="h-3.5 w-3.5 text-[#2E3192]" />
              </div>

              <span className="text-xs font-bold text-slate-700">
                Publication Details
              </span>
            </div>

            {/* Platform */}

            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 py-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Selected Platform
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {platformName}
                </p>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-white px-3 py-2">
                <span className="text-[11px] font-bold text-[#2E3192]">
                  {platformName}
                </span>
              </div>
            </div>

            {/* Current Status */}

            <div className="flex items-center justify-between gap-3 pt-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Current Status
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {post.status}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                {post.status}
              </span>
            </div>
          </div>

          {/* WARNING */}

          <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100">
              <AlertCircle className="h-4 w-4 text-amber-600" />
            </div>

            <div>
              <p className="text-xs font-bold text-amber-900">
                Important Confirmation
              </p>

              <p className="mt-1 text-[11px] leading-[19px] text-amber-800/90">
                Only confirm if this post has already been published
                successfully. This action will update its status to
                Published.
              </p>
            </div>
          </div>
        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#5054C9] px-5 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-200/60 transition-all hover:-translate-y-0.5 hover:from-[#252879] hover:to-[#4145B5] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <CheckCircle2 className="h-4 w-4" />

              {isLoading ? "Confirming..." : "Yes, Mark as Published"}

              {!isLoading && (
                <ArrowRight className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}