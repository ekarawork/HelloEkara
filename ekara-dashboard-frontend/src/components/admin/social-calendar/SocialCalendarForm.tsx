
"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useState,
} from "react";

import { Loader2, UploadCloud, X, Image as ImageIcon, Video } from "lucide-react";

import type {
  SocialCalendarPost,
  CreateSocialCalendarPostPayload,
  SocialCalendarContentType,
  SocialCalendarPlatform,
} from "@/src/types/admin/socialCalendar.types";

/* ========================= TYPES ========================= */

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

/* ========================= OPTIONS ========================= */

const PLATFORM_OPTIONS: {
  value: SocialCalendarPlatform;
  label: string;
}[] = [
  {
    value: "instagram",
    label: "Instagram",
  },
  {
    value: "facebook",
    label: "Facebook",
  },
  {
    value: "linkedin",
    label: "LinkedIn",
  },
  {
    value: "youtube",
    label: "YouTube",
  },
];

const CONTENT_TYPE_OPTIONS: {
  value: SocialCalendarContentType;
  label: string;
}[] = [
  {
    value: "post",
    label: "Post",
  },
  {
    value: "reel",
    label: "Reel",
  },
  {
    value: "carousel",
    label: "Carousel",
  },
  {
    value: "story",
    label: "Story",
  },
];

/* ========================= HELPERS ========================= */

const getTodayDate = (): string => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

/* ========================= COMPONENT ========================= */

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
  const [postDate, setPostDate] = 
    useState<string>(getTodayDate());

  const [platform, setPlatform] =
    useState<SocialCalendarPlatform>("instagram");

  const [contentType, setContentType] =
    useState<SocialCalendarContentType>("post");

