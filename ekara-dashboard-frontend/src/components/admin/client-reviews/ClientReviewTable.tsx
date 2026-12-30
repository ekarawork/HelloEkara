
"use client";

import {
  Eye,
  Clock3,
  CalendarCheck,
  CalendarX,
  Users,
  RefreshCw,
  Star,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

import { Poppins } from "next/font/google";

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

export interface ClientReviewTableRecord {
  id: number;
  uuid: string;

  client?: {
    id?: number;
    uuid?: string;
    name?: string;
    email?: string;
    profile_photo?: string | null;
  } | null;

  review_month: string;
  rating: number;
  review_text: string;
  heard_about_us: string;
  selected_emoji?: string;
  submitted_at: string;
}

interface ClientReviewTableProps {
  records?: ClientReviewTableRecord[];
  isLoading?: boolean;
  onViewDetails?: (record: ClientReviewTableRecord) => void;
  onRefresh?: () => void;
}

/* =========================================================
   FORMAT HELPERS
========================================================= */

function formatMonth(value?: string | null) {
  if (!value) return "—";

  const date = new Date(`${value.substring(0, 7)}-01T00:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function getInitials(name?: string | null) {
  if (!name?.trim()) return "C";

  const words = name.trim().split(/\s+/);

  return (
    words
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "C"
  );
}

/* =========================================================
   RATING CONFIG
========================================================= */

function getRatingConfig(rating: number) {
  if (rating >= 8) {
    return {
      className: "border-emerald-100 bg-emerald-50 text-emerald-700",
      dotClass: "bg-emerald-500",
      label: "Excellent",
      textClass: "text-emerald-600",
    };
  }

  if (rating >= 5) {
    return {
      className: "border-amber-100 bg-amber-50 text-amber-700",
      dotClass: "bg-amber-500",
      label: "Average",
      textClass: "text-amber-600",
    };
  }

  return {
    className: "border-rose-100 bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
    label: "Needs improvement",
    textClass: "text-rose-600",
  };
}

/* =========================================================
   EMOJI
========================================================= */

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

  return value ? emojis[value.toLowerCase()] || "😊" : "—";
}

/* =========================================================
   LOADING SKELETON
========================================================= */

function LoadingRow() {
  return (
    <tr className="animate-pulse border-b border-slate-100 last:border-0">
      {Array.from({ length: 7 }).map((_, index) => (
        <td key={index} className="px-5 py-5">
          <div className="h-4 w-full max-w-28 rounded-md bg-slate-100" />
        </td>
      ))}
    </tr>
  );
}

function LoadingCard() {
  return (
    <div className="animate-pulse space-y-4 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-slate-100" />

        <div className="flex-1 space-y-2">
          <div className="h-3 w-32 rounded bg-slate-100" />
          <div className="h-2.5 w-44 rounded bg-slate-100" />
        </div>

        <div className="h-8 w-20 rounded-lg bg-slate-100" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[68px] rounded-xl bg-slate-100"
          />
        ))}
      </div>

      <div className="h-12 rounded-xl bg-slate-100" />
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function ClientReviewTable({
  records = [],
  isLoading = false,
  onViewDetails,
  onRefresh,
}: ClientReviewTableProps) {
  /* =======================================================
     CLIENT DETAILS
  ======================================================= */

  const getClientName = (record: ClientReviewTableRecord) => {
    return record.client?.name?.trim() || "Unknown Client";
  };

  const getClientEmail = (record: ClientReviewTableRecord) => {
    return record.client?.email || "No email information";
  };

  const getProfileImage = (record: ClientReviewTableRecord) => {
    return record.client?.profile_photo || null;
  };

  /* =======================================================
     CLIENT AVATAR
  ======================================================= */

  const renderClientAvatar = (
    record: ClientReviewTableRecord,
    size: "small" | "large" = "small"
  ) => {
    const clientName = getClientName(record);
    const profileImage = getProfileImage(record);

    const sizeClass =
      size === "large" ? "h-11 w-11 text-xs" : "h-10 w-10 text-[11px]";

    return profileImage ? (
      <img
        src={profileImage}
        alt={clientName}
        className={`${sizeClass} shrink-0 rounded-xl border border-indigo-100 object-cover shadow-sm`}
      />
    ) : (
      <div
        className={`
          ${sizeClass}
          flex shrink-0 items-center justify-center
          rounded-xl border border-indigo-100
          bg-gradient-to-br from-indigo-50 to-blue-50
          font-bold text-[#2E3192] shadow-sm
        `}
      >
        {getInitials(record.client?.name)}
      </div>
    );
  };

  /* =======================================================
     RATING BADGE
  ======================================================= */

  const renderRatingBadge = (rating: number) => {
    const config = getRatingConfig(rating);

    return (
      <div className="flex flex-col items-start gap-1.5">
        <span
          className={`
            inline-flex items-center gap-1.5
            rounded-full border px-2.5 py-1
            text-[10px] font-bold
            ${config.className}
          `}
        >
          <Star size={12} className="fill-current" />
          {rating}/10
        </span>

        <span className={`text-[10px] font-medium ${config.textClass}`}>
          {config.label}
        </span>
      </div>
    );
  };

  /* =======================================================
     VIEW DETAILS BUTTON
  ======================================================= */

  const renderViewButton = (record: ClientReviewTableRecord) => {
    const canViewDetails = Boolean(record.uuid);

    return (
      <button
        type="button"
        onClick={() => {
          if (!canViewDetails) return;
          onViewDetails?.(record);
        }}
        disabled={!onViewDetails || !canViewDetails}
        title={
          !canViewDetails
            ? "Review details are unavailable"
            : "View review details"
        }
        className="
          inline-flex items-center justify-center gap-1.5
          rounded-xl border border-indigo-100
          bg-indigo-50/70 px-3 py-2
          text-[10px] font-semibold text-[#2E3192]
          transition-all duration-200
          hover:border-[#2E3192] hover:bg-[#2E3192]
          hover:text-white hover:shadow-md
          hover:shadow-indigo-200/50
          disabled:cursor-not-allowed disabled:opacity-50
        "
      >
        <Eye size={14} />
        View Details
      </button>
    );
  };

  /* =======================================================
     REFRESH BUTTON
  ======================================================= */

  const renderRefreshButton = () => (
    <button
      type="button"
      onClick={onRefresh}
      disabled={isLoading || !onRefresh}
      aria-label="Refresh client reviews"
      className="
        flex h-9 w-9 shrink-0 items-center justify-center
        rounded-xl border border-slate-200
        bg-white text-slate-500
        transition-all duration-200
        hover:border-indigo-200 hover:bg-indigo-50
        hover:text-[#2E3192]
        disabled:cursor-not-allowed disabled:opacity-50
      "
    >
      <RefreshCw
        size={15}
        className={isLoading ? "animate-spin" : ""}
      />
    </button>
  );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} mt-5 w-full`}>
      <div
        className="
          group relative w-full overflow-visible
          rounded-2xl border border-slate-200
          bg-white
          shadow-[0_4px_20px_rgba(15,23,42,0.035)]
          transition-all duration-300
          hover:border-indigo-100
          hover:shadow-[0_10px_30px_rgba(46,49,146,0.06)]
        "
      >
        {/* TOP ACCENT */}

        <div
          className="
            absolute left-0 top-0 z-10
            h-[3px] w-full origin-left
            scale-x-0 rounded-t-2xl
            bg-[#2E3192]
            transition-transform duration-300
            group-hover:scale-x-100
          "
        />

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div
          className="
            flex flex-col justify-between gap-3
            border-b border-indigo-100/70
            px-4 py-4
            sm:flex-row sm:items-center
            sm:px-5
          "
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-xl border border-indigo-100
                bg-gradient-to-br from-indigo-50 to-blue-50
                text-[#2E3192] shadow-sm
              "
            >
              <CalendarCheck size={19} />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-800 sm:text-base">
                Client Monthly Reviews
              </h2>

              <p className="mt-1 text-[10px] font-medium text-slate-400 sm:text-xs">
                Monthly feedback, ratings and client satisfaction
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span
              className="
                inline-flex items-center gap-1.5
                rounded-xl border border-indigo-100
                bg-indigo-50/60 px-3 py-2
                text-[10px] font-semibold text-[#2E3192]
              "
            >
              <MessageSquareText size={13} />

              {isLoading ? "Loading..." : `${records.length} Reviews`}
            </span>

            {renderRefreshButton()}
          </div>
        </div>

        {/* =====================================================
            DESKTOP TABLE
        ===================================================== */}

        <div className="hidden w-full overflow-x-auto lg:block">
          <table className="w-full min-w-[1100px] border-collapse text-left">
            <thead>
              <tr className="border-b border-indigo-100/70 bg-indigo-50/40">
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Client
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Review Month
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Rating
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Feedback
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Heard About Us
                </th>

                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Submitted Date
                </th>

                <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <LoadingRow key={index} />
                ))
              ) : (
                records.map((record) => {
                  const clientName = getClientName(record);
                  const rating = Number(record.rating) || 0;

                  return (
                    <tr
                      key={record.uuid || record.id}
                      className="
                        group/row border-b border-slate-100/80
                        transition-colors duration-200
                        last:border-b-0
                        hover:bg-indigo-50/25
                      "
                    >
                      {/* CLIENT */}

                      <td className="px-5 py-4">
                        <div className="flex min-w-0 items-center gap-3">
                          {renderClientAvatar(record)}

                          <div className="min-w-0">
                            <p className="max-w-[180px] truncate text-xs font-semibold text-slate-800">
                              {clientName}
                            </p>

                            <p className="mt-1 max-w-[180px] truncate text-[10px] font-medium text-slate-400">
                              {getClientEmail(record)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* REVIEW MONTH */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-600">
                          <CalendarCheck
                            size={14}
                            className="shrink-0 text-[#2E3192]"
                          />

                          {formatMonth(record.review_month)}
                        </div>
                      </td>

                      {/* RATING */}

                      <td className="px-5 py-4">
                        {renderRatingBadge(rating)}
                      </td>

                      {/* FEEDBACK */}

                      <td className="px-5 py-4">
                        <div className="flex max-w-[230px] items-start gap-2">
                          <MessageSquareText
                            size={14}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />

                          <p className="line-clamp-2 text-[11px] leading-5 text-slate-600">
                            {record.review_text || "No feedback provided"}
                          </p>
                        </div>
                      </td>

                      {/* HEARD ABOUT US */}

                      <td className="px-5 py-4">
                        <div className="flex max-w-[170px] items-center gap-2">
                          <span className="text-base">
                            {getEmoji(record.selected_emoji)}
                          </span>

                          <span className="truncate text-[11px] font-medium text-slate-600">
                            {record.heard_about_us || "—"}
                          </span>
                        </div>
                      </td>

                      {/* SUBMITTED DATE */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-600">
                          <Clock3
                            size={14}
                            className="shrink-0 text-slate-400"
                          />

                          {formatDate(record.submitted_at)}
                        </div>
                      </td>

                      {/* ACTION */}

                      <td className="px-5 py-4 text-right">
                        {renderViewButton(record)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* =====================================================
            MOBILE / TABLET CARDS
        ===================================================== */}

        <div className="divide-y divide-slate-100 lg:hidden">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <LoadingCard key={index} />
            ))
          ) : (
            records.map((record) => {
              const clientName = getClientName(record);
              const rating = Number(record.rating) || 0;
              const ratingConfig = getRatingConfig(rating);

              return (
                <div
                  key={record.uuid || record.id}
                  className="
                    relative p-4
                    transition-colors duration-200
                    hover:bg-indigo-50/20
                    sm:p-5
                  "
                >
                  {/* CARD TOP */}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {renderClientAvatar(record, "large")}

                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                          {clientName}
                        </p>

                        <p className="mt-1 max-w-[220px] truncate text-[10px] font-medium text-slate-400 sm:text-xs">
                          {getClientEmail(record)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {renderViewButton(record)}
                    </div>
                  </div>

                  {/* RATING BADGE */}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span
                      className={`
                        inline-flex items-center gap-1.5
                        rounded-full border px-2.5 py-1
                        text-[10px] font-bold
                        ${ratingConfig.className}
                      `}
                    >
                      <Star size={12} className="fill-current" />
                      {rating}/10
                    </span>

                    <span
                      className={`
                        inline-flex items-center gap-1.5
                        rounded-full border border-slate-100
                        bg-slate-50 px-2.5 py-1
                        text-[10px] font-semibold
                        ${ratingConfig.textClass}
                      `}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${ratingConfig.dotClass}`}
                      />
                      {ratingConfig.label}
                    </span>
                  </div>

                  {/* REVIEW DETAILS */}

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {/* REVIEW MONTH */}

                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                        Review Month
                      </p>

                      <div className="mt-2 flex items-center gap-1.5">
                        <CalendarCheck
                          size={12}
                          className="shrink-0 text-[#2E3192]"
                        />

                        <p className="text-[10px] font-semibold text-slate-700">
                          {formatMonth(record.review_month)}
                        </p>
                      </div>
                    </div>

                    {/* SUBMITTED DATE */}

                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                        Submitted Date
                      </p>

                      <div className="mt-2 flex items-center gap-1.5">
                        <Clock3
                          size={12}
                          className="shrink-0 text-slate-400"
                        />

                        <p className="text-[10px] font-semibold text-slate-700">
                          {formatDate(record.submitted_at)}
                        </p>
                      </div>
                    </div>

                    {/* RATING */}

                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                      <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-indigo-400">
                        Client Rating
                      </p>

                      <p className="mt-2 text-xs font-bold text-[#2E3192]">
                        {rating}/10 Stars
                      </p>
                    </div>

                    {/* HEARD ABOUT US */}

                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                        Heard About Us
                      </p>

                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="text-sm">
                          {getEmoji(record.selected_emoji)}
                        </span>

                        <p className="truncate text-[10px] font-semibold text-slate-700">
                          {record.heard_about_us || "—"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* FEEDBACK */}

                  <div className="mt-3 rounded-xl border border-slate-100 bg-white p-3">
                    <div className="mb-2 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                        <MessageSquareText size={12} />
                      </div>

                      <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">
                        Client Feedback
                      </p>
                    </div>

                    <p className="text-[11px] leading-5 text-slate-600">
                      {record.review_text || "No feedback provided"}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* =====================================================
            EMPTY STATE
        ===================================================== */}

        {!isLoading && records.length === 0 && (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div
              className="
                mb-3 flex h-14 w-14 items-center justify-center
                rounded-2xl border border-indigo-100
                bg-gradient-to-br from-indigo-50 to-blue-50
                text-[#2E3192]
              "
            >
              <CalendarX size={24} />
            </div>

            <p className="text-sm font-bold text-slate-700">
              No client reviews found
            </p>

            <p className="mt-1 max-w-xs text-[11px] leading-5 text-slate-400">
              No client reviews are available for the selected filters.
            </p>

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="
                  mt-4 inline-flex items-center gap-2
                  rounded-xl border border-indigo-100
                  bg-indigo-50 px-4 py-2.5
                  text-[10px] font-semibold text-[#2E3192]
                  transition-all duration-200
                  hover:border-[#2E3192] hover:bg-[#2E3192]
                  hover:text-white
                "
              >
                <RefreshCw size={13} />
                Refresh Reviews
              </button>
            )}
          </div>
        )}

        {/* =====================================================
            FOOTER
        ===================================================== */}

        {!isLoading && records.length > 0 && (
          <div
            className="
              flex flex-col justify-between gap-2
              border-t border-slate-100
              bg-slate-50/50 px-4 py-3
              sm:flex-row sm:items-center sm:px-5
            "
          >
            <p className="text-[10px] font-medium text-slate-400">
              Showing{" "}
              <span className="font-bold text-slate-600">
                {records.length}
              </span>{" "}
              client reviews
            </p>

            <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
              <Users size={13} />
              Client feedback overview
              <Sparkles size={12} className="text-indigo-400" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
