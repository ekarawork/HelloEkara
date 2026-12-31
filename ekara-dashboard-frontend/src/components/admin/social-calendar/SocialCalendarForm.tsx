"use client";

import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Loader2,
  Upload,
  X,
  Image as ImageIcon,
  Video,
  UserRound,
  CalendarDays,
  Globe,
  FileText,
  Info,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";

import {
  FaInstagram,
} from "react-icons/fa";

import { Poppins } from "next/font/google";

import type {
  SocialCalendarPost,
  CreateSocialCalendarPostPayload,
  SocialCalendarContentType,
  SocialCalendarPlatform,
} from "@/src/types/admin/socialCalendar.types";
import SocialCalendarImageCropModal from
  "@/src/components/admin/social-calendar/SocialCalendarImageCropModal";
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

interface SocialCalendarUploadMedia {
  thumbnail?: File | null;
  video?: File | null;
  images?: File[];
}

interface SocialCalendarFormProps {
  mode?: "create" | "edit";
  post?: SocialCalendarPost | null;
  clients?: SocialCalendarClientOption[];
  isLoading?: boolean;
  defaultPostDate?: string;

  onSubmit: (
    payload: CreateSocialCalendarPostPayload,
    media: SocialCalendarUploadMedia
  ) => void | Promise<void>;

  onCancel: () => void;
}

/* =========================================================
   OPTIONS
========================================================= */

const PLATFORM_OPTIONS: {
  value: SocialCalendarPlatform;
  label: string;
}[] = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube" },
];

const CONTENT_TYPE_OPTIONS: {
  value: SocialCalendarContentType;
  label: string;
}[] = [
  { value: "post", label: "Post" },
  { value: "reel", label: "Reel" },
  { value: "carousel", label: "Carousel" },
  { value: "story", label: "Story" },
];

/* =========================================================
   HELPERS
========================================================= */

const getTodayDate = (): string => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarForm({
  mode = "create",
  post = null,
  clients = [],
  isLoading = false,
  defaultPostDate,
  onSubmit,
  onCancel,
}: SocialCalendarFormProps) {
  const [clientId, setClientId] = useState<string>("");
  const [postDate, setPostDate] = useState<string>(getTodayDate());

  const [platform, setPlatform] =
    useState<SocialCalendarPlatform>("instagram");

  const [contentType, setContentType] =
    useState<SocialCalendarContentType>("post");

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);

  const [isCropModalOpen, setIsCropModalOpen] = useState(false);

const [pendingCropFile, setPendingCropFile] =
  useState<File | null>(null);

const [cropTarget, setCropTarget] = useState<
  "thumbnail" | "images" | null
>(null);

