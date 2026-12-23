"use client";

import {
  CalendarDays,
  Clock3,
  FileText,
  PlaySquare,
  Images,
  Smartphone,
  CalendarCheck,
  Sparkles,
} from "lucide-react";

import {
  FaInstagram,
  FaFacebook,
  FaLinkedin,
  FaYoutube,
} from "react-icons/fa";

import { Poppins } from "next/font/google";

import UpcomingContentSkeleton from "./UpcomingContentSkeleton";

import {
  ClientDashboardUpcomingPost,
} from "@/src/types/client/dashboard.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface UpcomingContentProps {
  content: {
    nextPost: ClientDashboardUpcomingPost | null;
  } | null;
  isLoading: boolean;
}

/* =========================================================
   PLATFORM CONFIG
========================================================= */

const platformConfig = {
  instagram: {
    label: "Instagram",
    icon: FaInstagram,
    iconColor: "text-pink-600",
    iconBackground: "bg-pink-50",
    accent: "from-pink-500 to-orange-400",
  },

  facebook: {
    label: "Facebook",
    icon: FaFacebook,
    iconColor: "text-blue-600",
    iconBackground: "bg-blue-50",
    accent: "from-blue-600 to-sky-400",
  },

  linkedin: {
    label: "LinkedIn",
    icon: FaLinkedin,
    iconColor: "text-sky-700",
    iconBackground: "bg-sky-50",
    accent: "from-sky-700 to-blue-400",
  },

  youtube: {
    label: "YouTube",
    icon: FaYoutube,
    iconColor: "text-red-600",
    iconBackground: "bg-red-50",
    accent: "from-red-600 to-rose-400",
  },
};

/* =========================================================
   CONTENT TYPE CONFIG
========================================================= */

const contentTypeConfig = {
  post: {
    label: "Post",
    icon: FileText,
  },

  reel: {
    label: "Reel",
    icon: PlaySquare,
  },

  carousel: {
    label: "Carousel",
    icon: Images,
  },

  story: {
    label: "Story",
    icon: Smartphone,
  },
};

/* =========================================================
   FORMAT DATE
========================================================= */

const formatDate = (dateString: string): string => {
  if (!dateString) {
    return "—";
  }

  const date = new Date(
    `${dateString.substring(0, 10)}T00:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* =========================================================
   COMPONENT
========================================================= */

export default function UpcomingContent({
  content,
  isLoading,
}: UpcomingContentProps) {
  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <div className={poppins.className}>
        <UpcomingContentSkeleton />
      </div>
    );
  }

  const nextPost = content?.nextPost || null;

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (!nextPost) {
    return (
      <section className={`${poppins.className} w-full`}>
        {/* Header */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192] ring-1 ring-inset ring-indigo-100">
            <CalendarDays size={19} strokeWidth={1.8} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Upcoming Content
            </h2>

            <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">
              Your next scheduled social media content
            </p>
          </div>
        </div>

        {/* Empty Card */}
        <div className="relative flex min-h-[280px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:px-6">
          <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-100/60 blur-3xl" />

          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#2E3192] ring-1 ring-inset ring-indigo-100">
              <CalendarCheck size={25} strokeWidth={1.8} />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">
              No Upcoming Content
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-400 sm:text-sm">
              There are no scheduled social media posts at the moment. Your next scheduled content will appear here.
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* =======================================================
     PLATFORM
  ======================================================= */

  const platform = platformConfig[nextPost.platform];

  const PlatformIcon = platform?.icon || CalendarDays;

  /* =======================================================
     CONTENT TYPE
  ======================================================= */

  const contentType = contentTypeConfig[nextPost.contentType];

  const ContentTypeIcon = contentType?.icon || FileText;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full`}>
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192] ring-1 ring-inset ring-indigo-100">
          <CalendarDays size={19} strokeWidth={1.8} />
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Upcoming Content
          </h2>

          <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">
            Your next scheduled social media content
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_12px_32px_rgba(46,49,146,0.08)] sm:p-6">
        {/* Top Accent */}
        <div
          className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
            platform?.accent || "from-[#2E3192] to-indigo-400"
          }`}
        />

        {/* Background Decoration */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-100/50 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

        <div className="relative">
          {/* Platform Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  platform?.iconBackground || "bg-indigo-50"
                } ${
                  platform?.iconColor || "text-[#2E3192]"
                } ring-1 ring-inset ring-black/[0.03] transition-transform duration-300 group-hover:scale-105`}
              >
                <PlatformIcon size={23} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Next Scheduled Content
                </p>

                <h3 className="mt-1 truncate text-base font-bold text-slate-900 sm:text-lg">
                  {platform?.label || "Social Media"}
                </h3>
              </div>
            </div>

            {/* Scheduled Badge */}
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-[11px] font-bold text-[#2E3192]">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />

              <Clock3 size={14} strokeWidth={2} />

              <span>Scheduled</span>
            </div>
          </div>

          {/* Content Details */}
          <div className="mt-7">
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Content Details
            </h4>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Content Type */}
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors duration-300 hover:border-indigo-100 hover:bg-indigo-50/40">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm ring-1 ring-slate-100">
                  <ContentTypeIcon size={19} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Content Type
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-slate-800">
                    {contentType?.label || "Content"}
                  </p>
                </div>
              </div>

              {/* Scheduled Date */}
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors duration-300 hover:border-indigo-100 hover:bg-indigo-50/40">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm ring-1 ring-slate-100">
                  <CalendarDays size={19} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Scheduled Date
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-slate-800">
                    {formatDate(nextPost.postDate)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Note */}
          {nextPost.note && (
            <div className="mt-5 rounded-xl border border-indigo-100/80 bg-gradient-to-r from-indigo-50/70 to-violet-50/50 p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  <Sparkles size={14} strokeWidth={1.8} />
                </div>

                <p className="text-[10px] font-bold uppercase tracking-wider text-[#2E3192]">
                  Note
                </p>
              </div>

              <p className="mt-3 line-clamp-3 text-xs leading-6 text-slate-600 sm:text-sm">
                {nextPost.note}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}