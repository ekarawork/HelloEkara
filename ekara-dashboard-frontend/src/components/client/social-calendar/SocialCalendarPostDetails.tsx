"use client";

import type { ReactNode } from "react";

import {
  CalendarDays,
  FileText,
  Hash,
  User,
  CheckCircle2,
  Loader2,
  Clock3,
  Image as ImageIcon,
  ShieldCheck,
  StickyNote,
  Database,
} from "lucide-react";
import { FaInstagram, FaFacebook,  FaLinkedin, FaYoutube} from "react-icons/fa";

import { Poppins } from "next/font/google";

import {
  ClientSocialCalendarPost,
  SocialCalendarContentType,
  SocialCalendarPlatform,
  SocialCalendarStatus,
} from "@/src/types/client/socialCalendar.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface SocialCalendarPostDetailsProps {
  post: ClientSocialCalendarPost;
  onApprove: (uuid: string) => void;
  isApproving?: boolean;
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

/* =========================================================
   CONTENT TYPE COLORS
========================================================= */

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

const formatDate = (date: string): string => {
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

const getStatusClass = (status: SocialCalendarStatus): string => {
  switch (status) {
    case "draft":
      return "border-slate-200 bg-slate-50 text-slate-600";

    case "approved":
      return "border-blue-100 bg-blue-50 text-blue-600";

    case "scheduled":
      return "border-amber-100 bg-amber-50 text-amber-600";

    case "published":
      return "border-emerald-100 bg-emerald-50 text-emerald-600";

    case "Overdue":
      return "border-red-100 bg-red-50 text-red-600";

    default:
      return "border-slate-200 bg-slate-50 text-slate-600";
  }
};

const getPlatformIcon = (platform: SocialCalendarPlatform) => {
  switch (platform) {
    case "instagram":
      return <FaInstagram size={22} strokeWidth={1.8} />;

    case "facebook":
      return <FaFacebook size={22} strokeWidth={1.8} />;

    case "linkedin":
      return <FaLinkedin size={22} strokeWidth={1.8} />;

    case "youtube":
      return <FaYoutube size={22} strokeWidth={1.8} />;

    default:
      return <CalendarDays size={22} strokeWidth={1.8} />;
  }
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarPostDetails({
  post,
  onApprove,
  isApproving = false,
}: SocialCalendarPostDetailsProps) {
  const typeColor = contentTypeColor[post.content_type];

  const typeBackground = contentTypeBg[post.content_type];

  const canApprove = post.status === "draft";

  const mediaItems =
    post.media?.filter(
      (media) =>
        media.media_type === "image" ||
        media.media_type === "video"
    ) ?? [];

  return (
    <div
      className={`
        ${poppins.className}
        box-border
        w-full min-w-0 max-w-full
        space-y-5
        overflow-x-clip
      `}
    >
      {/* =====================================================
          POST PROFILE HEADER
      ===================================================== */}

      <div
        className="
          relative box-border
          w-full min-w-0 max-w-full
          overflow-hidden
          rounded-2xl
          border border-indigo-100
          bg-gradient-to-br
          from-indigo-50/80 via-white to-blue-50/60
          p-3
          sm:p-5
        "
      >
        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative flex w-full min-w-0 items-center gap-2.5 sm:gap-3">

          {/* PLATFORM ICON */}

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm sm:h-14 sm:w-14">
            {getPlatformIcon(post.platform)}
          </div>

          {/* POST DETAILS */}

          <div className="min-w-0 flex-1">

            <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
              {platformLabels[post.platform]}
            </h3>

            <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">

              <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                {contentTypeLabels[post.content_type]}
              </span>

              <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />

              <span className="text-[10px] font-medium text-[#2E3192]">
                {formatDate(post.post_date)}
              </span>

            </div>

          </div>

          {/* CONTENT TYPE */}

          <div
            className="hidden shrink-0 rounded-xl border px-3 py-2 text-[10px] font-semibold sm:block"
            style={{
              color: typeColor,
              backgroundColor: typeBackground,
              borderColor: `${typeColor}30`,
            }}
          >
            {contentTypeLabels[post.content_type]}
          </div>

          {/* HEADER ICON */}

          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm lg:flex">
            <FileText size={19} strokeWidth={1.8} />
          </div>

        </div>

        {/* MOBILE CONTENT TYPE */}

        <div className="relative mt-3 sm:hidden">
          <span
            className="inline-flex rounded-lg border px-2.5 py-1 text-[10px] font-semibold"
            style={{
              color: typeColor,
              backgroundColor: typeBackground,
              borderColor: `${typeColor}30`,
            }}
          >
            {contentTypeLabels[post.content_type]}
          </span>
        </div>
      </div>

      {/* =====================================================
          POST INFORMATION
      ===================================================== */}

      <DetailSection
        title="Post Information"
        icon={<Database size={16} />}
      >
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="Post Date"
            value={formatDate(post.post_date)}
          />

          <DetailItem
            icon={<Clock3 size={16} />}
            label="Scheduled At"
            value={formatDateTime(post.scheduled_at ?? undefined)}
          />

          <DetailItem
            icon={<CheckCircle2 size={16} />}
            label="Published At"
            value={formatDateTime(post.published_at ?? undefined)}
          />

          <DetailItem
            icon={<Hash size={16} />}
            label="Platform"
            value={platformLabels[post.platform]}
          />

          <DetailItem
            icon={<FileText size={16} />}
            label="Content Type"
            value={contentTypeLabels[post.content_type]}
          />

        </div>
      </DetailSection>

      {/* =====================================================
          POST MEDIA
      ===================================================== */}

      <DetailSection
        title="Post Media"
        icon={<ImageIcon size={16} />}
      >
        {mediaItems.length > 0 ? (
          <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">

            {mediaItems.map((media) => (
              <div
                key={media.uuid}
                className="
                  group relative
                  aspect-square min-w-0
                  overflow-hidden
                  rounded-xl
                  border border-slate-200/80
                  bg-slate-50
                  transition-all duration-200
                  hover:border-indigo-200
                  hover:shadow-[0_5px_16px_rgba(46,49,146,0.09)]
                "
              >
                {media.media_type === "video" ? (
                  <video
                    src={media.file_url}
                    controls
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={media.file_url}
                    alt="Social calendar post media"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </div>
            ))}

          </div>
        ) : (
          <div className="flex w-full min-w-0 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-3 py-8 text-center">

            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
              <ImageIcon size={19} />
            </div>

            <p className="text-xs font-medium text-slate-500">
              No media uploaded for this post.
            </p>

          </div>
        )}
      </DetailSection>

      {/* =====================================================
          STATUS & APPROVAL
      ===================================================== */}

      <DetailSection
        title="Status & Approval"
        icon={<ShieldCheck size={16} />}
      >

        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<CheckCircle2 size={16} />}
            label="Current Status"
            value={statusLabels[post.status]}
          />

          <div
            className="
              flex w-full min-w-0 items-center gap-2
              overflow-hidden rounded-xl
              border border-slate-200/80
              bg-slate-50/70
              px-2.5 py-3 sm:px-3
            "
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm">
              <ShieldCheck size={16} />
            </div>

            <div className="min-w-0 flex-1">

              <p className="text-[10px] font-medium text-slate-400">
                Post Status
              </p>

              <div className="mt-1">
                <span
                  className={[
                    "inline-flex max-w-full rounded-full border px-2.5 py-1 text-[10px] font-semibold",
                    getStatusClass(post.status),
                  ].join(" ")}
                >
                  {statusLabels[post.status]}
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* APPROVE ACTION */}

        {canApprove && (
          <div className="mt-2 rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/50 p-3 sm:p-4">

            <div className="mb-3 flex items-start gap-2.5">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                <CheckCircle2 size={18} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800">
                  Ready to approve this post?
                </p>

                <p className="mt-1 text-[11px] leading-5 text-slate-500">
                  Once approved, the post can move forward for scheduling and publishing by the admin.
                </p>
              </div>

            </div>

            <button
              type="button"
              onClick={() => onApprove(post.uuid)}
              disabled={isApproving}
              className="
                flex w-full items-center justify-center gap-2
                rounded-xl
                bg-[#2E3192]
                px-4 py-3
                text-xs font-semibold text-white
                shadow-[0_4px_12px_rgba(46,49,146,0.18)]
                transition-all duration-200
                hover:-translate-y-0.5
                hover:bg-[#242779]
                hover:shadow-[0_6px_16px_rgba(46,49,146,0.24)]
                focus:outline-none
                focus:ring-2 focus:ring-indigo-200 focus:ring-offset-2
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              {isApproving ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Approving...
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  Approve Post
                </>
              )}
            </button>

          </div>
        )}

        {post.status === "approved" && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-3">

            <CheckCircle2
              size={17}
              className="shrink-0 text-blue-600"
            />

            <p className="text-[11px] font-semibold text-blue-700">
              You have approved this post.
            </p>

          </div>
        )}

      </DetailSection>

      {/* =====================================================
          NOTE
      ===================================================== */}

      <DetailSection
        title="Note"
        icon={<StickyNote size={16} />}
      >
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-3">

          {post.note?.trim() ? (
            <p className="whitespace-pre-wrap break-words text-xs font-medium leading-6 text-slate-600">
              {post.note}
            </p>
          ) : (
            <div className="flex items-center gap-2 text-slate-400">
              <FileText size={15} />

              <p className="text-xs italic">
                No note added for this post.
              </p>
            </div>
          )}

        </div>
      </DetailSection>

      {/* =====================================================
          RECORD INFORMATION
      ===================================================== */}

      <DetailSection
        title="Record Information"
        icon={<Clock3 size={16} />}
      >
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

          <DetailItem
            icon={<Hash size={16} />}
            label="Post ID"
            value={post.uuid || "Not available"}
          />

          <DetailItem
            icon={<User size={16} />}
            label="Client"
            value="Your account"
          />

          <DetailItem
            icon={<CalendarDays size={16} />}
            label="Created At"
            value={formatDateTime(post.createdAt)}
          />

          <DetailItem
            icon={<Clock3 size={16} />}
            label="Updated At"
            value={formatDateTime(post.updatedAt)}
          />

        </div>
      </DetailSection>

    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="w-full min-w-0 max-w-full">

      {/* SECTION HEADING */}

      <div className="mb-3 flex min-w-0 items-center gap-2">

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <h4 className="min-w-0 break-words text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600">
          {title}
        </h4>

      </div>

      {/* SECTION CONTENT */}

      <div
        className="
          box-border
          w-full min-w-0 max-w-full
          rounded-2xl
          border border-slate-200/80
          bg-white
          p-2
          shadow-[0_2px_10px_rgba(15,23,42,0.025)]
          transition-all duration-200
          hover:border-indigo-100
          sm:p-3
        "
      >
        {children}
      </div>

    </section>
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
  icon?: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        group box-border
        flex w-full min-w-0 max-w-full
        items-start gap-2
        overflow-hidden
        rounded-xl
        border border-transparent
        bg-slate-50/70
        px-2.5 py-3
        transition-all duration-200
        hover:border-indigo-100
        hover:bg-indigo-50/40
        sm:gap-3 sm:px-3
      "
    >

      {/* ICON */}

      {icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm transition-colors duration-200 group-hover:border-indigo-100 group-hover:text-[#2E3192]">
          {icon}
        </div>
      )}

      {/* CONTENT */}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-medium text-slate-400">
          {label}
        </p>

        <p
          title={value}
          className="
            mt-1
            text-xs font-semibold leading-5
            text-slate-700
            [overflow-wrap:anywhere]
          "
        >
          {value}
        </p>

      </div>

    </div>
  );
}