const [pendingImageQueue, setPendingImageQueue] =
  useState<File[]>([]);

  const [note, setNote] = useState<string>("");

  const [errors, setErrors] =
    useState<Record<string, string>>({});

  const isInstagram = platform === "instagram";

  /* =====================================================
     INITIALIZE FORM
  ===================================================== */

  useEffect(() => {
    if (mode === "edit" && post) {
      setClientId(String(post.client_id));

      setPostDate(
        post.post_date?.slice(0, 10) || getTodayDate()
      );

      setPlatform(post.platform);
      setContentType(post.content_type);
      setNote(post.note || "");
      setErrors({});

      return;
    }

    setClientId("");
    setPostDate(defaultPostDate || getTodayDate());
    setPlatform("instagram");
    setContentType("post");
    setNote("");
    setThumbnail(null);
    setVideo(null);
    setImages([]);
    setErrors({});
  }, [mode, post, defaultPostDate]);

  /* =====================================================
     VALIDATION
  ===================================================== */

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!clientId) {
      newErrors.client_id = "Client is required.";
    }

    if (!postDate) {
      newErrors.post_date = "Post date is required.";
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(postDate)) {
      newErrors.post_date =
        "Post date must be in YYYY-MM-DD format.";
    }

    if (!platform) {
      newErrors.platform = "Platform is required.";
    }

    if (!contentType) {
      newErrors.content_type = "Content type is required.";
    }

    /* MEDIA VALIDATION */

    if (platform === "instagram") {
      const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
      const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

      const validateImageFiles = (files: File[]) => {
        return files.every(
          (file) =>
            ["image/jpeg", "image/png", "image/webp"].includes(
              file.type
            ) && file.size <= MAX_IMAGE_SIZE
        );
      };

      const validateVideoFile = (file: File | null) => {
        if (!file) return true;

        return (
          ["video/mp4", "video/webm", "video/quicktime"].includes(
            file.type
          ) && file.size <= MAX_VIDEO_SIZE
        );
      };

      if (contentType === "post") {
        if (!thumbnail && images.length === 0) {
          newErrors.media =
            "Please select one thumbnail or one image.";
        } else if (images.length > 1) {
          newErrors.media = "Post allows only one image.";
        }
      }

      if (contentType === "reel") {
        if (!thumbnail) {
          newErrors.thumbnail = "Reel thumbnail is required.";
        }

        if (!video) {
          newErrors.video = "Reel video is required.";
        }
      }

      if (contentType === "carousel") {
        if (!thumbnail) {
          newErrors.thumbnail = "Carousel thumbnail is required.";
        }

        if (images.length < 2) {
          newErrors.images =
            "Carousel requires at least 2 images.";
        }
      }

      if (contentType === "story" && images.length < 2) {
        newErrors.images =
          "Story requires at least 2 images.";
      }

      if (!validateImageFiles(images)) {
        newErrors.images =
          "Only JPG, PNG or WEBP images up to 10 MB are allowed.";
      }

      if (thumbnail && !validateImageFiles([thumbnail])) {
        newErrors.thumbnail =
          "Thumbnail must be JPG, PNG or WEBP and up to 10 MB.";
      }

      if (!validateVideoFile(video)) {
        newErrors.video =
          "Video must be MP4, WEBM or MOV and up to 100 MB.";
      }
    }

    if (note.length > 5000) {
      newErrors.note =
        "Note cannot be longer than 5000 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    const payload: CreateSocialCalendarPostPayload = {
      client_id: Number(clientId),
      post_date: postDate,
      platform,
      content_type: contentType,
      note: note.trim() || undefined,
    };

    const media: SocialCalendarUploadMedia = {
      thumbnail,
      video,
      images,
    };

    await onSubmit(payload, media);
  };

  /* =====================================================
   IMAGE CROP HANDLING
===================================================== */

const openCropModal = (
  files: File[],
  target: "thumbnail" | "images"
) => {
  if (!files.length) return;

  setCropTarget(target);
  setPendingImageQueue(files.slice(1));
  setPendingCropFile(files[0]);
  setIsCropModalOpen(true);
};

const handleApplyCroppedImage = (croppedFile: File) => {
  if (cropTarget === "thumbnail") {
    setThumbnail(croppedFile);
    clearError("thumbnail");
  }

  if (cropTarget === "images") {
    setImages((previous) => [...previous, croppedFile]);
    clearError("images");
    clearError("media");
  }

  if (pendingImageQueue.length > 0) {
    setPendingCropFile(pendingImageQueue[0]);
    setPendingImageQueue((previous) => previous.slice(1));
    return;
  }

  setPendingCropFile(null);
  setPendingImageQueue([]);
  setCropTarget(null);
  setIsCropModalOpen(false);
};

