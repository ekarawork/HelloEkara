// "use client";

// import {
//   ChangeEvent,
//   KeyboardEvent,
//   useRef,
//   useState,
// } from "react";
// import {
//   Paperclip,
//   Send,
//   Smile,
//   X,
// } from "lucide-react";
// import { toast } from "sonner";

// /* ========================= Constants ========================= */

// const MAX_MESSAGE_LENGTH = 10000;
// const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;

// const ACCEPTED_FILE_TYPES = [
//   // Images
//   "image/jpeg",
//   "image/jpg",
//   "image/png",
//   "image/webp",

//   // PDF
//   "application/pdf",

//   // Word
//   "application/msword",
//   "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

//   // Excel
//   "application/vnd.ms-excel",
//   "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

//   // Text
//   "text/plain",

//   // Videos
//   "video/mp4",
//   "video/webm",
//   "video/quicktime",
// ].join(",");

// /* ========================= Props ========================= */

// export interface EmployeeTaskComposerProps {
//   onSendMessage?: (
//     message: string,
//     file?: File | null
//   ) => void | Promise<void>;

//   onAttachmentClick?: () => void;

//   onEmojiClick?: () => void;

//   disabled?: boolean;

//   placeholder?: string;

//   isSending?: boolean;

//   isUploading?: boolean;
// }

// /* ========================= Component ========================= */

// export default function EmployeeTaskComposer({
//   onSendMessage,
//   onAttachmentClick,
//   onEmojiClick,
//   disabled = false,
//   placeholder = "Write a message...",
//   isSending = false,
//   isUploading = false,
// }: EmployeeTaskComposerProps) {
//   const [message, setMessage] = useState("");
//   const [selectedFile, setSelectedFile] =
//     useState<File | null>(null);

//   const fileInputRef =
//     useRef<HTMLInputElement>(null);

//   const isDisabled =
//     disabled ||
//     isSending ||
//     isUploading;

//   const hasMessage = message.trim().length > 0;
//   const hasAttachment = selectedFile !== null;

//   const canSend =
//     (hasMessage || hasAttachment) &&
//     message.trim().length <= MAX_MESSAGE_LENGTH &&
//     !isDisabled;

//   /* ========================= Send Message ========================= */

//   const handleSendMessage = async () => {
//     const trimmedMessage = message.trim();

//     if (
//       (!trimmedMessage && !selectedFile) ||
//       trimmedMessage.length > MAX_MESSAGE_LENGTH ||
//       isDisabled
//     ) {
//       return;
//     }

//     try {
//       await onSendMessage?.(
//         trimmedMessage,
//         selectedFile
//       );

//       setMessage("");
//       setSelectedFile(null);
//     } catch {
//       /*
//        * Parent component or hook handles
//        * API errors and toast notifications.
//        *
//        * Keep current message and attachment
//        * if sending fails.
//        */
//     }
//   };

//   /* ========================= Keyboard ========================= */

//   const handleKeyDown = (
//     event: KeyboardEvent<HTMLTextAreaElement>
//   ) => {
//     if (
//       event.key === "Enter" &&
//       !event.shiftKey
//     ) {
//       event.preventDefault();

//       void handleSendMessage();
//     }
//   };

//   /* ========================= Attachment Click ========================= */

//   const handleAttachmentClick = () => {
//     if (isDisabled) {
//       return;
//     }

//     if (onAttachmentClick) {
//       onAttachmentClick();
//       return;
//     }

//     fileInputRef.current?.click();
//   };

//   /* ========================= File Select ========================= */

//   const handleFileChange = (
//     event: ChangeEvent<HTMLInputElement>
//   ) => {
//     const file = event.target.files?.[0];

//     /*
//      * Reset input so the same file can be
//      * selected again after removing it.
//      */

//     event.target.value = "";

//     if (!file || isDisabled) {
//       return;
//     }

//     /* ========================= File Size ========================= */

//     if (file.size > MAX_ATTACHMENT_SIZE) {
//       toast.error("File is too large", {
//         description:
//           "Maximum file size allowed is 10 MB.",
//       });

