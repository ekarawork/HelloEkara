
"use client";

import {
  CheckCircle2,
  X,
  AlertCircle,
} from "lucide-react";

import type {
  SocialCalendarPost,
  SocialCalendarPlatform,
} from "@/src/types/admin/socialCalendar.types";

/* ========================= TYPES ========================= */

interface SocialCalendarPublishModalProps {
  open: boolean;
  post: SocialCalendarPost | null;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/* ========================= LABELS ========================= */

const platformLabels: Record<SocialCalendarPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

/* ========================= COMPONENT ========================= */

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

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 px-4 py-6 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="publish-modal-title"
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50">
              <CheckCircle2
                size={21}
                className="text-green-600"
              />
            </div>

            <div>
              <h2
                id="publish-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Confirm Published Post
              </h2>

              <p className="text-xs text-slate-500">
                Social Calendar
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY */}

        <div className="space-y-4 px-5 py-5">
          <p className="text-sm leading-6 text-slate-600">
            Have you actually published this post on the selected
            social media platform?
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Selected platform
              </span>

              <span className="text-sm font-semibold text-slate-800">
                {platformLabels[post.platform]}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Current status
              </span>

              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                {post.status}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3">
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-xs leading-5 text-amber-800">
              Only confirm if this post has already been published
              successfully on the selected social media platform.
              This action will update its status to Published.
            </p>
          </div>
        </div>

        {/* FOOTER */}

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 size={16} />

            {isLoading ? "Confirming..." : "Yes, Mark as Published"}
          </button>
        </div>
      </div>
    </div>
  );
}