const handleCancelCrop = () => {
  setPendingCropFile(null);
  setPendingImageQueue([]);
  setCropTarget(null);
  setIsCropModalOpen(false);
};

  /* =====================================================
     ERROR CLEAR
  ===================================================== */

  const clearError = (fieldName: string) => {
    if (!errors[fieldName]) return;

    setErrors((previous) => ({
      ...previous,
      [fieldName]: "",
    }));
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <form
      onSubmit={handleSubmit}
      className={`${poppins.className} w-full min-w-0`}
    >
      <div className="space-y-5">

        {/* POST INFORMATION */}

        <FormSection
          title="Post Information"
          description="Choose the client, publishing date and social platform."
          icon={<FileText size={16} />}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            <CustomSelectField
              label="Client"
              name="client_id"
              value={clientId}
              icon={<UserRound size={16} />}
              placeholder="Select client"
              options={clients.map((client) => ({
                value: String(client.id),
                label: client.name,
              }))}
              onChange={(value) => {
                setClientId(value);
                clearError("client_id");
              }}
              disabled={isLoading}
              error={errors.client_id}
              required
            />

            <CustomDatePickerField
              label="Post date"
              name="post_date"
              value={postDate}
              onChange={(value) => {
                setPostDate(value);
                clearError("post_date");
              }}
              disabled={isLoading}
              error={errors.post_date}
              required
            />

          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            <CustomSelectField
              label="Platform"
              name="platform"
              value={platform}
              icon={<Globe size={16} />}
              options={PLATFORM_OPTIONS}
              onChange={(value) => {
                const selectedPlatform = value as SocialCalendarPlatform;

                setPlatform(selectedPlatform);

                if (selectedPlatform !== "instagram") {
                  setThumbnail(null);
                  setVideo(null);
                  setImages([]);
                }

                clearError("platform");
              }}
              disabled={isLoading}
              error={errors.platform}
              required
            />

            <CustomSelectField
                  label="Content type"
                  name="content_type"
                  value={contentType}
                  icon={<FileText size={16} />}
                  options={CONTENT_TYPE_OPTIONS}
                  onChange={(value) => {
                    setContentType(value as SocialCalendarContentType);
                    clearError("content_type");
                  }}
                  disabled={isLoading}
                  error={errors.content_type}
                  required
                />

          </div>
        </FormSection>

        {/* INSTAGRAM MEDIA */}

        {isInstagram && (
          <FormSection
            title="Instagram Media"
            description="Upload the media required for your selected content type."
            icon={<FaInstagram size={16} />}
          >
            <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3 py-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm">
                <FaInstagram size={17} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
                  Instagram content upload
                </p>

                <p className="mt-1 text-[9px] leading-relaxed text-slate-500">
                  Upload the required thumbnail, images or video
                  according to the selected content type.
                </p>
              </div>
            </div>

            <div className="space-y-3">

              {/* THUMBNAIL */}

              {(contentType === "reel" ||
                contentType === "carousel") && (
                <MediaUploadField
                  label="Thumbnail"
                  description="Upload the cover image for your content."
                  accept="image/jpeg,image/png,image/webp"
                  multiple={false}
                  files={thumbnail ? [thumbnail] : []}
                  existingMedia={
                    post?.media?.filter(
                      (item) => item.media_type === "thumbnail"
                    ) || []
                  }
                  error={errors.thumbnail}
                  disabled={isLoading}
                  onChange={(files) => {
  if (!files.length) return;

  openCropModal(files.slice(0, 1), "thumbnail");
}}
                />
              )}

              {/* POST IMAGE */}

              {contentType === "post" && (
                <MediaUploadField
                  label="Post Image"
                  description="Upload one image. A thumbnail or image is required."
                  accept="image/jpeg,image/png,image/webp"
                  multiple={false}
                  files={images}
                  existingMedia={
                    post?.media?.filter(
                      (item) => item.media_type === "image"
                    ) || []
                  }
                  error={errors.media || errors.images}
                  disabled={isLoading}
                  onChange={(files) => {
  if (!files.length) return;

  openCropModal(files.slice(0, 1), "images");
}}
                />
              )}

              {/* REEL VIDEO */}

              {contentType === "reel" && (
                <MediaUploadField
                  label="Reel Video"
                  description="Upload the video for your Instagram Reel."
                  accept="video/mp4,video/webm,video/quicktime"
                  multiple={false}
                  files={video ? [video] : []}
                  existingMedia={
                    post?.media?.filter(
                      (item) => item.media_type === "video"
                    ) || []
                  }
                  error={errors.video}
                  disabled={isLoading}
                  onChange={(files) => {
                    setVideo(files[0] || null);
                    clearError("video");
                  }}
                />
              )}

              {/* CAROUSEL / STORY IMAGES */}

              {(contentType === "carousel" ||
                contentType === "story") && (
                <MediaUploadField
                  label="Images"
                  description={
                    contentType === "carousel"
                      ? "Upload at least 2 images for your carousel."
                      : "Upload at least 2 images for your story."
                  }
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  files={images}
                  existingMedia={
                    post?.media?.filter(
                      (item) => item.media_type === "image"
                    ) || []
                  }
                  error={errors.images}
                  disabled={isLoading}
                 onChange={(files) => {
  if (!files.length) return;

  openCropModal(files, "images");
}}
                />
              )}

            </div>

            {errors.media && contentType !== "post" && (
              <p className="text-[10px] font-medium text-red-500">
                {errors.media}
              </p>
            )}

            <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
              <Info
                size={13}
                className="mt-0.5 shrink-0 text-slate-400"
              />

              <p className="text-[9px] leading-relaxed text-slate-500">
                Images: JPG, PNG, WEBP (maximum 10 MB).
                Videos: MP4, WEBM, MOV (maximum 100 MB).
              </p>
            </div>
          </FormSection>
        )}

        {/* NOTE */}

        <FormSection
          title="Post Note"
          description="Add additional instructions or information about this post."
          icon={<FileText size={16} />}
        >
          <div className="min-w-0">

            <div className="mb-1.5 flex items-center justify-between gap-2">
              <FormLabel>Note</FormLabel>

              <span className="text-[9px] font-medium tabular-nums text-slate-400">
                {note.length}/5000
              </span>
            </div>

            <textarea
              id="note"
              name="note"
              rows={4}
              value={note}
              maxLength={5000}
              onChange={(event) => {
                setNote(event.target.value);
                clearError("note");
              }}
              disabled={isLoading}
              placeholder="Add notes about this social media post..."
              className={`min-h-[110px] w-full resize-none rounded-xl border bg-slate-50/50 px-3 py-3 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                errors.note
                  ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                  : "border-slate-200"
              }`}
            />

            {errors.note && (
              <p className="mt-1.5 text-[10px] font-medium text-red-500">
                {errors.note}
              </p>
            )}

          </div>
        </FormSection>

        {/* INFORMATION */}

        <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-3.5 py-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm">
            <Info size={17} />
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-[#2E3192] sm:text-[11px]">
              Social calendar post
            </p>

            <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
              {mode === "edit"
                ? "Update the selected social media post details and save your changes."
                : "Create a social media post for the selected client. New posts are automatically saved as drafts."}
            </p>
          </div>

        </div>

      </div>

      {/* FOOTER */}

      <div className="sticky bottom-0 z-10 mt-5 border-t border-slate-100 bg-white px-0 py-3.5">
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">

          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4144B5] px-5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2
                  size={15}
                  className="animate-spin"
                />
                {mode === "edit" ? "Updating..." : "Saving..."}
              </>
            ) : (
              <>
                <CheckCircle2 size={15} />
                {mode === "edit" ? "Update Post" : "Add Post"}
              </>
            )}
          </button>

        </div>
      </div>

      {/* IMAGE CROP MODAL */}

