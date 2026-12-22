
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { FaInstagram } from "react-icons/fa";

import {
  ChevronDown,
  Grid3X3,
  Eye,
  X,
  ImageOff,
  CalendarDays,
  Video,
  Images,
} from "lucide-react";

import type {
  SocialCalendarPost,
  SocialCalendarSocialAccount,
} from "@/src/types/admin/socialCalendar.types";

/* ========================= TYPES ========================= */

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

/* ========================= HELPERS ========================= */

const getClientName = (post: SocialCalendarPost): string => {
  return post.client?.name || "Unknown Client";
};

const getPostDate = (post: SocialCalendarPost): number => {
  const date = new Date(post.post_date).getTime();

  return Number.isNaN(date) ? 0 : date;
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/* ========================= POST MEDIA HELPERS ========================= */

const getPostMedia = (post: SocialCalendarPost) => {
  return [...(post.media || [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
};

/* ========================= GET POST IMAGES ========================= */

const getPostImages = (post: SocialCalendarPost): string[] => {
  return getPostMedia(post)
    .filter((media) => media.media_type === "image")
    .map((media) => media.file_url)
    .filter(Boolean);
};

/* ========================= GET POST THUMBNAIL ========================= */

const getPostThumbnail = (
  post: SocialCalendarPost
): string | null => {
  const media = getPostMedia(post);

  return (
    media.find(
      (item) => item.media_type === "thumbnail"
    )?.file_url ||
    media.find(
      (item) => item.media_type === "image"
    )?.file_url ||
    null
  );
};

/* ========================= GET POST VIDEO ========================= */

const getPostVideo = (
  post: SocialCalendarPost
): string | null => {
  return (
    getPostMedia(post).find(
      (media) => media.media_type === "video"
    )?.file_url || null
  );
};

/* ========================= GET MODAL IMAGES ========================= */

const getPostModalImages = (
  post: SocialCalendarPost
): string[] => {
  const images = getPostImages(post);

  if (images.length > 0) {
    return images;
  }

  const thumbnail = getPostThumbnail(post);

  return thumbnail ? [thumbnail] : [];
};

/* ========================= COMPONENT ========================= */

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

  /* ========================= SELECTED CLIENT ========================= */

  const selectedClient = useMemo(() => {
    if (!selectedClientId) return null;

    return (
      clients.find(
        (client) =>
          String(client.id) === selectedClientId
      ) || null
    );
  }, [clients, selectedClientId]);

  /* ========================= INSTAGRAM POSTS ========================= */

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

  /* ========================= FILTER POSTS BY CLIENT ========================= */

  const filteredPosts = useMemo(() => {
    if (!selectedClientId) {
      return instagramPosts;
    }

    return instagramPosts.filter(
      (post) =>
        String(post.client_id) === selectedClientId
    );
  }, [instagramPosts, selectedClientId]);

  /* ========================= INSTAGRAM ACCOUNT ========================= */

  const selectedAccount = useMemo(() => {
    const instagramAccounts = accounts.filter(
      (account) =>
        account.platform?.toLowerCase() === "instagram"
    );

    return instagramAccounts[0] || null;
  }, [accounts]);

  /* ========================= VISIBLE POSTS ========================= */

  const visiblePosts = useMemo(() => {
    return filteredPosts.slice(0, 9);
  }, [filteredPosts]);

  /* ========================= PROFILE DETAILS ========================= */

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

  /* ========================= OPEN POST ========================= */

  const handlePostClick = (post: SocialCalendarPost) => {
    if (onViewPost) {
      onViewPost(post);
      return;
    }

    setSelectedPost(post);
  };

  /* ========================= CLOSE MODAL ========================= */

  const handleCloseModal = () => {
    setSelectedPost(null);
  };

  /* ========================= RENDER ========================= */

  return (
    <aside className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* ========================= HEADER ========================= */}

      <div className="border-b border-slate-100 px-3 py-3">

        <div className="flex items-center justify-between gap-2">

          <div className="flex min-w-0 items-center gap-2">

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400">

              <FaInstagram
                size={17}
                className="text-white"
              />

            </div>

            <div className="min-w-0">

              <h3 className="truncate text-xs font-semibold text-slate-800">
                Instagram Preview
              </h3>

              <p className="text-[9px] text-slate-400">
                Social media feed
              </p>

            </div>

          </div>

          <span className="shrink-0 rounded-md bg-pink-50 px-2 py-1 text-[8px] font-semibold text-pink-600">
            Instagram
          </span>

        </div>

      </div>

      {/* ========================= CLIENT PROFILE ========================= */}

      <div className="border-b border-slate-100 p-3">

        <div className="flex items-center gap-2.5">

          {/* PROFILE AVATAR */}

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-[2px]">

            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-white bg-slate-100 text-xs font-bold text-[#2E3192]">

              {profilePicture ? (

                <Image
                  src={profilePicture}
                  alt={profileName}
                  fill
                  unoptimized
                  sizes="40px"
                  className="object-cover"
                />

              ) : (

                profileInitial

              )}

            </div>

          </div>

          {/* PROFILE DETAILS */}

          <div className="min-w-0 flex-1">

            <p className="truncate text-[10px] font-semibold text-slate-800">
              {profileName}
            </p>

            <p className="mt-0.5 truncate text-[9px] text-slate-400">

              {profileUsername
                ? `@${profileUsername.replace(/^@/, "")}`
                : selectedClientId
                  ? "Instagram account not connected"
                  : "Instagram profile"}

            </p>

          </div>

          {/* CLIENT SELECT */}

          <div className="relative shrink-0">

            <select
              value={selectedClientId}
              onChange={(event) =>
                onClientChange(event.target.value)
              }
              aria-label="Filter Instagram preview by client"
              className="h-8 max-w-[130px] appearance-none rounded-lg border border-slate-200 bg-white py-1 pl-2 pr-6 text-[9px] font-medium text-slate-600 outline-none focus:border-[#2E3192]"
            >

              <option value="">
                All Clients
              </option>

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
              size={11}
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
            />

          </div>

        </div>

        {/* PROFILE STATS */}

        <div className="mt-3 grid grid-cols-3 rounded-lg bg-slate-50 py-2">

          <div className="text-center">

            <p className="text-xs font-semibold text-slate-800">
              {filteredPosts.length}
            </p>

            <p className="mt-0.5 text-[8px] text-slate-400">
              Posts
            </p>

          </div>

          <div className="border-x border-slate-200 text-center">

            <p className="text-xs font-semibold text-slate-800">

              {filteredPosts.filter(
                (post) => post.content_type === "reel"
              ).length}

            </p>

            <p className="mt-0.5 text-[8px] text-slate-400">
              Reels
            </p>

          </div>

          <div className="text-center">

            <p className="text-xs font-semibold text-slate-800">

              {filteredPosts.filter(
                (post) => post.content_type === "carousel"
              ).length}

            </p>

            <p className="mt-0.5 text-[8px] text-slate-400">
              Carousels
            </p>

          </div>

        </div>

      </div>

      {/* ========================= FEED TABS ========================= */}

      <div className="flex h-9 items-center justify-center border-b border-slate-100">

        <div className="flex h-full items-center gap-2 border-b-2 border-[#2E3192] px-4 text-[#2E3192]">

          <Grid3X3 size={13} />

          <span className="text-[9px] font-semibold uppercase tracking-wide">
            Posts
          </span>

        </div>

      </div>

      {/* ========================= INSTAGRAM STYLE MEDIA GRID ========================= */}

      <div className="p-2.5">

        {visiblePosts.length > 0 ? (

          <div className="grid grid-cols-3 gap-1.5">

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
                  className="group relative aspect-square min-w-0 overflow-hidden rounded-md bg-slate-100 text-left outline-none transition-all hover:ring-2 hover:ring-[#2E3192]/30 focus-visible:ring-2 focus-visible:ring-[#2E3192]"
                >

                  {/* THUMBNAIL / IMAGE */}

                  {imageUrl ? (

                    <Image
                      src={imageUrl}
                      alt={post.note || "Instagram post"}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 30vw, 100px"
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

                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-slate-100 text-slate-400">

                      <ImageOff size={17} />

                      <span className="text-[7px]">
                        No media
                      </span>

                    </div>

                  )}

                  {/* HOVER PREVIEW */}

                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/45 group-hover:opacity-100">

                    <Eye
                      size={19}
                      className="text-white"
                    />

                    <span className="mt-1 px-1 text-center text-[8px] font-medium text-white">
                      Preview
                    </span>

                  </div>

                  {/* CONTENT TYPE */}

                  {post.content_type !== "post" && (

                    <span className="absolute right-1 top-1 rounded bg-black/50 px-1 py-0.5 text-[7px] font-semibold capitalize text-white">
                      {post.content_type}
                    </span>

                  )}

                  {/* REEL VIDEO ICON */}

                  {videoUrl && (

                    <span className="absolute bottom-1 right-1 rounded bg-black/60 p-1">

                      <Video
                        size={12}
                        className="text-white"
                      />

                    </span>

                  )}

                  {/* CAROUSEL / MULTIPLE IMAGE ICON */}

                  {images.length > 1 && (

                    <span className="absolute bottom-1 right-1 flex items-center gap-1 rounded bg-black/60 px-1.5 py-1 text-[8px] font-semibold text-white">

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

          <div className="flex min-h-[210px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-50 text-pink-500">

              <FaInstagram size={19} />

            </div>

            <h4 className="mt-3 text-[11px] font-semibold text-slate-700">
              No Instagram Posts
            </h4>

            <p className="mt-1 max-w-[180px] text-[9px] leading-4 text-slate-400">
              Create Instagram posts and upload images or videos to see the preview here.
            </p>

          </div>

        )}

        {/* SHOWING POSTS */}

        {filteredPosts.length > 9 && (

          <p className="mt-3 text-center text-[9px] text-slate-400">
            Showing 9 of {filteredPosts.length} posts
          </p>

        )}

        {/* FOOTER */}

        {filteredPosts.length > 0 && (

          <div className="mt-3 flex items-center justify-center gap-1 border-t border-slate-100 pt-2.5">

            <CalendarDays
              size={11}
              className="text-slate-400"
            />

            <span className="text-[8px] text-slate-400">
              Latest Instagram content
            </span>

          </div>

        )}

      </div>

      {/* ========================= POST DETAIL MODAL ========================= */}

      {selectedPost && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={handleCloseModal}
        >

          <div
            className="relative w-full max-w-[460px] overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">

              <div className="flex items-center gap-2">

                <FaInstagram
                  size={17}
                  className="text-pink-500"
                />

                <span className="text-xs font-semibold text-slate-800">
                  Instagram Post
                </span>

              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close preview"
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >

                <X size={16} />

              </button>

            </div>

            {/* ========================= MODAL MEDIA PREVIEW ========================= */}

            <div className="max-h-[65vh] overflow-y-auto bg-slate-50 p-3">

              {/* REEL VIDEO */}

              {getPostVideo(selectedPost) && (

                <div className="mb-3 overflow-hidden rounded-lg bg-black">

                  <video
                    src={getPostVideo(selectedPost)!}
                    controls
                    playsInline
                    preload="metadata"
                    className="max-h-[420px] w-full object-contain"
                  />

                </div>

              )}

              {/* UPLOADED IMAGES */}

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
                        className="relative aspect-square overflow-hidden rounded-lg bg-slate-100"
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

                <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 text-slate-400">

                  <ImageOff size={28} />

                  <span className="text-xs">
                    No media available
                  </span>

                </div>

              ) : null}

            </div>

            {/* ========================= MODAL DETAILS ========================= */}

            <div className="space-y-2 p-4">

              <div className="flex items-center justify-between gap-2">

                <div className="min-w-0">

                  <p className="truncate text-[10px] font-semibold text-slate-700">

                    {selectedPost.socialAccount?.display_name ||
                      selectedPost.socialAccount?.username ||
                      getClientName(selectedPost)}

                  </p>

                  {selectedPost.socialAccount?.username && (

                    <p className="mt-0.5 text-[9px] text-slate-400">
                      @{selectedPost.socialAccount.username.replace(/^@/, "")}
                    </p>

                  )}

                  <p className="mt-0.5 text-[8px] text-slate-400">
                    {getClientName(selectedPost)}
                  </p>

                </div>

                {selectedPost.socialAccount?.status && (

                  <span className="shrink-0 rounded-md bg-green-50 px-2 py-1 text-[8px] font-semibold capitalize text-green-600">
                    {selectedPost.socialAccount.status}
                  </span>

                )}

              </div>

              {/* POST CAPTION */}

              {selectedPost.note && (

                <p className="text-[11px] leading-5 text-slate-600">
                  {selectedPost.note}
                </p>

              )}

              {/* POST TYPE AND DATE */}

              <div className="flex items-center justify-between border-t border-slate-100 pt-2">

                <span className="text-[9px] capitalize text-slate-400">
                  {selectedPost.content_type}
                </span>

                <span className="text-[9px] text-slate-400">
                  {formatDate(selectedPost.post_date)}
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