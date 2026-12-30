"use client";

import {
  CalendarDays,
  FileText,
  Hash,
  Pencil,
  Trash2,
  User,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Globe,
  Image as ImageIcon,
  Video,
  Layers3,
  CircleDot,
  Sparkles,
} from "lucide-react";

import {
  FaInstagram,
  FaFacebook,
  FaLinkedin,
  FaYoutube,
} from "react-icons/fa";

import { Poppins } from "next/font/google";

import type {
  SocialCalendarPost,
  SocialCalendarContentType,
  SocialCalendarPlatform,
  SocialCalendarStatus,
} from "@/src/types/admin/socialCalendar.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarDetailsProps {
  post: SocialCalendarPost;

  onEdit?: (post: SocialCalendarPost) => void;
  onDelete?: (post: SocialCalendarPost) => void;
  onSchedule?: (post: SocialCalendarPost) => void;
  onPublish?: (post: SocialCalendarPost) => void;

  isLoading?: boolean;
}

/* =========================================================
   LABELS
========================================================= */

const platformLabels: Record<SocialCalendarPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

const contentTypeLabels: Record<SocialCalendarContentType, string> = {
  post: "Post",
  reel: "Reel",
  carousel: "Carousel",
  story: "Story",
};

const statusLabels: Record<SocialCalendarStatus, string> = {
  draft: "Draft",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  Overdue: "Overdue",
};

const contentTypeColor: Record<SocialCalendarContentType, string> = {
  post: "#7C83F5",
  reel: "#9254DE",
  carousel: "#16B5A5",
  story: "#F2A51A",
};

const contentTypeBg: Record<SocialCalendarContentType, string> = {
  post: "#F1F2FF",
  reel: "#F6F0FF",
  carousel: "#ECFAF8",
  story: "#FFF7E8",
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date?: string): string => {
  if (!date) return "Not available";

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date?: string): string => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getClientInitials = (clientName: string): string => {
  const words = clientName.split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return clientName.slice(0, 2).toUpperCase();
};

const getStatusConfig = (status: SocialCalendarStatus) => {
  switch (status) {
    case "draft":
      return {
        className: "border-slate-200 bg-slate-50 text-slate-600",
        dot: "bg-slate-400",
        icon: <FileText size={12} />,
      };

    case "approved":
      return {
        className: "border-blue-100 bg-blue-50 text-blue-600",
        dot: "bg-blue-500",
        icon: <CheckCircle2 size={12} />,
      };

    case "scheduled":
      return {
        className: "border-amber-100 bg-amber-50 text-amber-600",
        dot: "bg-amber-500",
        icon: <Clock3 size={12} />,
      };

    case "published":
      return {
        className: "border-green-100 bg-green-50 text-green-600",
        dot: "bg-green-500",
        icon: <CheckCircle2 size={12} />,
      };

    case "Overdue":
      return {
        className: "border-red-100 bg-red-50 text-red-600",
        dot: "bg-red-500",
        icon: <AlertCircle size={12} />,
      };

    default:
      return {
        className: "border-slate-200 bg-slate-50 text-slate-600",
        dot: "bg-slate-400",
        icon: <CircleDot size={12} />,
      };
  }
};

const getPlatformIcon = (platform: SocialCalendarPlatform) => {
  switch (platform) {
    case "instagram":
      return <FaInstagram size={15} />;

    case "facebook":
      return <FaFacebook size={15} />;

    case "linkedin":
      return <FaLinkedin size={15} />;

    case "youtube":
      return <FaYoutube size={15} />;

    default:
      return <Globe size={15} />;
  }
};

