"use client";

import {
  Eye,
  Clock3,
  CalendarCheck,
  CalendarX,
  Users,
  ArrowUpRight,
  RefreshCw,
  Star,
  MessageSquareText,
} from "lucide-react";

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

function getRatingConfig(rating: number) {
  if (rating >= 8) {
    return {
      className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    };
  }

  if (rating >= 5) {
    return {
      className: "bg-amber-50 text-amber-700 ring-amber-600/20",
    };
  }

  return {
    className: "bg-rose-50 text-rose-700 ring-rose-600/20",
  };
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

  return value ? emojis[value.toLowerCase()] || "😊" : "—";
}

/* =========================================================
   LOADING ROW
========================================================= */

function LoadingRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 7 }).map((_, index) => (
        <td key={index} className="px-5 py-5">
          <div className="h-4 w-full max-w-28 rounded bg-gray-100" />
        </td>
      ))}
    </tr>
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
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
            <CalendarCheck size={18} />
          </div>

          <div>
            <h2 className="text-base font-bold text-gray-900">
              Client Monthly Reviews
            </h2>

            <p className="mt-0.5 text-xs text-gray-500">
              Monthly feedback, ratings and client satisfaction
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600">
            {isLoading ? "Loading..." : `${records.length} Reviews`}
          </span>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading || !onRefresh}
            aria-label="Refresh client reviews"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/5 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/80">
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Client
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Review Month
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Rating
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Feedback
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Heard About Us
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Submitted Date
              </th>

              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <LoadingRow key={index} />
              ))
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400">
                    <CalendarX size={23} />
                  </div>

                  <h3 className="mt-3 text-sm font-semibold text-gray-800">
                    No client reviews found
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    No client reviews are available for the selected filters.
                  </p>

                  {onRefresh && (
                    <button
                      type="button"
                      onClick={onRefresh}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2E3192]/5 px-3 py-2 text-xs font-semibold text-[#2E3192] transition hover:bg-[#2E3192]/10"
                    >
                      <RefreshCw size={13} />
                      Refresh Reviews
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              records.map((record) => {
                const client = record.client || {};

                const clientName = client.name || "Unknown Client";

                const profileImage = client.profile_photo || null;

                const rating = Number(record.rating) || 0;
                const ratingConfig = getRatingConfig(rating);

                const canViewDetails = Boolean(record.uuid);

                return (
                  <tr
                    key={record.uuid || record.id}
                    className="transition-colors hover:bg-[#2E3192]/[0.025]"
                  >
                    {/* Client */}
                    <td className="px-5 py-4">
                      <div className="flex min-w-[220px] items-center gap-3">
                        {profileImage ? (
                          <img
                            src={profileImage}
                            alt={clientName}
                            className="h-10 w-10 shrink-0 rounded-full border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2E3192]/10 text-xs font-bold text-[#2E3192]">
                            {getInitials(client.name)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-800">
                            {clientName}
                          </p>

                          {client.email && (
                            <p className="mt-0.5 truncate text-xs text-gray-400">
                              {client.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Review Month */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <CalendarCheck
                          size={15}
                          className="text-[#2E3192]"
                        />
                        {formatMonth(record.review_month)}
                      </div>
                    </td>

                    {/* Rating */}
                    <td className="px-5 py-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${ratingConfig.className}`}
                        >
                          <Star size={13} className="fill-current" />
                          {rating}/10
                        </span>

                        <span className="text-[11px] text-gray-400">
                          {rating >= 8
                            ? "Excellent"
                            : rating >= 5
                              ? "Average"
                              : "Needs improvement"}
                        </span>
                      </div>
                    </td>

                    {/* Feedback */}
                    <td className="px-5 py-4">
                      <div className="flex max-w-[240px] items-start gap-2">
                        <MessageSquareText
                          size={15}
                          className="mt-0.5 shrink-0 text-gray-400"
                        />

                        <p className="line-clamp-2 text-xs leading-5 text-gray-600">
                          {record.review_text || "No feedback provided"}
                        </p>
                      </div>
                    </td>

                    {/* Heard About Us */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">
                          {getEmoji(record.selected_emoji)}
                        </span>

                        <span className="max-w-[150px] text-xs font-medium text-gray-600">
                          {record.heard_about_us || "—"}
                        </span>
                      </div>
                    </td>

                    {/* Submitted Date */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock3 size={15} className="text-gray-400" />
                        {formatDate(record.submitted_at)}
                      </div>
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4 text-right">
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
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3192]/20 bg-[#2E3192]/5 px-3 py-2 text-xs font-semibold text-[#2E3192] transition hover:bg-[#2E3192] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Eye size={14} />
                        View Details
                        <ArrowUpRight size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {!isLoading && records.length > 0 && (
        <div className="flex flex-col justify-between gap-2 border-t border-gray-100 bg-gray-50/50 px-5 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            Showing {records.length} client reviews
          </p>

          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Users size={14} />
            Client feedback overview
          </div>
        </div>
      )}
    </div>
  );
}