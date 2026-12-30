
"use client";

import { Poppins } from "next/font/google";

import {
  UserRound,
  MessageCircle,
} from "lucide-react";

import TaskChatHeader, {
  TaskChatHeaderData,
} from "@/src/components/admin/task/TaskChatHeader";

import TaskMessage, {
  TaskMessageData,
} from "@/src/components/admin/task/TaskMessage";

import TaskMessageGroup from "@/src/components/admin/task/TaskMessageGroup";

import TaskComposer from "@/src/components/admin/task/TaskComposer";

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

export interface TaskChatData
  extends TaskChatHeaderData {
  description?: string | null;
}

/* =========================================================
   PROPS
========================================================= */

interface TaskChatProps {
  task?: TaskChatData | null;

  messages?: TaskMessageData[];

  onSendMessage?: (
    message: string,
    file?: File | null
  ) => void | Promise<void>;

  onAttachmentClick?: () => void;

  onEmojiClick?: () => void;

  onMenuClick?: () => void;

onViewDetailsClick?: () => void;

  disabled?: boolean;

  isSending?: boolean;

  isUploading?: boolean;

  placeholder?: string;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function TaskChat({
  task = null,
  messages = [],
  onSendMessage,
  onAttachmentClick,
  onEmojiClick,
  onMenuClick,
  onViewDetailsClick,
  disabled = false,
  isSending = false,
  isUploading = false,
  placeholder = "Write a message...",
}: TaskChatProps) {

  /* =========================================================
     EMPTY STATE
  ========================================================= */

  if (!task) {
    return (
      <section
        className={`
          ${poppins.className}
          relative
          flex
          h-full
          min-h-0
          flex-1
          items-center
          justify-center
          overflow-hidden
          bg-gradient-to-br
          from-[#F5F7FF]
          via-white
          to-[#EEF2FF]
        `}
      >
        {/* BACKGROUND DECORATION */}

        <div
          className="
            pointer-events-none
            absolute
            -left-24
            -top-24
            h-64
            w-64
            rounded-full
            bg-indigo-100/40
            blur-3xl
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            -bottom-24
            -right-24
            h-64
            w-64
            rounded-full
            bg-blue-100/40
            blur-3xl
          "
        />

        {/* EMPTY CONTENT */}

        <div className="relative mx-auto w-full max-w-sm px-4 text-center sm:px-6">

          <div
            className="
              mx-auto
              mb-4
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-[20px]
              border
              border-indigo-100/80
              bg-white
              shadow-[0_8px_30px_rgba(46,49,146,0.10)]
              sm:mb-6
              sm:h-[76px]
              sm:w-[76px]
              sm:rounded-[24px]
            "
          >
            <div
              className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-indigo-50
                to-blue-50
                text-[#2E3192]
                sm:h-14
                sm:w-14
                sm:rounded-2xl
              "
            >
              <MessageCircle
                size={28}
                strokeWidth={1.8}
              />
            </div>
          </div>

          <h3
            className="
              text-base
              font-semibold
              tracking-tight
              text-slate-800
            "
          >
            Select a task
          </h3>

          <p
            className="
              mx-auto
              mt-2
              max-w-[300px]
              text-xs
              leading-6
              text-slate-500
            "
          >
            Select a task from the sidebar to view messages
            and start a conversation with your team.
          </p>

          <div
            className="
              mx-auto
              mt-6
              h-1
              w-12
              rounded-full
              bg-gradient-to-r
              from-[#2E3192]
              to-indigo-300
            "
          />

        </div>
      </section>
    );
  }

  /* =========================================================
     MAIN CHAT
  ========================================================= */

  return (
    <section
      className={`
        ${poppins.className}
        relative
        flex
        h-full
        min-h-0
        w-full
        min-w-0
        flex-1
        flex-col
        overflow-hidden
        bg-[#F7F8FD]
      `}
    >

      {/* =====================================================
          CHAT HEADER
      ===================================================== */}

      <div
        className="
          relative
          z-10
          w-full
          min-w-0
          shrink-0
          overflow-hidden
          border-b
          border-slate-200/70
          bg-white
          shadow-[0_2px_10px_rgba(15,23,42,0.025)]
        "
      >
        <TaskChatHeader
  task={task}
  onMenuClick={onMenuClick}
  onViewDetailsClick={onViewDetailsClick}
/>
      </div>

      {/* =====================================================
          MESSAGES
      ===================================================== */}

      <div
        className="
          task-scroll
          relative
          min-h-0
          min-w-0
          flex-1
          overflow-x-hidden
          overflow-y-auto
          overscroll-contain
          bg-gradient-to-b
          from-[#F8F9FF]
          via-[#F7F8FD]
          to-[#F5F7FC]
          px-2.5
          py-3
          sm:px-4
          sm:py-5
          lg:px-5
          lg:py-6
        "
      >

        {/* BACKGROUND DECORATION */}

        <div
          className="
            pointer-events-none
            absolute
            right-0
            top-0
            h-72
            w-72
            rounded-full
            bg-indigo-100/20
            blur-3xl
          "
        />

        <div
          className="
            relative
            mx-auto
            flex
            min-h-full
            w-full
            min-w-0
            max-w-5xl
            flex-col
            gap-3
            sm:gap-5
          "
        >

          {/* =================================================
              CONVERSATION DIVIDER
          ================================================= */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-2
              py-1.5
              sm:gap-3
              sm:py-2
            "
          >
            <div
              className="
                h-px
                flex-1
                bg-gradient-to-r
                from-transparent
                via-slate-200
                to-slate-300/70
              "
            />

            <span
              className="
                shrink-0
                rounded-full
                border
                border-slate-200/80
                bg-white/90
                px-3
                py-1
                text-[8px]
                font-semibold
                uppercase
                tracking-[0.12em]
                text-slate-400
                shadow-sm
                shadow-slate-200/40
                sm:px-4
                sm:py-1.5
                sm:text-[9px]
                sm:tracking-[0.16em]
              "
            >
              Conversation
            </span>

            <div
              className="
                h-px
                flex-1
                bg-gradient-to-l
                from-transparent
                via-slate-200
                to-slate-300/70
              "
            />
          </div>

          {/* =================================================
              MESSAGE LIST
          ================================================= */}

          {messages.length > 0 ? (
            <TaskMessageGroup
              messages={messages}
            />
          ) : (

            /* NO MESSAGES STATE */

            <div
              className="
                flex
                flex-1
                flex-col
                items-center
                justify-center
                px-3
                py-10
                text-center
                sm:py-14
              "
            >

              <div
                className="
                  mb-4
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-[18px]
                  border
                  border-indigo-100/80
                  bg-white
                  shadow-[0_6px_24px_rgba(46,49,146,0.07)]
                  sm:mb-5
                  sm:h-[68px]
                  sm:w-[68px]
                  sm:rounded-[22px]
                "
              >
                <div
                  className="
                    flex
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-xl
                    bg-gradient-to-br
                    from-indigo-50
                    to-blue-50
                    text-[#2E3192]
                    sm:h-12
                    sm:w-12
                    sm:rounded-2xl
                  "
                >
                  <UserRound
                    size={23}
                    strokeWidth={1.8}
                  />
                </div>
              </div>

              <h3
                className="
                  text-sm
                  font-semibold
                  tracking-tight
                  text-slate-700
                "
              >
                No messages yet
              </h3>

              <p
                className="
                  mt-2
                  max-w-xs
                  text-[11px]
                  leading-6
                  text-slate-400
                "
              >
                Start the conversation by sending a message
                to the task members.
              </p>

              <span
                className="
                  mt-5
                  rounded-full
                  border
                  border-indigo-100
                  bg-indigo-50/70
                  px-3
                  py-1
                  text-[9px]
                  font-medium
                  text-[#2E3192]
                "
              >
                Start a conversation
              </span>

            </div>
          )}

        </div>
      </div>

      {/* =====================================================
          COMPOSER
      ===================================================== */}

      <div
        className="
          relative
          z-10
          w-full
          min-w-0
          shrink-0
          border-t
          border-slate-200/80
          bg-white
          shadow-[0_-4px_16px_rgba(15,23,42,0.025)]
        "
      >
        <TaskComposer
          onSendMessage={onSendMessage}
          onAttachmentClick={onAttachmentClick}
          onEmojiClick={onEmojiClick}
          disabled={disabled}
          isSending={isSending}
          isUploading={isUploading}
          placeholder={placeholder}
        />
      </div>

    </section>
  );
}
