
"use client";

import {
  FileText,
  FileImage,
  File,
  ExternalLink,
  Paperclip,
  Download,
} from "lucide-react";

import { Poppins } from "next/font/google";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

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
  return ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(
    extension
  );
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
        className={`${poppins.className} flex items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-4 ${className}`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400">
          <Paperclip size={18} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-600">
            No attachment uploaded
          </p>

          <p className="mt-0.5 text-[10px] font-medium text-slate-400">
            No supporting document is available.
          </p>
        </div>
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
    ? "border-purple-100 bg-purple-50 text-purple-600"
    : pdfFile
      ? "border-red-100 bg-red-50 text-red-600"
      : "border-indigo-100 bg-indigo-50 text-[#2E3192]";

  const fileTypeLabel = imageFile
    ? "Image Document"
    : pdfFile
      ? "PDF Document"
      : "File Attachment";

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`${poppins.className} group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:shadow-md ${className}`}
    >
      {/* FILE INFORMATION */}

      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${iconStyles}`}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1">
          <p
            title={fileName}
            className="truncate text-xs font-semibold text-slate-700"
          >
            {fileName}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-medium text-slate-400">
              {fileTypeLabel}
            </span>

            {extension && (
              <>
                <span className="h-1 w-1 rounded-full bg-slate-300" />

                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                  {extension}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* OPEN ATTACHMENT */}

      <a
        href={attachment}
        target="_blank"
        rel="noopener noreferrer"
        title="Open attachment"
        aria-label="Open leave attachment"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192] transition-all duration-200 hover:border-[#2E3192] hover:bg-[#2E3192] hover:text-white"
      >
        <ExternalLink size={16} strokeWidth={2} />
      </a>
    </div>
  );
}
