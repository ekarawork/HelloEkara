
"use client";

import {
  FileText,
  FileImage,
  File,
  ExternalLink,
  Paperclip,
} from "lucide-react";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveAttachmentProps {
  attachment: string | null;
  className?: string;
}

/* =========================================================
   HELPERS
========================================================= */

const getFileName = (attachment: string): string => {
  try {
    const cleanPath = attachment.split("?")[0];
    const fileName = cleanPath.split("/").pop();

    return fileName
      ? decodeURIComponent(fileName)
      : "Leave Attachment";
  } catch {
    return "Leave Attachment";
  }
};

const getFileExtension = (attachment: string): string => {
  const fileName = getFileName(attachment);
  const extension = fileName.split(".").pop();

  return extension?.toLowerCase() || "";
};

const isImageFile = (extension: string): boolean => {
  return [
    "jpg",
    "jpeg",
    "png",
    "gif",
    "webp",
    "svg",
  ].includes(extension);
};

const isPdfFile = (extension: string): boolean => {
  return extension === "pdf";
};

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveAttachment({
  attachment,
  className = "",
}: EmployeeLeaveAttachmentProps) {

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (!attachment) {
    return (
      <div
        className={`flex items-center gap-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-3 ${className}`}
      >
        <Paperclip
          size={15}
          className="text-slate-400"
        />

        <p className="text-xs font-medium text-slate-400">
          No attachment uploaded
        </p>
      </div>
    );
  }

  /* =======================================================
     FILE DETAILS
  ======================================================= */

  const fileName = getFileName(attachment);
  const extension = getFileExtension(attachment);

  const imageFile = isImageFile(extension);
  const pdfFile = isPdfFile(extension);

  const Icon = imageFile
    ? FileImage
    : pdfFile
      ? FileText
      : File;

  const iconStyles = imageFile
    ? "bg-purple-50 text-purple-600"
    : pdfFile
      ? "bg-red-50 text-red-600"
      : "bg-indigo-50 text-indigo-600";

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 transition hover:border-indigo-200 ${className}`}
    >

      {/* FILE INFO */}

      <div className="flex min-w-0 items-center gap-3">

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconStyles}`}
        >
          <Icon size={19} />
        </div>

        <div className="min-w-0">
          <p
            title={fileName}
            className="truncate text-xs font-semibold text-slate-700"
          >
            {fileName}
          </p>

          <p className="mt-0.5 text-[10px] font-medium uppercase text-slate-400">
            {extension || "File"} Attachment
          </p>
        </div>

      </div>

      {/* OPEN FILE */}

      <a
        href={attachment}
        target="_blank"
        rel="noopener noreferrer"
        title="Open attachment"
        aria-label="Open leave attachment"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
      >
        <ExternalLink size={15} />
      </a>

    </div>
  );
}