//       return;
//     }

//     /* ========================= File Type ========================= */

//     const acceptedTypes =
//       ACCEPTED_FILE_TYPES.split(",");

//     if (!acceptedTypes.includes(file.type)) {
//       toast.error("Invalid file type", {
//         description:
//           "This file type is not supported.",
//       });

//       return;
//     }

//     setSelectedFile(file);
//   };

//   /* ========================= Remove Attachment ========================= */

//   const handleRemoveAttachment = () => {
//     if (isDisabled) {
//       return;
//     }

//     setSelectedFile(null);
//   };

//   /* ========================= Emoji ========================= */

//   const handleEmojiClick = () => {
//     if (isDisabled) {
//       return;
//     }

//     onEmojiClick?.();
//   };

//   /* ========================= Render ========================= */

//   return (
//     <div className="shrink-0 border-t border-slate-200 bg-white p-4">
//       <div className="mx-auto max-w-4xl">
//         {/* ========================= Composer Box ========================= */}

//         <div
//           className={`rounded-xl border bg-slate-50 transition ${
//             isDisabled
//               ? "border-slate-200 opacity-70"
//               : "border-slate-200 focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100"
//           }`}
//         >
//           {/* ========================= Hidden File Input ========================= */}

//           <input
//             ref={fileInputRef}
//             type="file"
//             accept={ACCEPTED_FILE_TYPES}
//             onChange={handleFileChange}
//             className="hidden"
//             disabled={isDisabled}
//           />

//           {/* ========================= Selected Attachment ========================= */}

//           {selectedFile && (
//             <div className="flex items-center gap-2 px-4 pt-3">
//               <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
//                 <Paperclip className="h-3.5 w-3.5 shrink-0 text-blue-500" />

//                 <div className="min-w-0 flex-1">
//                   <p className="truncate text-xs font-medium text-slate-700">
//                     {selectedFile.name}
//                   </p>

//                   <p className="text-[9px] text-slate-400">
//                     {formatFileSize(selectedFile.size)}
//                   </p>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handleRemoveAttachment}
//                   disabled={isDisabled}
//                   className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed"
//                   aria-label="Remove attachment"
//                   title="Remove attachment"
//                 >
//                   <X className="h-3.5 w-3.5" />
//                 </button>
//               </div>
//             </div>
//           )}

//           {/* ========================= Textarea ========================= */}

//           <textarea
//             value={message}
//             onChange={(event) => {
//               setMessage(
//                 event.target.value.slice(
//                   0,
//                   MAX_MESSAGE_LENGTH
//                 )
//               );
//             }}
//             onKeyDown={handleKeyDown}
//             placeholder={
//               isSending
//                 ? "Sending message..."
//                 : isUploading
//                   ? "Uploading file..."
//                   : placeholder
//             }
//             rows={2}
//             maxLength={MAX_MESSAGE_LENGTH}
//             disabled={isDisabled}
//             className="w-full resize-none bg-transparent px-4 pt-3 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
//           />

//           {/* ========================= Bottom Actions ========================= */}

//           <div className="flex items-center justify-between px-3 pb-3">
//             {/* ========================= Left Actions ========================= */}

//             <div className="flex items-center gap-1">
//               {/* Attachment */}

//               <button
//                 type="button"
//                 onClick={handleAttachmentClick}
//                 disabled={isDisabled}
//                 className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
//                 title="Attach file"
//                 aria-label="Attach file"
//               >
//                 <Paperclip className="h-4 w-4" />
//               </button>

//               {/* Emoji */}

//               <button
//                 type="button"
//                 onClick={handleEmojiClick}
//                 disabled={isDisabled}
//                 className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
//                 title="Add emoji"
//                 aria-label="Add emoji"
//               >
//                 <Smile className="h-4 w-4" />
//               </button>
//             </div>

//             {/* ========================= Send Button ========================= */}

