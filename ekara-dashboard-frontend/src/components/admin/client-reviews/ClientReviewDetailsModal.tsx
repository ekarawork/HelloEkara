"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  X,
  Star,
  CalendarDays,
  Clock3,
  UserRound,
  Mail,
  MessageSquareText,
  Heart,
  ExternalLink,
} from "lucide-react";

import type {
  ClientReviewTableRecord,
} from "./ClientReviewTable";

/* =========================================================
   TYPES
========================================================= */

interface ClientReviewDetailsModalProps {
  isOpen: boolean;
  review: ClientReviewTableRecord | null;
  onClose: () => void;
}

/* =========================================================
   HELPERS
========================================================= */

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function formatMonth(value?: string | null) {
  if (!value) return "—";

  const date = new Date(`${value.substring(0, 7)}-01T00:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function getInitials(name?: string | null) {
  if (!name?.trim()) return "C";

  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "C"
  );
}

function getEmoji(value?: string | null) {
  const emojis: Record<string, string> = {
    angry: "😠",
    sad: "😢",
    unhappy: "🙁",
    sleepy: "😴",
    neutral: "😐",
    happy: "😊",
    excited: "🤩",
    love: "😍",
    fire: "🔥",
    rocket: "🚀",
  };

  return value ? emojis[value.toLowerCase()] || "😊" : "😊";
}

function getRatingColor(rating: number) {
  if (rating >= 8) {
    return "text-emerald-600";
  }

  if (rating >= 5) {
    return "text-amber-600";
  }

  return "text-rose-600";
}

/* =========================================================
   INFO ITEM
========================================================= */

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-gray-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function ClientReviewDetailsModal({
  isOpen,
  review,
  onClose,
}: ClientReviewDetailsModalProps) {
  const client = review?.client || {};

  const clientName = client.name || "Unknown Client";

  const rating = Math.min(
    10,
    Math.max(0, Number(review?.rating) || 0)
  );

  const profileImage = client.profile_photo || null;

  const selectedEmoji = review?.selected_emoji;

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && review && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/50 p-3 backdrop-blur-sm sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-review-modal-title"
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="relative shrink-0 border-b border-gray-100 bg-gradient-to-r from-[#2E3192]/5 via-white to-indigo-50/60 px-5 py-5 sm:px-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
                    <MessageSquareText size={22} />
                  </div>

                  <div>
                    <h2
                      id="client-review-modal-title"
                      className="text-lg font-bold text-gray-900"
                    >
                      Client Review Details
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Complete monthly client feedback information
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close review details"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* Client Profile */}
              <div className="rounded-xl border border-gray-100 bg-white p-4">
                <div className="flex items-center gap-3">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={clientName}
                      className="h-14 w-14 shrink-0 rounded-full border border-gray-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#2E3192]/10 text-base font-bold text-[#2E3192]">
                      {getInitials(client.name)}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-gray-900">
                      {clientName}
                    </h3>

                    {client.email && (
                      <p className="mt-1 truncate text-xs text-gray-400">
                        {client.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Review Information */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-gray-800">
                  Review Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoItem
                    icon={CalendarDays}
                    label="Review Month"
                    value={formatMonth(review.review_month)}
                  />

                  <InfoItem
                    icon={Clock3}
                    label="Submitted Date"
                    value={formatDate(review.submitted_at)}
                  />

                  <InfoItem
                    icon={UserRound}
                    label="Client Name"
                    value={clientName}
                  />

                  <InfoItem
                    icon={Mail}
                    label="Email Address"
                    value={client.email}
                  />
                </div>
              </div>

              {/* Rating */}
              <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">
                      Client Rating
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Overall experience rating out of 10
                    </p>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-3xl font-extrabold ${getRatingColor(
                        rating
                      )}`}
                    >
                      {rating}
                      <span className="text-sm font-semibold text-gray-400">
                        /10
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1">
                  {Array.from({ length: 10 }).map((_, index) => (
                    <Star
                      key={index}
                      size={21}
                      strokeWidth={1.8}
                      className={
                        index < rating
                          ? "fill-amber-400 text-amber-400"
                          : "fill-gray-200 text-gray-200"
                      }
                    />
                  ))}
                </div>
              </div>

              {/* Feedback */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <MessageSquareText
                    size={17}
                    className="text-[#2E3192]"
                  />

                  <h3 className="text-sm font-bold text-gray-800">
                    Client Feedback
                  </h3>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-4">
                  <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-600">
                    {review.review_text || "No feedback provided."}
                  </p>
                </div>
              </div>

              {/* Additional Feedback */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-white p-4">
                  <div className="flex items-center gap-2">
                    <Heart size={16} className="text-rose-500" />

                    <h3 className="text-xs font-bold text-gray-700">
                      Selected Emoji
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-3xl">
                      {getEmoji(selectedEmoji)}
                    </span>

                    <span className="text-xs font-medium capitalize text-gray-500">
                      {selectedEmoji || "Not specified"}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-white p-4">
                  <div className="flex items-center gap-2">
                    <ExternalLink
                      size={16}
                      className="text-[#2E3192]"
                    />

                    <h3 className="text-xs font-bold text-gray-700">
                      How They Found EKARA
                    </h3>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-gray-800">
                    {review.heard_about_us || "Not specified"}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:px-6">
              <p className="text-[11px] text-gray-400">
                Review ID: {review.uuid || review.id}
              </p>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#252879]"
              >
                <X size={15} />
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}