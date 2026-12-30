"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { FaInstagram } from "react-icons/fa";
import { Poppins } from "next/font/google";

import {
  Grid3X3,
  Eye,
  X,
  ImageOff,
  CalendarDays,
  Video,
  Images,
  Clock3,
  ChevronDown,
} from "lucide-react";

import type {
  SocialCalendarPost,
  SocialCalendarSocialAccount,
} from "@/src/types/admin/socialCalendar.types";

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

interface SocialCalendarClientOption {
  id: number;
  uuid: string;
  name: string;
}

interface SocialCalendarInstagramPreviewProps {
  posts: SocialCalendarPost[];
  accounts: SocialCalendarSocialAccount[];
  clients: SocialCalendarClientOption[];
  selectedClientId: string;
  onClientChange: (clientId: string) => void;
  onViewPost?: (post: SocialCalendarPost) => void;
}

/* =========================================================
   HELPERS
========================================================= */

const getClientName = (post: SocialCalendarPost): string => {
  return post.client?.name || "Unknown Client";
};

const getPostDate = (post: SocialCalendarPost): number => {
  const date = new Date(post.post_date).getTime();

  return Number.isNaN(date) ? 0 : date;
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/* =========================================================
   POST MEDIA HELPERS
========================================================= */

const getPostMedia = (post: SocialCalendarPost) => {
  return [...(post.media || [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
};

const getPostImages = (post: SocialCalendarPost): string[] => {
  return getPostMedia(post)
    .filter((media) => media.media_type === "image")
    .map((media) => media.file_url)
    .filter(Boolean);
};

const getPostThumbnail = (
  post: SocialCalendarPost
): string | null => {
  const media = getPostMedia(post);

  return (
    media.find((item) => item.media_type === "thumbnail")
      ?.file_url ||
    media.find((item) => item.media_type === "image")?.file_url ||
    null
  );
};

const getPostVideo = (
  post: SocialCalendarPost
): string | null => {
  return (
    getPostMedia(post).find(
      (media) => media.media_type === "video"
    )?.file_url || null
  );
};

const getPostModalImages = (
  post: SocialCalendarPost
): string[] => {
  const images = getPostImages(post);

  if (images.length > 0) return images;

  const thumbnail = getPostThumbnail(post);

  return thumbnail ? [thumbnail] : [];
};

/* =========================================================
   COMPONENT
========================================================= */

const SocialCalendarInstagramPreview = ({
  posts,
  accounts,
  clients,
  selectedClientId,
  onClientChange,
  onViewPost,
}: SocialCalendarInstagramPreviewProps) => {
  const [selectedPost, setSelectedPost] =
    useState<SocialCalendarPost | null>(null);

  /* =========================================================
     SELECTED CLIENT
  ========================================================= */

  const selectedClient = useMemo(() => {
    if (!selectedClientId) return null;

    return (
      clients.find(
        (client) => String(client.id) === selectedClientId
      ) || null
    );
  }, [clients, selectedClientId]);

  /* =========================================================
     INSTAGRAM POSTS
  ========================================================= */

  const instagramPosts = useMemo(() => {
    return posts
      .filter(
        (post) =>
          post.platform?.toLowerCase() === "instagram"
      )
      .sort(
        (a, b) => getPostDate(b) - getPostDate(a)
      );
  }, [posts]);

  /* =========================================================
     FILTER POSTS BY CLIENT
  ========================================================= */

  const filteredPosts = useMemo(() => {
    if (!selectedClientId) {
      return instagramPosts;
    }

    return instagramPosts.filter(
      (post) =>
        String(post.client_id) === selectedClientId
    );
  }, [instagramPosts, selectedClientId]);

  /* =========================================================
     INSTAGRAM ACCOUNT
  ========================================================= */

  const selectedAccount = useMemo(() => {
    const instagramAccounts = accounts.filter(
      (account) =>
        account.platform?.toLowerCase() === "instagram"
    );

    return instagramAccounts[0] || null;
  }, [accounts]);

  /* =========================================================
     VISIBLE POSTS
  ========================================================= */

  const visiblePosts = useMemo(() => {
    return filteredPosts.slice(0, 9);
  }, [filteredPosts]);

  /* =========================================================
     PROFILE DETAILS
  ========================================================= */

  const profileName = selectedClientId
    ? selectedAccount?.display_name ||
      selectedAccount?.username ||
      selectedClient?.name ||
      "Instagram Account"
    : "Ekara";

  const profileUsername = selectedClientId
    ? selectedAccount?.username || null
    : "hello.ekara";

  const profilePicture = selectedClientId
    ? selectedAccount?.profile_picture_url || null
    : null;

  const profileInitial =
    profileName.charAt(0).toUpperCase() || "E";

  /* =========================================================
     PROFILE STATS
  ========================================================= */

  const reelCount = filteredPosts.filter(
    (post) => post.content_type === "reel"
  ).length;

  const carouselCount = filteredPosts.filter(
    (post) => post.content_type === "carousel"
  ).length;

  /* =========================================================
     POST ACTIONS
  ========================================================= */

  const handlePostClick = (post: SocialCalendarPost) => {
    if (onViewPost) {
      onViewPost(post);
      return;
    }

    setSelectedPost(post);
  };

  const handleCloseModal = () => {
    setSelectedPost(null);
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <aside
      className={`${poppins.className} flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_5px_25px_rgba(15,23,42,0.045)]`}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="relative flex items-center justify-between gap-3 overflow-hidden border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400" />

        <div className="flex min-w-0 items-center gap-3">
          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-pink-100 bg-white text-pink-500 shadow-sm sm:flex">
            <FaInstagram size={19} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-[13px] font-semibold tracking-tight text-slate-800">
              Instagram Preview Feed
            </h3>

            <p className="mt-0.5 text-[9px] text-slate-400 sm:text-[10px]">
              Social media feed
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-pink-100 bg-pink-50 px-3 py-1.5 text-[9px] font-semibold text-pink-600">
          <span className="h-1.5 w-1.5 rounded-full bg-pink-500" />
          Instagram
        </span>
      </div>

      {/* =====================================================
          PROFILE SECTION
      ===================================================== */}

      <div className="border-b border-slate-100 p-4 sm:p-5">
        <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-white via-white to-pink-50/40 p-4 sm:p-5">
          <div className="flex items-center gap-3.5">
            {/* AVATAR */}

            <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-[2.5px] shadow-sm shadow-pink-100">
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[2px] border-white bg-slate-100 text-base font-semibold text-[#2E3192]">
                {profilePicture ? (
                  <Image
                    src={profilePicture}
                    alt={profileName}
                    fill
                    unoptimized
                    sizes="58px"
                    className="object-cover"
                  />
                ) : (
                  profileInitial
                )}
              </div>
            </div>

            {/* ACCOUNT DETAILS */}

            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-slate-800 sm:text-[13px]">
                {profileName}
              </p>

              <p className="mt-1 truncate text-[10px] text-slate-400">
                {profileUsername
                  ? `@${profileUsername.replace(/^@/, "")}`
                  : selectedClientId
                    ? "Instagram account not connected"
                    : "Instagram profile"}
              </p>

              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50/80 px-2 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                <span className="text-[8px] font-medium text-emerald-600">
                  Social profile
                </span>
              </div>
            </div>

            {/* CLIENT SELECT */}

            <div className="relative shrink-0">
              <select
                value={selectedClientId}
                onChange={(event) =>
                  onClientChange(event.target.value)
                }
                aria-label="Filter Instagram preview by client"
                className="h-9 max-w-[125px] appearance-none rounded-xl border border-slate-200 bg-white py-1.5 pl-2.5 pr-7 text-[9px] font-medium text-slate-600 shadow-sm outline-none transition-colors focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 sm:max-w-[150px] sm:text-[10px]"
              >
                <option value="">All Clients</option>

                {clients.map((client) => (
                  <option
                    key={client.uuid}
                    value={String(client.id)}
                  >
                    {client.name}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* PROFILE STATS */}

          <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100 overflow-hidden rounded-xl border border-slate-100 bg-white py-3.5">
            <div className="text-center">
              <p className="text-base font-semibold tabular-nums text-slate-800">
                {filteredPosts.length}
              </p>

              <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Posts
              </p>
            </div>

            <div className="text-center">
              <p className="text-base font-semibold tabular-nums text-slate-800">
                {reelCount}
              </p>

              <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Reels
              </p>
            </div>

            <div className="text-center">
              <p className="text-base font-semibold tabular-nums text-slate-800">
                {carouselCount}
              </p>

              <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                Carousels
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          POSTS HEADER
      ===================================================== */}

      <div className="flex items-center justify-between gap-2 border-y border-slate-100 bg-slate-50/40 px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <Grid3X3 size={15} />
          </div>

          <div className="min-w-0">
            <h4 className="text-[11px] font-semibold text-slate-700 sm:text-xs">
              Recent Posts
            </h4>

            <p className="mt-0.5 text-[8px] text-slate-400">
              Latest Instagram content
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-[8px] font-semibold text-slate-500">
          {filteredPosts.length} Total
        </span>
      </div>

      {/* =====================================================
          INSTAGRAM MEDIA GRID
      ===================================================== */}

      <div className="task-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
        {visiblePosts.length > 0 ? (
          <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
            {visiblePosts.map((post) => {
              const imageUrl = getPostThumbnail(post);
              const videoUrl = getPostVideo(post);
              const images = getPostImages(post);

              return (
                <button
                  type="button"
                  key={post.uuid}
                  onClick={() => handlePostClick(post)}
                  title={post.note || "View Instagram post"}
                  aria-label="View Instagram post preview"
                  className="group relative aspect-[3/4] min-w-0 overflow-hidden rounded-none bg-slate-100 text-left outline-none transition-all duration-200 hover:shadow-lg hover:ring-2 hover:ring-[#2E3192]/25 focus-visible:ring-2 focus-visible:ring-[#2E3192]"
                >
                  {/* THUMBNAIL */}

                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={post.note || "Instagram post"}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 30vw, 220px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : videoUrl ? (
                    <video
                      src={videoUrl}
                      muted
                      playsInline
                      preload="metadata"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-slate-100 text-slate-400">
                      <ImageOff size={21} />

                      <span className="text-[8px]">
                        No media
                      </span>
                    </div>
                  )}

                  {/* HOVER OVERLAY */}

                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/0 opacity-0 transition-all duration-200 group-hover:bg-slate-950/45 group-hover:opacity-100">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-sm">
                      <Eye size={17} />
                    </div>

                    <span className="mt-1.5 text-[8px] font-medium text-white">
                      Preview
                    </span>
                  </div>

                  {/* CONTENT TYPE */}

                  {post.content_type !== "post" && (
                    <span className="absolute right-1.5 top-1.5 rounded-md border border-white/20 bg-slate-950/55 px-1.5 py-1 text-[7px] font-semibold capitalize text-white backdrop-blur-sm">
                      {post.content_type}
                    </span>
                  )}

                  {/* VIDEO ICON */}

                  {videoUrl && (
                    <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-lg bg-slate-950/60 text-white backdrop-blur-sm">
                      <Video size={12} />
                    </span>
                  )}

                  {/* CAROUSEL ICON */}

                  {images.length > 1 && (
                    <span className="absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-lg bg-slate-950/65 px-1.5 py-1 text-[8px] font-semibold text-white backdrop-blur-sm">
                      <Images size={10} />
                      {images.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          /* EMPTY STATE */

          <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-gradient-to-br from-slate-50 to-pink-50/30 px-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-100 bg-white text-pink-500 shadow-sm">
              <FaInstagram size={24} />
            </div>

            <h4 className="mt-4 text-xs font-semibold text-slate-700">
              No Instagram Posts
            </h4>

            <p className="mt-1.5 max-w-[220px] text-[9px] leading-5 text-slate-400">
              Create Instagram posts and upload images or videos
              to see the preview here.
            </p>
          </div>
        )}

        {/* SHOWING POSTS */}

        {filteredPosts.length > 9 && (
          <p className="mt-3 text-center text-[9px] font-medium text-slate-400">
            Showing 9 of {filteredPosts.length} posts
          </p>
        )}

        {/* FOOTER */}

        {filteredPosts.length > 0 && (
          <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-3.5">
            <CalendarDays
              size={12}
              className="text-slate-400"
            />

            <span className="text-[8px] font-medium text-slate-400">
              Latest Instagram content
            </span>
          </div>
        )}
      </div>

      {/* =====================================================
          POST DETAIL MODAL
      ===================================================== */}

      {selectedPost && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-4"
          onClick={handleCloseModal}
        >
          <div
            className={`${poppins.className} relative flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl`}
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 text-white">
                  <FaInstagram size={16} />
                </div>

                <div>
                  <h4 className="text-[11px] font-semibold text-slate-800">
                    Instagram Post
                  </h4>

                  <p className="text-[8px] text-slate-400">
                    Post preview and details
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close preview"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-100 text-slate-400 transition-colors hover:border-rose-100 hover:bg-rose-50 hover:text-rose-500"
              >
                <X size={15} />
              </button>
            </div>

            {/* MODAL MEDIA */}

            <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/80 p-3 sm:p-4">
              {/* VIDEO */}

              {getPostVideo(selectedPost) && (
                <div className="mb-3 overflow-hidden rounded-xl border border-slate-200 bg-black">
                  <video
                    src={getPostVideo(selectedPost)!}
                    controls
                    playsInline
                    preload="metadata"
                    className="max-h-[420px] w-full object-contain"
                  />
                </div>
              )}

              {/* IMAGES */}

              {getPostModalImages(selectedPost).length > 0 ? (
                <div
                  className={
                    getPostModalImages(selectedPost).length > 1
                      ? "grid grid-cols-2 gap-2"
                      : "grid grid-cols-1 gap-2"
                  }
                >
                  {getPostModalImages(selectedPost).map(
                    (imageUrl, index) => (
                      <div
                        key={`${selectedPost.uuid}-image-${index}`}
                        className="relative aspect-[3/4] overflow-hidden rounded-none border border-slate-200 bg-white"
                      >
                        <Image
                          src={imageUrl}
                          alt={`Instagram post image ${index + 1}`}
                          fill
                          unoptimized
                          sizes="420px"
                          className="object-contain"
                        />
                      </div>
                    )
                  )}
                </div>
              ) : !getPostVideo(selectedPost) ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-white text-slate-400">
                  <ImageOff size={28} />

                  <span className="text-[10px]">
                    No media available
                  </span>
                </div>
              ) : null}
            </div>

            {/* MODAL DETAILS */}

            <div className="shrink-0 space-y-3 border-t border-slate-100 bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-[1.5px]">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-[10px] font-semibold text-[#2E3192]">
                      {(
                        selectedPost.socialAccount?.display_name ||
                        selectedPost.socialAccount?.username ||
                        getClientName(selectedPost)
                      )
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-semibold text-slate-700">
                      {selectedPost.socialAccount?.display_name ||
                        selectedPost.socialAccount?.username ||
                        getClientName(selectedPost)}
                    </p>

                    {selectedPost.socialAccount?.username && (
                      <p className="mt-0.5 truncate text-[8px] text-slate-400">
                        @
                        {selectedPost.socialAccount.username.replace(
                          /^@/,
                          ""
                        )}
                      </p>
                    )}

                    <p className="mt-0.5 truncate text-[8px] text-slate-400">
                      {getClientName(selectedPost)}
                    </p>
                  </div>
                </div>

                {selectedPost.socialAccount?.status && (
                  <span className="shrink-0 rounded-lg border border-emerald-100 bg-emerald-50 px-2 py-1 text-[8px] font-semibold capitalize text-emerald-600">
                    {selectedPost.socialAccount.status}
                  </span>
                )}
              </div>

              {/* CAPTION */}

              {selectedPost.note && (
                <p className="break-words text-[10px] leading-[1.7] text-slate-600">
                  {selectedPost.note}
                </p>
              )}

              {/* POST TYPE AND DATE */}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-lg bg-indigo-50 px-2 py-1 text-[8px] font-semibold capitalize text-[#2E3192]">
                    {selectedPost.content_type}
                  </span>

                  <span className="flex items-center gap-1 text-[8px] text-slate-400">
                    <Clock3 size={10} />
                    {formatDate(selectedPost.post_date)}
                  </span>
                </div>

                <span className="text-[8px] font-medium text-slate-400">
                  Instagram Preview
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default SocialCalendarInstagramPreview;