//             <button
//               type="button"
//               onClick={() => {
//                 void handleSendMessage();
//               }}
//               disabled={!canSend}
//               className="flex h-8 items-center gap-2 rounded-lg bg-[#2E3192] px-3 text-xs font-medium text-white transition-all duration-200 hover:bg-[#27297f] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
//             >
//               <span>
//                 {isSending ? "Sending..." : "Send"}
//               </span>

//               <Send className="h-3.5 w-3.5" />
//             </button>
//           </div>
//         </div>

//         {/* ========================= Helper Text ========================= */}

//         <div className="mt-2 flex items-center justify-between gap-3">
//           <p className="text-[10px] text-slate-400">
//             Press Enter to send · Shift + Enter for a
//             new line
//           </p>

//           <p className="shrink-0 text-[10px] text-slate-400">
//             {message.length}/{MAX_MESSAGE_LENGTH}
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ========================= Helpers ========================= */

// function formatFileSize(bytes: number): string {
//   if (bytes < 1024) {
//     return `${bytes} B`;
//   }

//   if (bytes < 1024 * 1024) {
//     return `${(bytes / 1024).toFixed(1)} KB`;
//   }

//   if (bytes < 1024 * 1024 * 1024) {
//     return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
//   }

//   return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
// }

"use client";

import {
  ChangeEvent,
  KeyboardEvent,
  useRef,
  useState,
} from "react";

import { Poppins } from "next/font/google";

import {
  Paperclip,
  Send,
  Smile,
  X,
  FileText,
} from "lucide-react";

import { toast } from "sonner";

/* ========================= Font ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* ========================= Constants ========================= */

const MAX_MESSAGE_LENGTH = 10000;
const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;

const ACCEPTED_FILE_TYPES = [
  // Images
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",

  // PDF
  "application/pdf",

  // Word
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

  // Excel
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

  // Text
  "text/plain",

  // Videos
  "video/mp4",
  "video/webm",
  "video/quicktime",
].join(",");

/* ========================= Props ========================= */

export interface EmployeeTaskComposerProps {
  onSendMessage?: (
    message: string,
    file?: File | null
  ) => void | Promise<void>;

  onAttachmentClick?: () => void;

  onEmojiClick?: () => void;

  disabled?: boolean;

  placeholder?: string;

  isSending?: boolean;

  isUploading?: boolean;
}

/* ========================= Component ========================= */

