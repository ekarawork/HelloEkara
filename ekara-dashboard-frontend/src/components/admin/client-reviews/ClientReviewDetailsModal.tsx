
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
  Sparkles,
  User,
  Hash,
  Smile,
  Award,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  ClientReviewTableRecord,
} from "./ClientReviewTable";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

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
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function formatMonth(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(`${value.substring(0, 7)}-01T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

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

function getRatingConfig(rating: number) {
  if (rating >= 8) {
    return {
      label: "Excellent",
      className:
        "border-emerald-100 bg-emerald-50 text-emerald-600",
      iconClass: "bg-emerald-50 text-emerald-600",
      barClass: "bg-emerald-500",
    };
  }

  if (rating >= 5) {
    return {
      label: "Average",
      className:
        "border-amber-100 bg-amber-50 text-amber-600",
      iconClass: "bg-amber-50 text-amber-600",
      barClass: "bg-amber-500",
    };
  }

  return {
    label: "Needs improvement",
    className:
      "border-rose-100 bg-rose-50 text-rose-600",
    iconClass: "bg-rose-50 text-rose-600",
    barClass: "bg-rose-500",
  };
}

/* =========================================================
   INFO ITEM
========================================================= */

function InfoItem({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon?: React.ReactNode;
  label: string;
  value?: string | null;
  highlight?: boolean;
}) {
  return (
    <div
      className="
        flex min-w-0 items-start gap-2.5
        rounded-xl border border-slate-100
        bg-slate-50/60 p-3
        transition-all duration-200
        hover:border-indigo-100 hover:bg-indigo-50/30
      "
    >
      {icon && (
        <div
          className={`
            mt-0.5 flex h-8 w-8 shrink-0
            items-center justify-center rounded-lg
            ${
              highlight
                ? "bg-indigo-100 text-[#2E3192]"
                : "bg-white text-slate-400"
            }
          `}
        >
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-medium text-slate-400">
          {label}
        </p>

        <p
          className={`
            mt-1 break-words text-[10px] font-semibold
            leading-relaxed sm:text-[11px]
            ${highlight ? "text-[#2E3192]" : "text-slate-700"}
          `}
        >
          {value || "Not available"}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  description,
  icon,
  rightContent,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  rightContent?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
            {icon}
          </div>

          <div className="min-w-0">
            <h4 className="text-[11px] font-bold text-slate-800 sm:text-xs">
              {title}
            </h4>

            <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400">
              {description}
            </p>
          </div>
        </div>

        {rightContent}
      </div>

      <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
        {children}
      </div>
    </section>
  );
}

/* =========================================================
   METRIC CARD
========================================================= */

function MetricCard({
  icon,
  label,
  value,
  iconClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  iconClass: string;
}) {
  return (
    <div
      className="
        group min-w-0 rounded-xl
        border border-slate-200/80 bg-white p-3
        transition-all duration-200
        hover:-translate-y-0.5 hover:border-indigo-200
        hover:shadow-[0_5px_15px_rgba(46,49,146,0.07)]
        sm:p-3.5
      "
    >
      <div className="flex items-start gap-2.5">
        <div
          className={`
            flex h-8 w-8 shrink-0
            items-center justify-center rounded-lg
            ${iconClass}
          `}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[9px] font-medium text-slate-400">
            {label}
          </p>

          <p className="mt-1 break-words text-[11px] font-bold leading-relaxed text-slate-800 sm:text-xs">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   RATING BADGE
========================================================= */

function RatingBadge({ rating }: { rating: number }) {
  const config = getRatingConfig(rating);

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full border px-3 py-1.5
        text-[10px] font-semibold
        ${config.className}
      `}
    >
      <Star size={12} className="fill-current" />
      {config.label}
    </span>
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

  const ratingConfig = getRatingConfig(rating);

  /* =======================================================
     ESCAPE KEY
  ======================================================= */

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
          className="
            fixed inset-0 z-[100]
            flex items-center justify-center
            bg-slate-950/50 p-3
            backdrop-blur-sm
            sm:p-5
          "
        >
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-review-modal-title"
            className={`
              ${poppins.className}
              flex max-h-[92vh] w-full max-w-2xl
              flex-col overflow-hidden rounded-2xl
              border border-slate-200/80
              bg-white
              shadow-[0_25px_80px_rgba(15,23,42,0.22)]
            `}
          >
            {/* =================================================
                MODAL HEADER
            ================================================= */}

            <div
              className="
                relative shrink-0 overflow-hidden
                border-b border-indigo-100/70
                bg-gradient-to-r from-indigo-50 via-white to-blue-50/70
                px-4 py-4 sm:px-5 sm:py-5
              "
            >
              <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-indigo-100/50 blur-2xl" />

              <div className="relative flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm sm:h-11 sm:w-11">
                    <MessageSquareText size={20} />
                  </div>

                  <div className="min-w-0">
                    <h2
                      id="client-review-modal-title"
                      className="text-sm font-bold text-slate-900 sm:text-base"
                    >
                      Client Review Details
                    </h2>

                    <p className="mt-1 text-[9px] font-medium text-slate-400 sm:text-[10px]">
                      Complete monthly client feedback information
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close review details"
                  className="
                    flex h-9 w-9 shrink-0 items-center justify-center
                    rounded-xl border border-slate-200
                    bg-white text-slate-500
                    transition-all duration-200
                    hover:border-rose-200 hover:bg-rose-50
                    hover:text-rose-600
                  "
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* =================================================
                MODAL BODY
            ================================================= */}

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-slate-50/30 p-4 sm:p-5">

              {/* =================================================
                  CLIENT OVERVIEW
              ================================================= */}

              <div
                className="
                  relative overflow-hidden rounded-2xl
                  border border-indigo-100
                  bg-gradient-to-br from-indigo-50 via-white to-blue-50/70
                  p-4 sm:p-5
                "
              >
                <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-indigo-100/50 blur-2xl" />

                <div className="relative flex flex-wrap items-center gap-3">
                  {/* AVATAR */}

                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={clientName}
                      className="
                        h-12 w-12 shrink-0 rounded-xl
                        border border-indigo-100
                        bg-white object-cover shadow-sm
                        sm:h-14 sm:w-14
                      "
                    />
                  ) : (
                    <div
                      className="
                        flex h-12 w-12 shrink-0 items-center justify-center
                        rounded-xl border border-indigo-100
                        bg-white text-sm font-bold
                        text-[#2E3192] shadow-sm
                        sm:h-14 sm:w-14
                      "
                    >
                      {getInitials(client.name)}
                    </div>
                  )}

                  {/* CLIENT DETAILS */}

                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-indigo-400">
                      Client feedback
                    </p>

                    <h3 className="mt-1 truncate text-sm font-bold text-slate-900 sm:text-base">
                      {clientName}
                    </h3>

                    {client.email && (
                      <p className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-[10px] text-slate-500">
                        <Mail size={11} className="shrink-0" />
                        <span className="truncate">{client.email}</span>
                      </p>
                    )}
                  </div>

                  {/* RATING */}

                  <div className="ml-auto">
                    <span
                      className={`
                        inline-flex items-center gap-1.5
                        rounded-full border px-3 py-1.5
                        text-[10px] font-bold
                        ${ratingConfig.className}
                      `}
                    >
                      <Star size={12} className="fill-current" />
                      {rating}/10
                    </span>
                  </div>
                </div>

                {/* OVERVIEW DETAILS */}

                <div className="relative mt-5 grid grid-cols-1 gap-3 border-t border-indigo-100/80 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[9px] font-medium text-slate-400">
                      Review month
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                      <CalendarDays size={13} className="text-[#2E3192]" />
                      {formatMonth(review.review_month)}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[9px] font-medium text-slate-400">
                      Submitted date
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-800 sm:justify-end">
                      <Clock3 size={13} className="text-[#2E3192]" />
                      {formatDate(review.submitted_at)}
                    </p>
                  </div>
                </div>
              </div>

              {/* =================================================
                  REVIEW INFORMATION
              ================================================= */}

              <DetailSection
                title="Review Information"
                description="Basic details of this client review."
                icon={<CalendarDays size={16} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoItem
                    icon={<UserRound size={15} />}
                    label="Client Name"
                    value={clientName}
                  />

                  <InfoItem
                    icon={<Mail size={15} />}
                    label="Email Address"
                    value={client.email}
                  />

                  <InfoItem
                    icon={<CalendarDays size={15} />}
                    label="Review Month"
                    value={formatMonth(review.review_month)}
                  />

                  <InfoItem
                    icon={<Clock3 size={15} />}
                    label="Submitted Date"
                    value={formatDate(review.submitted_at)}
                  />

                  <InfoItem
                    icon={<Hash size={15} />}
                    label="Review ID"
                    value={review.uuid || String(review.id)}
                    highlight
                  />
                </div>
              </DetailSection>

              {/* =================================================
                  RATING INFORMATION
              ================================================= */}

              <DetailSection
                title="Client Rating"
                description="Overall experience rating out of 10."
                icon={<Award size={16} />}
                rightContent={<RatingBadge rating={rating} />}
              >
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[9px] font-medium text-slate-400">
                        Overall rating
                      </p>

                      <p
                        className={`
                          mt-1 text-2xl font-bold tracking-tight
                          sm:text-3xl
                          ${
                            rating >= 8
                              ? "text-emerald-600"
                              : rating >= 5
                                ? "text-amber-600"
                                : "text-rose-600"
                          }
                        `}
                      >
                        {rating}
                        <span className="text-sm font-semibold text-slate-400">
                          /10
                        </span>
                      </p>
                    </div>

                    <div
                      className={`
                        flex h-11 w-11 items-center justify-center
                        rounded-xl ${ratingConfig.iconClass}
                      `}
                    >
                      <Star size={21} className="fill-current" />
                    </div>
                  </div>

                  {/* STAR RATING */}

                  <div className="mt-4 flex flex-wrap items-center gap-1">
                    {Array.from({ length: 10 }).map((_, index) => (
                      <Star
                        key={index}
                        size={21}
                        strokeWidth={1.8}
                        className={
                          index < rating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-slate-200 text-slate-200"
                        }
                      />
                    ))}
                  </div>

                  {/* RATING PROGRESS */}

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`
                        h-full rounded-full transition-all duration-500
                        ${ratingConfig.barClass}
                      `}
                      style={{ width: `${rating * 10}%` }}
                    />
                  </div>
                </div>
              </DetailSection>

              {/* =================================================
                  FEEDBACK
              ================================================= */}

              <DetailSection
                title="Client Feedback"
                description="Written feedback shared by the client."
                icon={<MessageSquareText size={16} />}
              >
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                      <MessageSquareText size={14} />
                    </div>

                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Written review
                    </p>
                  </div>

                  <p className="whitespace-pre-wrap break-words text-[11px] leading-6 text-slate-600 sm:text-xs sm:leading-7">
                    {review.review_text || "No feedback provided."}
                  </p>
                </div>
              </DetailSection>

              {/* =================================================
                  ADDITIONAL FEEDBACK
              ================================================= */}

              <DetailSection
                title="Additional Feedback"
                description="Client sentiment and discovery information."
                icon={<Sparkles size={16} />}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* SELECTED EMOJI */}

                  <MetricCard
                    icon={<Heart size={16} />}
                    label="Selected Emoji"
                    value={`${getEmoji(selectedEmoji)}  ${
                      selectedEmoji || "Not specified"
                    }`}
                    iconClass="bg-rose-50 text-rose-500"
                  />

                  {/* DISCOVERY SOURCE */}

                  <MetricCard
                    icon={<ExternalLink size={16} />}
                    label="How They Found EKARA"
                    value={review.heard_about_us || "Not specified"}
                    iconClass="bg-indigo-50 text-[#2E3192]"
                  />
                </div>
              </DetailSection>

              {/* =================================================
                  REVIEW SUMMARY
              ================================================= */}

              <DetailSection
                title="Review Summary"
                description="Quick overview of the submitted feedback."
                icon={<Smile size={16} />}
              >
                <div className="grid grid-cols-2 gap-3">
                  <MetricCard
                    icon={<Star size={16} />}
                    label="Client Rating"
                    value={`${rating}/10`}
                    iconClass="bg-amber-50 text-amber-600"
                  />

                  <MetricCard
                    icon={<CalendarDays size={16} />}
                    label="Review Month"
                    value={formatMonth(review.review_month)}
                    iconClass="bg-indigo-50 text-[#2E3192]"
                  />

                  <MetricCard
                    icon={<MessageSquareText size={16} />}
                    label="Feedback"
                    value={
                      review.review_text?.trim()
                        ? "Provided"
                        : "Not provided"
                    }
                    iconClass="bg-blue-50 text-blue-600"
                  />

                  <MetricCard
                    icon={<Heart size={16} />}
                    label="Client Sentiment"
                    value={selectedEmoji || "Not specified"}
                    iconClass="bg-rose-50 text-rose-500"
                  />
                </div>
              </DetailSection>
            </div>

            {/* =================================================
                MODAL FOOTER
            ================================================= */}

            <div
              className="
                flex shrink-0 items-center justify-between gap-3
                border-t border-slate-100
                bg-white px-4 py-3.5
                sm:px-5
              "
            >
              <div className="min-w-0">
                <p className="text-[9px] font-medium text-slate-400">
                  Review ID
                </p>

                <p className="max-w-[180px] truncate text-[10px] font-semibold text-slate-600">
                  {review.uuid || review.id}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="
                  inline-flex h-9 shrink-0 items-center justify-center gap-2
                  rounded-xl bg-[#2E3192] px-5
                  text-[11px] font-semibold text-white
                  shadow-sm shadow-indigo-200
                  transition-all duration-200
                  hover:bg-[#252879] hover:shadow-md
                "
              >
                <X size={14} />
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