const getContentTypeIcon = (contentType: SocialCalendarContentType) => {
  switch (contentType) {
    case "reel":
      return <Video size={15} />;

    case "carousel":
      return <Layers3 size={15} />;

    case "story":
      return <Sparkles size={15} />;

    default:
      return <ImageIcon size={15} />;
  }
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarDetails({
  post,
  onEdit,
  onDelete,
  onSchedule,
  onPublish,
  isLoading = false,
}: SocialCalendarDetailsProps) {
  const clientName = post.client?.name?.trim() || "Unknown Client";

  const typeColor = contentTypeColor[post.content_type];
  const typeBackground = contentTypeBg[post.content_type];

  const createdByName = post.createdBy
    ? `${post.createdBy.first_name || ""} ${
        post.createdBy.last_name || ""
      }`.trim()
    : "";

  const canSchedule = post.status === "approved";

  const canPublish =
    post.status === "scheduled" || post.status === "Overdue";

  const statusConfig = getStatusConfig(post.status);

  const sortedMedia = post.media
    ? post.media
        .slice()
        .sort(
          (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
        )
    : [];

  return (
    <div className={`${poppins.className} w-full min-w-0 space-y-5`}>

      {/* =====================================================
          POST HEADER
      ===================================================== */}

      <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70 p-4">

        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/40 blur-2xl" />

        <div className="relative flex min-w-0 items-center gap-3">

          {/* CLIENT AVATAR */}

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E3192] to-[#5558C9] text-sm font-bold text-white shadow-md shadow-indigo-200">
            {getClientInitials(clientName)}
          </div>

          {/* CLIENT DETAILS */}

          <div className="min-w-0 flex-1">
            <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-indigo-400">
              Social Calendar
            </p>

            <h3 className="truncate text-sm font-bold text-slate-800">
              {clientName}
            </h3>

            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1">
                {getPlatformIcon(post.platform)}
                {platformLabels[post.platform]}
              </span>

              <span className="text-slate-300">•</span>

              <span>{contentTypeLabels[post.content_type]}</span>
            </div>
          </div>

          {/* CONTENT TYPE */}

          <div
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-bold"
            style={{
              color: typeColor,
              backgroundColor: typeBackground,
            }}
          >
            {getContentTypeIcon(post.content_type)}
            {contentTypeLabels[post.content_type]}
          </div>

        </div>
      </div>

      {/* =====================================================
          POST INFORMATION
      ===================================================== */}

      <DetailSection
        title="Post Information"
        description="Basic details of this social media post."
        icon={<FileText size={15} />}
      >

        <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">

          <DetailCard
            icon={<User size={15} />}
            label="Client"
            value={clientName}
          />

          <DetailCard
            icon={<CalendarDays size={15} />}
            label="Post date"
            value={formatDate(post.post_date)}
          />

          <DetailCard
            icon={getPlatformIcon(post.platform)}
            label="Platform"
            value={platformLabels[post.platform]}
          />

          <DetailCard
            icon={getContentTypeIcon(post.content_type)}
            label="Content type"
            value={contentTypeLabels[post.content_type]}
          />

        </div>
      </DetailSection>

      {/* =====================================================
          STATUS
      ===================================================== */}

      <DetailSection
        title="Status"
        description="Current publishing progress and timeline."
        icon={<CircleDot size={15} />}
      >

        <div className="space-y-0">

          {/* CURRENT STATUS */}

          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-3.5 py-3.5">

            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-400">
                Current status
              </p>

              <p className="mt-0.5 text-[11px] font-semibold text-slate-700">
                Post status
              </p>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold ${statusConfig.className}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`}
              />
              {statusLabels[post.status]}
            </span>

          </div>

          {/* SCHEDULED DATE */}

          {post.scheduled_at && (
            <DetailItem
              icon={<Clock3 size={15} />}
              label="Scheduled at"
              value={formatDateTime(post.scheduled_at)}
            />
          )}

          {/* PUBLISHED DATE */}

          {post.published_at && (
            <DetailItem
              icon={<CheckCircle2 size={15} />}
              label="Published at"
              value={formatDateTime(post.published_at)}
            />
          )}

        </div>
      </DetailSection>

      {/* =====================================================
          PUBLISHING INFORMATION
      ===================================================== */}

      {(post.platform_post_id || post.publish_error) && (
        <DetailSection
          title="Publishing Information"
          description="Platform response and publishing details."
          icon={<Globe size={15} />}
        >

          {post.platform_post_id && (
            <DetailItem
              icon={<Hash size={15} />}
              label="Platform post ID"
              value={post.platform_post_id}
            />
          )}

          {post.publish_error && (
            <div className="m-3 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/70 p-3">

              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-red-500 shadow-sm">
                <AlertCircle size={16} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold text-red-600">
                  Publishing error
                </p>

                <p className="mt-1 whitespace-pre-wrap break-words text-[10px] leading-5 text-red-600/90">
                  {post.publish_error}
                </p>
              </div>

            </div>
          )}

        </DetailSection>
      )}

      {/* =====================================================
          NOTE
      ===================================================== */}

      <DetailSection
        title="Note"
        description="Additional instructions and post information."
        icon={<FileText size={15} />}
      >

        <div className="p-3.5">

          {post.note ? (
            <p className="whitespace-pre-wrap break-words text-[11px] leading-6 text-slate-600">
              {post.note}
            </p>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3">
              <FileText size={14} className="text-slate-300" />

              <p className="text-[10px] italic text-slate-400">
                No note added for this post.
              </p>
            </div>
          )}

        </div>
      </DetailSection>

      {/* =====================================================
          UPLOADED MEDIA
      ===================================================== */}

      {sortedMedia.length > 0 && (
        <DetailSection
          title="Uploaded Media"
          description={`${sortedMedia.length} media ${
            sortedMedia.length === 1 ? "file" : "files"
          } attached to this post.`}
          icon={<ImageIcon size={15} />}
        >

          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2">

            {sortedMedia.map((item) => (
              <div
                key={item.id}
                className="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:border-indigo-200 hover:shadow-[0_5px_16px_rgba(46,49,146,0.07)]"
              >

                {/* MEDIA PREVIEW */}

                <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-slate-50">

                  {(item.media_type === "image" ||
                    item.media_type === "thumbnail") && (
                    <img
                      src={item.file_url}
                      alt={`${item.media_type} preview`}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}

                  {item.media_type === "video" && (
                    <video
                      src={item.file_url}
                      controls
                      preload="metadata"
                      playsInline
                      className="h-full w-full bg-black object-contain"
                    />
                  )}

                </div>

                {/* MEDIA TYPE */}

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2.5">

                  <div className="flex min-w-0 items-center gap-2">

                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                      {item.media_type === "video" ? (
                        <Video size={14} />
                      ) : (
                        <ImageIcon size={14} />
                      )}
                    </div>

                    <p className="truncate text-[10px] font-semibold capitalize text-slate-600">
                      {item.media_type}
                    </p>

                  </div>

                  <span className="shrink-0 rounded-full bg-slate-50 px-2 py-1 text-[8px] font-medium text-slate-400">
                    Media
                  </span>

                </div>

              </div>
            ))}

          </div>
        </DetailSection>
      )}

      {/* =====================================================
          RECORD INFORMATION
      ===================================================== */}

      <DetailSection
        title="Record Information"
        description="Creation and modification details."
        icon={<Hash size={15} />}
      >

        <div className="space-y-0">

          <DetailItem
            icon={<Hash size={15} />}
            label="Post ID"
            value={post.uuid || "Not available"}
          />

          {createdByName && (
            <DetailItem
              icon={<User size={15} />}
              label="Created by"
              value={createdByName}
            />
          )}

          <DetailItem
            icon={<CalendarDays size={15} />}
            label="Created at"
            value={formatDateTime(post.createdAt)}
          />

          <DetailItem
            icon={<CalendarDays size={15} />}
            label="Updated at"
            value={formatDateTime(post.updatedAt)}
          />

        </div>
      </DetailSection>

      {/* =====================================================
          ACTION BUTTONS
      ===================================================== */}

      {(onEdit ||
        onDelete ||
        (onSchedule && canSchedule) ||
        (onPublish && canPublish)) && (
        <div className="sticky bottom-0 z-10 -mx-1 border-t border-slate-100 bg-white/95 px-1 py-3 backdrop-blur-sm">

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">

            {/* SCHEDULE */}

            {onSchedule && canSchedule && (
              <button
                type="button"
                onClick={() => onSchedule(post)}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-4 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_16px_rgba(46,49,146,0.22)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <CalendarDays size={14} />
                Schedule
              </button>
            )}

            {/* MARK AS PUBLISHED */}

            {onPublish && canPublish && (
              <button
                type="button"
                onClick={() => onPublish(post)}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-4 text-[11px] font-semibold text-white shadow-[0_4px_12px_rgba(22,163,74,0.15)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_16px_rgba(22,163,74,0.2)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <CheckCircle2 size={14} />
                {isLoading ? "Publishing..." : "Mark as Published"}
              </button>
            )}

            {/* EDIT */}

            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(post)}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 text-[11px] font-semibold text-[#2E3192] transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Pencil size={14} />
                Edit
              </button>
            )}

            {/* DELETE */}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(post)}
                disabled={isLoading}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-white px-4 text-[11px] font-semibold text-red-500 transition-all duration-200 hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Trash2 size={14} />
                Delete
              </button>
            )}

          </div>
        </div>
      )}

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
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0">

      <div className="mb-2.5 flex items-center gap-2.5">

        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h4 className="text-[11px] font-bold text-slate-800">
            {title}
          </h4>

          <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400">
            {description}
          </p>
        </div>

      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   DETAIL CARD
========================================================= */

function DetailCard({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-3 transition-colors hover:border-indigo-100 hover:bg-indigo-50/30">

      {icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-700">
          {value}
        </p>
      </div>

    </div>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-b border-slate-100 px-3.5 py-3 last:border-b-0">

      {icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 break-words text-[10px] font-semibold text-slate-700 sm:text-[11px]">
          {value}
        </p>
      </div>

    </div>
  );
}