const [thumbnail, setThumbnail] = useState<File | null>(null);
const [video, setVideo] = useState<File | null>(null);
const [images, setImages] = useState<File[]>([]);

  const [note, setNote] = useState<string>("");

  const [errors, setErrors] =
    useState<Record<string, string>>({});

      const isInstagram = platform === "instagram";
  /* ========================= INITIALIZE FORM ========================= */

  useEffect(() => {
    if (mode === "edit" && post) {
      setClientId(String(post.client_id));

      setPostDate(
        post.post_date?.slice(0, 10) ||
          getTodayDate()
      );

      setPlatform(post.platform);

      setContentType(post.content_type);

      setNote(post.note || "");

      setErrors({});

      return;
    }

    setClientId("");

    setPostDate(
      defaultPostDate || getTodayDate()
    );

    setPlatform("instagram");

    setContentType("post");

    setNote("");
    setThumbnail(null);
    setVideo(null);
    setImages([]);
    setErrors({});
  }, [mode, post, defaultPostDate]);

  /* ========================= VALIDATION ========================= */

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
      newErrors.content_type =
        "Content type is required.";
    }


    // MEDIA VALIDATION
    if (platform === "instagram") {
      const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
      const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

      const validateImageFiles = (files: File[]) => {
        return files.every(
          (file) =>
            ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
            file.size <= MAX_IMAGE_SIZE
        );
      };

      const validateVideoFile = (file: File | null) => {
        if (!file) return true;

        return (
          ["video/mp4", "video/webm", "video/quicktime"].includes(file.type) &&
          file.size <= MAX_VIDEO_SIZE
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

  /* ========================= SUBMIT ========================= */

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

  /* ========================= ERROR CLEAR ========================= */

  const clearError = (fieldName: string) => {
    if (!errors[fieldName]) {
      return;
    }

    setErrors((previous) => ({
      ...previous,
      [fieldName]: "",
    }));
  };

  /* ========================= RENDER ========================= */

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full"
    >
      {/* ========================= FORM CONTENT ========================= */}

      <div className="space-y-3.5">

        {/* ========================= CLIENT + DATE ========================= */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          {/* CLIENT */}

          <SelectField
            label="Client"
            name="client_id"
            value={clientId}
            onChange={(event) => {
              setClientId(event.target.value);
              clearError("client_id");
            }}
            disabled={isLoading}
            error={errors.client_id}
            required
          >
            <option value="">
              Select client
            </option>

            {clients.map((client) => (
              <option
                key={client.id}
                value={client.id}
              >
                {client.name}
              </option>
            ))}
          </SelectField>

          {/* POST DATE */}

          <FormField
            label="Post date"
            name="post_date"
            type="date"
            value={postDate}
            onChange={(event) => {
              setPostDate(event.target.value);
              clearError("post_date");
            }}
            disabled={isLoading}
            error={errors.post_date}
            required
          />

        </div>

        {/* ========================= PLATFORM + CONTENT TYPE ========================= */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          {/* PLATFORM */}

          <SelectField
            label="Platform"
            name="platform"
            value={platform}
            onChange={(event) => {
              const selectedPlatform =
                event.target.value as SocialCalendarPlatform;

              setPlatform(selectedPlatform);

              // Clear media when switching away from Instagram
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
          >
            {PLATFORM_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </SelectField>

          {/* CONTENT TYPE */}

          <SelectField
            label="Content type"
            name="content_type"
            value={contentType}
            onChange={(event) => {
              setContentType(
                event.target.value as SocialCalendarContentType
              );

              clearError("content_type");
            }}
            disabled={isLoading}
            error={errors.content_type}
            required
          >
            {CONTENT_TYPE_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </SelectField>

        </div>
{isInstagram && (
  <>
{/* ========================= MEDIA UPLOAD ========================= */}

<div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">

  <div>
    <p className="text-[10px] font-semibold text-slate-700">
      Upload Media
    </p>

    <p className="mt-1 text-[8px] text-slate-400">
      Select media according to the chosen content type.
    </p>
  </div>

  {/* THUMBNAIL */}

  {(contentType === "reel" || contentType === "carousel") && (
    <MediaUploadField
      label="Thumbnail"
      accept="image/jpeg,image/png,image/webp"
      multiple={false}
      files={thumbnail ? [thumbnail] : []}
      existingMedia={post?.media?.filter(
        (item) => item.media_type === "thumbnail"
      ) || []}
      error={errors.thumbnail}
      disabled={isLoading}
      onChange={(files) => {
        setThumbnail(files[0] || null);
        clearError("thumbnail");
      }}
    />
  )}

  {/* POST IMAGE OR THUMBNAIL */}

  {contentType === "post" && (
    <MediaUploadField
      label="Post Image (Optional if thumbnail is selected)"
      accept="image/jpeg,image/png,image/webp"
      multiple={false}
      files={images}
      existingMedia={post?.media?.filter(
        (item) => item.media_type === "image"
      ) || []}
      error={errors.media || errors.images}
      disabled={isLoading}
      onChange={(files) => {
        setImages(files.slice(0, 1));
        clearError("media");
        clearError("images");
      }}
    />
  )}

  {/* REEL VIDEO */}

  {contentType === "reel" && (
    <MediaUploadField
      label="Reel Video"
      accept="video/mp4,video/webm,video/quicktime"
      multiple={false}
      files={video ? [video] : []}
      existingMedia={post?.media?.filter(
        (item) => item.media_type === "video"
      ) || []}
      error={errors.video}
      disabled={isLoading}
      onChange={(files) => {
        setVideo(files[0] || null);
        clearError("video");
      }}
    />
  )}

  {/* CAROUSEL / STORY IMAGES */}

  {(contentType === "carousel" || contentType === "story") && (
    <MediaUploadField
      label="Images"
      accept="image/jpeg,image/png,image/webp"
      multiple
      files={images}
      existingMedia={post?.media?.filter(
        (item) => item.media_type === "image"
      ) || []}
      error={errors.images}
      disabled={isLoading}
      onChange={(files) => {
        setImages(files);
        clearError("images");
      }}
    />
  )}

  {errors.media && contentType !== "post" && (
    <p className="text-[9px] text-red-500">
      {errors.media}
    </p>
  )}

  <p className="text-[8px] leading-relaxed text-slate-400">
    Images: JPG, PNG, WEBP (max 10 MB). Videos: MP4, WEBM, MOV (max 100 MB).
  </p>

</div>
  </>
)}
        {/* ========================= NOTE ========================= */}

        <div className="min-w-0">

          <div className="flex items-center justify-between">

            <FormLabel>
              Note
            </FormLabel>

            <span className="text-[8px] text-slate-400">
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
            className={`mt-1.5 min-h-[90px] w-full resize-none rounded-lg border bg-white px-2.5 py-2 text-[10px] text-slate-700 outline-none transition-all placeholder:text-slate-400 ${
              errors.note
                ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                : "border-slate-200 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
          />

          {errors.note && (
            <p className="mt-1 text-[9px] text-red-500">
              {errors.note}
            </p>
          )}

        </div>

        {/* ========================= INFO ========================= */}

        <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">

          <p className="text-[9px] font-medium text-slate-500">
            Social calendar post
          </p>

          <p className="mt-1 text-[8px] leading-relaxed text-slate-400">
            {mode === "edit"
              ? "Update the selected social media post details and save the changes."
              : "Create a social media post for the selected client. New posts are automatically saved as drafts."}
          </p>

        </div>

      </div>

      {/* ========================= FOOTER ========================= */}

      <div className="sticky bottom-0 mt-3.5 border-t border-slate-100 bg-white px-0 py-3">

        <div className="flex items-center justify-end gap-2">

          {/* CANCEL */}

          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          {/* SUBMIT */}

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#2E3192] px-3.5 text-[10px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#27297f] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading && (
              <Loader2
                size={13}
                strokeWidth={2}
                className="animate-spin"
              />
            )}

            {isLoading
              ? mode === "edit"
                ? "Updating..."
                : "Saving..."
              : mode === "edit"
                ? "Update Post"
                : "Add Post"}
          </button>

        </div>

      </div>

    </form>
  );
}

/* ========================= FORM FIELD ========================= */

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  type?: string;
  min?: string;
  step?: string;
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
  min,
  step,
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

      <input
        id={name}
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        min={min}
        step={step}
        disabled={disabled}
        onChange={onChange}
        className={`mt-1.5 h-9 w-full rounded-lg border bg-white px-2.5 text-[10px] text-slate-700 outline-none transition-all placeholder:text-slate-400 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
            : "border-slate-200 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
        } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
      />

      {error && (
        <p className="mt-1 text-[9px] text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}

/* ========================= SELECT FIELD ========================= */

interface SelectFieldProps {
  label: string;
  name: string;
  value: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  onChange: (
    event: ChangeEvent<HTMLSelectElement>
  ) => void;
}

function SelectField({
  label,
  name,
  value,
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

      <select
        id={name}
        name={name}
        value={value}
        disabled={disabled}
        onChange={onChange}
        className={`mt-1.5 h-9 w-full rounded-lg border bg-white px-2.5 text-[10px] text-slate-700 outline-none transition-all ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
            : "border-slate-200 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
        } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
      >
        {children}
      </select>

      {error && (
        <p className="mt-1 text-[9px] text-red-500">
          {error}
        </p>
      )}

    </div>
  );
}

/* ========================= FORM LABEL ========================= */

function FormLabel({
  children,
  required = false,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-[9px] font-medium text-slate-500">

      {children}

      {required && (
        <span className="ml-0.5 text-red-500">
          *
        </span>
      )}

    </label>
  );
}


/* ========================= MEDIA UPLOAD FIELD ========================= */

interface MediaUploadFieldProps {
  label: string;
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
  accept,
  multiple = false,
  files,
  existingMedia,
  error,
  disabled = false,
  onChange,
}: MediaUploadFieldProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">

      <label className="block text-[9px] font-semibold text-slate-600">
        {label}
      </label>

      <label
        className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-3 py-5 transition ${
          error
            ? "border-red-300 bg-red-50"
            : "border-slate-300 bg-slate-50 hover:border-[#2E3192] hover:bg-indigo-50/40"
        } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
      >
        <UploadCloud
          size={19}
          className="text-[#2E3192]"
        />

        <span className="mt-1.5 text-[9px] font-medium text-slate-600">
          Click to upload {multiple ? "files" : "file"}
        </span>

        <span className="mt-1 text-[8px] text-slate-400">
          {multiple ? "You can select multiple files" : "Select one file"}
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
        <p className="mt-1.5 text-[9px] text-red-500">
          {error}
        </p>
      )}

      {/* SELECTED FILES */}

      {files.length > 0 && (
        <div className="mt-2 space-y-1.5">

          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-2 rounded-md bg-indigo-50 px-2.5 py-2"
            >
              <div className="flex min-w-0 items-center gap-2">

                {file.type.startsWith("video/") ? (
                  <Video
                    size={14}
                    className="shrink-0 text-indigo-600"
                  />
                ) : (
                  <ImageIcon
                    size={14}
                    className="shrink-0 text-indigo-600"
                  />
                )}

                <div className="min-w-0">
                  <p className="truncate text-[9px] font-medium text-slate-700">
                    {file.name}
                  </p>

                  <p className="text-[8px] text-slate-400">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>

              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  onChange(
                    files.filter((_, fileIndex) => fileIndex !== index)
                  );
                }}
                className="shrink-0 rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
              >
                <X size={13} />
              </button>

            </div>
          ))}

        </div>
      )}

      {/* EXISTING UPLOADED MEDIA */}

      {existingMedia.length > 0 && (
        <div className="mt-3 border-t border-slate-100 pt-2">

          <p className="mb-2 text-[8px] font-semibold uppercase tracking-wide text-slate-400">
            Previously uploaded
          </p>

          <div className="space-y-1.5">

            {existingMedia.map((media) => (
              <a
                key={media.id}
                href={media.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-md bg-slate-50 px-2.5 py-2 text-[9px] text-indigo-600 hover:bg-indigo-50"
              >
                {media.media_type === "video" ? (
                  <Video size={13} />
                ) : (
                  <ImageIcon size={13} />
                )}

                <span className="truncate">
                  {media.media_type} — View uploaded media
                </span>
              </a>
            ))}

          </div>

        </div>
      )}

    </div>
  );
}