export default function EmployeeTaskComposer({
  onSendMessage,
  onAttachmentClick,
  onEmojiClick,
  disabled = false,
  placeholder = "Write a message...",
  isSending = false,
  isUploading = false,
}: EmployeeTaskComposerProps) {
  const [message, setMessage] = useState("");

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const isDisabled =
    disabled ||
    isSending ||
    isUploading;

  const hasMessage = message.trim().length > 0;
  const hasAttachment = selectedFile !== null;

  const canSend =
    (hasMessage || hasAttachment) &&
    message.trim().length <= MAX_MESSAGE_LENGTH &&
    !isDisabled;

  /* ========================= Send Message ========================= */

  const handleSendMessage = async () => {
    const trimmedMessage = message.trim();

    if (
      (!trimmedMessage && !selectedFile) ||
      trimmedMessage.length > MAX_MESSAGE_LENGTH ||
      isDisabled
    ) {
      return;
    }

    try {
      await onSendMessage?.(
        trimmedMessage,
        selectedFile
      );

      setMessage("");
      setSelectedFile(null);
    } catch {
      /*
       * Parent component or hook handles
       * API errors and toast notifications.
       *
       * Keep current message and attachment
       * if sending fails.
       */
    }
  };

  /* ========================= Keyboard ========================= */

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      void handleSendMessage();
    }
  };

  /* ========================= Attachment Click ========================= */

  const handleAttachmentClick = () => {
    if (isDisabled) {
      return;
    }

    if (onAttachmentClick) {
      onAttachmentClick();
      return;
    }

    fileInputRef.current?.click();
  };

  /* ========================= File Select ========================= */

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    /*
     * Reset input so the same file can be
     * selected again after removing it.
     */

    event.target.value = "";

    if (!file || isDisabled) {
      return;
    }

    /* ========================= File Size ========================= */

    if (file.size > MAX_ATTACHMENT_SIZE) {
      toast.error("File is too large", {
        description:
          "Maximum file size allowed is 10 MB.",
      });

      return;
    }

    /* ========================= File Type ========================= */

    const acceptedTypes =
      ACCEPTED_FILE_TYPES.split(",");

    if (!acceptedTypes.includes(file.type)) {
      toast.error("Invalid file type", {
        description:
          "This file type is not supported.",
      });

      return;
    }

    setSelectedFile(file);
  };

  /* ========================= Remove Attachment ========================= */

  const handleRemoveAttachment = () => {
    if (isDisabled) {
      return;
    }

    setSelectedFile(null);
  };

  /* ========================= Emoji ========================= */

  const handleEmojiClick = () => {
    if (isDisabled) {
      return;
    }

    onEmojiClick?.();
  };

  /* ========================= Render ========================= */

  return (
    <div
      className={`${poppins.className} w-full min-w-0 shrink-0 border-t border-slate-200/70 bg-white px-2.5 py-2.5 sm:px-4 sm:py-3 lg:px-5 lg:py-4`}
    >
      <div className="mx-auto w-full min-w-0 max-w-5xl">

        {/* ========================= Composer Box ========================= */}

        <div
          className={`
            w-full min-w-0 overflow-hidden rounded-xl border bg-white sm:rounded-2xl
            transition-all duration-200
            ${
              isDisabled
                ? "border-slate-200 opacity-70"
                : "border-slate-200/90 shadow-[0_3px_14px_rgba(15,23,42,0.04)] hover:border-indigo-200 focus-within:border-[#2E3192]/40 focus-within:ring-4 focus-within:ring-[#2E3192]/[0.06] focus-within:shadow-[0_5px_20px_rgba(46,49,146,0.08)]"
            }
          `}
        >

          {/* ========================= Hidden File Input ========================= */}

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_FILE_TYPES}
            onChange={handleFileChange}
            className="hidden"
            disabled={isDisabled}
          />

          {/* ========================= Selected Attachment ========================= */}

          {selectedFile && (
            <div className="min-w-0 px-2.5 pt-2.5 sm:px-4 sm:pt-3.5">

<div className="flex min-w-0 items-center gap-2 rounded-xl border border-indigo-100/90 bg-gradient-to-r from-indigo-50/80 to-blue-50/50 px-2.5 py-2 sm:gap-3 sm:px-3 sm:py-2.5">

<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-white text-[#2E3192] shadow-sm sm:h-10 sm:w-10 sm:rounded-xl">
                    <FileText className="h-[17px] w-[17px]" />
                </div>

                <div className="min-w-0 flex-1">

                  <p className="break-all text-[10px] font-semibold text-slate-700 sm:truncate sm:text-[11px]">
                    {selectedFile.name}
                  </p>

                  <p className="mt-1 text-[9px] font-medium text-slate-400">
                    Attachment · {formatFileSize(selectedFile.size)}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={handleRemoveAttachment}
                  disabled={isDisabled}
                  className="
                    flex h-8 w-8 shrink-0 items-center justify-center
                    rounded-lg text-slate-400
                    transition-all duration-200
                    hover:bg-white hover:text-red-500
                    hover:shadow-sm
                    active:scale-95
                    disabled:cursor-not-allowed
                  "
                  aria-label="Remove attachment"
                  title="Remove attachment"
                >
                  <X className="h-4 w-4" />
                </button>

              </div>

            </div>
          )}

          {/* ========================= Textarea ========================= */}

          <textarea
            value={message}
            onChange={(event) => {
              setMessage(
                event.target.value.slice(
                  0,
                  MAX_MESSAGE_LENGTH
                )
              );
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isSending
                ? "Sending message..."
                : isUploading
                  ? "Uploading file..."
                  : placeholder
            }
            rows={2}
            maxLength={MAX_MESSAGE_LENGTH}
            disabled={isDisabled}
            className="
  max-h-40 min-h-[64px] w-full min-w-0 resize-y
  bg-transparent
  px-3.5 pt-3
  text-[11px] leading-5 tracking-[0.01em]
  text-slate-700
  outline-none
  placeholder:text-slate-400
  disabled:cursor-not-allowed
  sm:min-h-[76px] sm:px-5 sm:pt-4
  sm:text-[12px] sm:leading-6
"
          />

          {/* ========================= Bottom Actions ========================= */}

<div className="flex min-w-0 items-center justify-between gap-2 border-t border-slate-100/90 bg-slate-50/30 px-2 py-2 sm:gap-3 sm:px-4 sm:py-2.5">

            {/* ========================= Left Actions ========================= */}

            <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">

              {/* Attachment */}

              <button
                type="button"
                onClick={handleAttachmentClick}
                disabled={isDisabled}
               className="
  flex h-8 w-8 shrink-0 items-center justify-center
  rounded-lg border border-transparent
  text-slate-500
  transition-all duration-200
  hover:border-indigo-100
  hover:bg-indigo-50
  hover:text-[#2E3192]
  active:scale-95
  disabled:cursor-not-allowed
  disabled:opacity-40
  sm:h-9 sm:w-9 sm:rounded-xl
"
                title="Attach file"
                aria-label="Attach file"
              >
                <Paperclip className="h-4 w-4 sm:h-[17px] sm:w-[17px]" />
              </button>

              {/* Emoji */}

              <button
                type="button"
                onClick={handleEmojiClick}
                disabled={isDisabled}
                className="
  flex h-8 w-8 shrink-0 items-center justify-center
  rounded-lg border border-transparent
  text-slate-500
  transition-all duration-200
  hover:border-indigo-100
  hover:bg-indigo-50
  hover:text-[#2E3192]
  active:scale-95
  disabled:cursor-not-allowed
  disabled:opacity-40
  sm:h-9 sm:w-9 sm:rounded-xl
"
                title="Add emoji"
                aria-label="Add emoji"
              >
                <Smile className="h-4 w-4 sm:h-[17px] sm:w-[17px]" />
              </button>

              <span className="hidden truncate pl-1.5 text-[9px] font-medium text-slate-400 sm:inline">
                Attach files or add emoji
              </span>

            </div>

            {/* ========================= Send Button ========================= */}

            <button
              type="button"
              onClick={() => {
                void handleSendMessage();
              }}
              disabled={!canSend}
              className="
  group flex h-8 shrink-0 items-center gap-1.5
  rounded-lg
  bg-gradient-to-r from-[#373AA0] to-[#2E3192]
  px-3
  text-[10px] font-semibold text-white
  shadow-[0_3px_10px_rgba(46,49,146,0.18)]
  transition-all duration-200
  hover:-translate-y-0.5
  hover:shadow-[0_5px_14px_rgba(46,49,146,0.25)]
  active:translate-y-0
  active:scale-[0.98]
  disabled:cursor-not-allowed
  disabled:opacity-40
  disabled:shadow-none
  sm:h-9 sm:gap-2 sm:rounded-xl sm:px-4 sm:text-[11px]
"
            >
              <span>
                {isSending
                  ? "Sending..."
                  : isUploading
                    ? "Uploading..."
                    : "Send"}
              </span>

              <Send className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-3.5 sm:w-3.5" />
            </button>

          </div>

        </div>

        {/* ========================= Helper Text ========================= */}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-1 sm:mt-2.5">

          <p className="min-w-0 text-[8px] font-medium text-slate-400 sm:text-[9px]">
            Press Enter to send · Shift + Enter for a new line
          </p>

          <p className="shrink-0 text-[8px] font-medium tabular-nums text-slate-400 sm:text-[9px]">
            {message.length}/{MAX_MESSAGE_LENGTH}
          </p>

        </div>

      </div>
    </div>
  );
}

/* ========================= Helpers ========================= */

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}