<SocialCalendarImageCropModal
  isOpen={isCropModalOpen}
  file={pendingCropFile}
  onApply={handleApplyCroppedImage}
  onCancel={handleCancelCrop}
/>

    </form>
  );
}


/* =========================================================
   CUSTOM DROPDOWN
========================================================= */

interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectFieldProps {
  label: string;
  name: string;
  value: string;
  options: CustomSelectOption[];
  icon?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

function CustomSelectField({
  label,
  name,
  value,
  options,
  icon,
  disabled = false,
  required = false,
  error,
  placeholder = "Select option",
  onChange,
}: CustomSelectFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(
    (option) => option.value === value
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div className="min-w-0">
      <FormLabel required={required}>
        {label}
      </FormLabel>

      <div ref={dropdownRef} className="relative mt-1.5">
        <button
          type="button"
          id={name}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((previous) => !previous)}
          className={`group flex h-11 w-full items-center gap-2.5 rounded-xl border bg-slate-50/50 px-3 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? "border-red-300"
              : isOpen
                ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                : "border-slate-200"
          }`}
        >
          {icon && (
            <span className="shrink-0 text-slate-400 transition-colors group-hover:text-[#2E3192]">
              {icon}
            </span>
          )}

          <span
            className={`min-w-0 flex-1 truncate text-[11px] font-medium ${
              selectedOption ? "text-slate-700" : "text-slate-400"
            }`}
          >
            {selectedOption?.label || placeholder}
          </span>

          <ChevronDown
            size={15}
            className={`shrink-0 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div className="absolute left-0 right-0 top-[calc(100%+7px)] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_35px_rgba(15,23,42,0.14)]">
            <div
              role="listbox"
              aria-label={label}
              className="max-h-52 space-y-1 overflow-y-auto"
            >
              {options.map((option) => {
                const isSelected = value === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[11px] transition-all duration-150 ${
                      isSelected
                        ? "bg-indigo-50 font-semibold text-[#2E3192]"
                        : "font-medium text-slate-600 hover:bg-slate-50 hover:text-[#2E3192]"
                    }`}
                  >
                    <span>{option.label}</span>

                    {isSelected && (
                      <Check
                        size={14}
                        className="shrink-0 text-[#2E3192]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-[9px] font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

/* =========================================================
   CUSTOM DATE PICKER
========================================================= */

interface CustomDatePickerFieldProps {
  label: string;
  name: string;
  value: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onChange: (value: string) => void;
}

function CustomDatePickerField({
  label,
  name,
  value,
  disabled = false,
  required = false,
  error,
  onChange,
}: CustomDatePickerFieldProps) {
const parseDate = (dateString: string | Date | null | undefined) => {
  if (!dateString) return new Date();

  // Already a Date object
  if (dateString instanceof Date) {
    return Number.isNaN(dateString.getTime())
      ? new Date()
      : new Date(
          dateString.getFullYear(),
          dateString.getMonth(),
          dateString.getDate()
        );
  }

  // Convert other supported values to string
  const normalizedDate = String(dateString).slice(0, 10);

  const [year, month, day] = normalizedDate
    .split("-")
    .map(Number);

  if (!year || !month || !day) {
    return new Date();
  }

  const parsedDate = new Date(year, month - 1, day);

  return Number.isNaN(parsedDate.getTime())
    ? new Date()
    : parsedDate;
};

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const selectedDate = value ? parseDate(value) : new Date();

    return new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    );
  });

  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  const selectedDate = value ? parseDate(value) : null;

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;

  const gridStart = new Date(year, month, 1 - startOffset);

  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    return new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index
    );
  });

  const today = formatDate(new Date());

  const changeMonth = (amount: number) => {
    setVisibleMonth(
      new Date(year, month + amount, 1)
    );
  };

  const selectDate = (date: Date) => {
    onChange(formatDate(date));
    setIsOpen(false);
  };

  const displayDate = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select post date";

  return (
    <div className="min-w-0">
      <FormLabel required={required}>
        {label}
      </FormLabel>

      <div ref={calendarRef} className="relative mt-1.5">
        <button
          type="button"
          id={name}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => {
            if (!isOpen) {
              const selected = value ? parseDate(value) : new Date();

              setVisibleMonth(
                new Date(
                  selected.getFullYear(),
                  selected.getMonth(),
                  1
                )
              );
            }

            setIsOpen((previous) => !previous);
          }}
          className={`group flex h-11 w-full items-center gap-2.5 rounded-xl border bg-slate-50/50 px-3 text-left outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? "border-red-300"
              : isOpen
                ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                : "border-slate-200"
          }`}
        >
          <CalendarDays
            size={16}
            className="shrink-0 text-slate-400 transition-colors group-hover:text-[#2E3192]"
          />

          <span
            className={`min-w-0 flex-1 truncate text-[11px] font-medium ${
              selectedDate ? "text-slate-700" : "text-slate-400"
            }`}
          >
            {displayDate}
          </span>

          <ChevronDown
            size={15}
            className={`shrink-0 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            role="dialog"
            aria-label="Choose post date"
            className="absolute left-0 top-[calc(100%+7px)] z-[60] w-full min-w-[280px] max-w-[340px] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[0_15px_40px_rgba(15,23,42,0.16)] sm:p-4"
          >
            {/* CALENDAR HEADER */}

            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                  Select date
                </p>

                <p className="mt-1 text-sm font-bold text-slate-800">
                  {visibleMonth.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => changeMonth(-1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronLeft size={15} />
                </button>

                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => changeMonth(1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            {/* WEEK DAYS */}

            <div className="mb-2 grid grid-cols-7">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                (day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-[9px] font-semibold text-slate-400"
                  >
                    {day}
                  </div>
                )
              )}
            </div>

            {/* CALENDAR DAYS */}

            <div className="grid grid-cols-7 gap-y-1">
              {calendarDays.map((date) => {
                const dateString = formatDate(date);
                const isCurrentMonth = date.getMonth() === month;
                const isSelected = value === dateString;
                const isToday = today === dateString;

                return (
                  <button
                    key={dateString}
                    type="button"
                    onClick={() => selectDate(date)}
                    className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-medium transition-all duration-150 ${
                      isSelected
                        ? "bg-[#2E3192] font-bold text-white shadow-md shadow-indigo-200"
                        : isToday
                          ? "border border-indigo-200 bg-indigo-50 font-bold text-[#2E3192]"
                          : isCurrentMonth
                            ? "text-slate-600 hover:bg-indigo-50 hover:text-[#2E3192]"
                            : "text-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>

            {/* FOOTER */}

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  selectDate(new Date());
                  setVisibleMonth(
                    new Date(
                      new Date().getFullYear(),
                      new Date().getMonth(),
                      1
                    )
                  );
                }}
                className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-[#2E3192] transition hover:bg-indigo-50"
              >
                Today
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 transition hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-[9px] font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}


/* =========================================================
   FORM SECTION
========================================================= */

function FormSection({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">

      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-[11px] font-bold text-slate-800 sm:text-xs">
            {title}
          </h3>

          <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400 sm:text-[10px]">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-4">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  type?: string;
  icon?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onChange: (
    event: ChangeEvent<HTMLInputElement>
  ) => void;
}

function FormField({
  label,
  name,
  value,
  placeholder,
  type = "text",
  icon,
  disabled = false,
  required = false,
  error,
  onChange,
}: FormFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel required={required}>
        {label}
      </FormLabel>

      <div className="group relative mt-1.5">

        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 z-[1] flex -translate-y-1/2 items-center justify-center text-slate-400 transition-colors duration-200 group-focus-within:text-[#2E3192]">
            {icon}
          </div>
        )}

        <input
          id={name}
          type={type}
          name={name}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          onChange={onChange}
          className={`h-11 w-full min-w-0 rounded-xl border bg-slate-50/50 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            icon ? "pl-10 pr-3" : "px-3"
          } ${
            error ? "border-red-300 focus:border-red-500 focus:ring-red-100" : "border-slate-200"
          }`}
        />

      </div>

      {error && (
        <p className="mt-1.5 text-[9px] font-medium text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}

/* =========================================================
   SELECT FIELD
========================================================= */

interface SelectFieldProps {
  label: string;
  name: string;
  value: string;
  icon?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  children: ReactNode;
  onChange: (
    event: ChangeEvent<HTMLSelectElement>
  ) => void;
}

function SelectField({
  label,
  name,
  value,
  icon,
  disabled = false,
  required = false,
  error,
  children,
  onChange,
}: SelectFieldProps) {
  return (
    <div className="min-w-0">

      <FormLabel required={required}>
        {label}
      </FormLabel>

      <div className="group relative mt-1.5">

        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 z-[1] flex -translate-y-1/2 items-center justify-center text-slate-400 transition-colors duration-200 group-focus-within:text-[#2E3192]">
            {icon}
          </div>
        )}

        <select
          id={name}
          name={name}
          value={value}
          disabled={disabled}
          onChange={onChange}
          className={`h-11 w-full min-w-0 appearance-none rounded-xl border bg-slate-50/50 pr-9 text-[11px] font-medium text-slate-700 outline-none transition-all duration-200 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
            icon ? "pl-10" : "pl-3"
          } ${
            error ? "border-red-300 focus:border-red-500 focus:ring-red-100" : "border-slate-200"
          }`}
        >
          {children}
        </select>

        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>

      </div>

      {error && (
        <p className="mt-1.5 text-[9px] font-medium text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}

/* =========================================================
   FORM LABEL
========================================================= */

function FormLabel({
  children,
  required = false,
}: {
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-[10px] font-semibold text-slate-600 sm:text-[11px]">
      {children}

      {required && (
        <span className="ml-0.5 text-red-500">*</span>
      )}
    </label>
  );
}

/* =========================================================
   MEDIA UPLOAD FIELD
========================================================= */

interface MediaUploadFieldProps {
  label: string;
  description?: string;
  accept: string;
  multiple?: boolean;
  files: File[];
  existingMedia: NonNullable<SocialCalendarPost["media"]>;
  error?: string;
  disabled?: boolean;
  onChange: (files: File[]) => void;
}

function MediaUploadField({
  label,
  description,
  accept,
  multiple = false,
  files,
  existingMedia,
  error,
  disabled = false,
  onChange,
}: MediaUploadFieldProps) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-3.5">

      <div className="mb-2.5">
        <p className="text-[10px] font-semibold text-slate-700">
          {label}
        </p>

        {description && (
          <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400">
            {description}
          </p>
        )}
      </div>

      <label
        className={`group flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-3 py-4 text-center transition-all duration-200 ${
          error
            ? "border-red-300 bg-red-50/60"
            : "border-indigo-200 bg-indigo-50/30 hover:border-[#2E3192] hover:bg-indigo-50/70"
        } ${
          disabled
            ? "cursor-not-allowed opacity-50"
            : ""
        }`}
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm transition-transform duration-200 group-hover:scale-105">
          <Upload size={17} />
        </div>

        <span className="mt-2 text-[10px] font-semibold text-slate-700">
          Click to upload {multiple ? "files" : "file"}
        </span>

        <span className="mt-1 text-[9px] text-slate-400">
          {multiple
            ? "You can select multiple files"
            : "Select one file"}
        </span>

        <input
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="hidden"
          onChange={(event) => {
            const selectedFiles = Array.from(
              event.target.files || []
            );

            onChange(selectedFiles);

            // Allows selecting the same file again.
            event.target.value = "";
          }}
        />
      </label>

      {error && (
        <p className="mt-1.5 text-[9px] font-medium text-red-500">
          {error}
        </p>
      )}

      {/* SELECTED FILES */}

      {files.length > 0 && (
        <div className="mt-3 space-y-2">

          <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
            Selected files
          </p>

          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  {file.type.startsWith("video/") ? (
                    <Video size={15} />
                  ) : (
                    <ImageIcon size={15} />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[9px] font-semibold text-slate-700">
                    {file.name}
                  </p>

                  <p className="mt-0.5 text-[8px] text-slate-400">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>

              </div>

              <button
                type="button"
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                onClick={() => {
                  onChange(
                    files.filter(
                      (_, fileIndex) => fileIndex !== index
                    )
                  );
                }}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-100 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={14} />
              </button>

            </div>
          ))}

        </div>
      )}

      {/* EXISTING UPLOADED MEDIA */}

      {existingMedia.length > 0 && (
        <div className="mt-3 border-t border-slate-100 pt-3">

          <p className="mb-2 text-[8px] font-semibold uppercase tracking-wider text-slate-400">
            Previously uploaded
          </p>

          <div className="space-y-2">

            {existingMedia.map((media) => (
              <a
                key={media.id}
                href={media.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-[9px] text-[#2E3192] transition hover:border-indigo-100 hover:bg-indigo-50/60"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                  {media.media_type === "video" ? (
                    <Video size={14} />
                  ) : (
                    <ImageIcon size={14} />
                  )}
                </div>

                <span className="min-w-0 flex-1 truncate font-medium">
                  {media.media_type} — View uploaded media
                </span>

                <CheckCircle2
                  size={14}
                  className="shrink-0 text-emerald-500"
                />
              </a>
            ))}

          </div>

        </div>
      )}

    </div>
  );
}