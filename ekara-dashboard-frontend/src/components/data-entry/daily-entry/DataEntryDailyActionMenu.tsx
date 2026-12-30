"use client";

import {
  Eye,
  Pencil,
  Trash2,
  Lock,
  ChevronRight,
  MoreHorizontal,
} from "lucide-react";

import {
  useLayoutEffect,
  useState,
} from "react";

import { createPortal } from "react-dom";

import {
  ClientPerformance,
} from "@/src/types/admin/clientPerformance.types";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
/* =========================================================
   PROPS
========================================================= */

interface DataEntryDailyActionMenuProps {
  performance: ClientPerformance;
  onView?: (performance: ClientPerformance) => void;
  onEdit?: (performance: ClientPerformance) => void;
  onDelete?: (performance: ClientPerformance) => void;
  onClose: () => void;
  anchorElement?: HTMLButtonElement | null;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DataEntryDailyActionMenu({
  performance,
  onView,
  onEdit,
  onDelete,
  onClose,
  anchorElement,
}: DataEntryDailyActionMenuProps) {
  const [mounted, setMounted] = useState(false);

  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    visible: false,
  });

  /* =======================================================
     EDIT LIMIT
  ======================================================= */

  const isLocked = performance.edit_count >= 2;

  /* =======================================================
     PORTAL MOUNT
  ======================================================= */

  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  /* =======================================================
     MENU POSITION
  ======================================================= */

  useLayoutEffect(() => {
    if (!anchorElement) {
      return;
    }

    const updatePosition = () => {
      const buttonRect =
        anchorElement.getBoundingClientRect();

      /* VIEWPORT CHECK */

      const isOutsideViewport =
        buttonRect.bottom < 0 ||
        buttonRect.top > window.innerHeight ||
        buttonRect.right < 0 ||
        buttonRect.left > window.innerWidth;

      if (isOutsideViewport) {
        setPosition((previous) => ({
          ...previous,
          visible: false,
        }));

        return;
      }

      /* MENU DIMENSIONS */

      const menuWidth = 220;
      const menuHeight = 190;
      const spacing = 10;

      /* DEFAULT: BELOW BUTTON */

      let top = buttonRect.bottom + spacing;

      /* OPEN UPWARD IF REQUIRED */

      if (
        top + menuHeight >
        window.innerHeight - spacing
      ) {
        top =
          buttonRect.top -
          menuHeight -
          spacing;
      }

      /* RIGHT ALIGNMENT */

      let left = buttonRect.right - menuWidth;

      /* LEFT VIEWPORT CHECK */

      if (left < spacing) {
        left = spacing;
      }

      /* RIGHT VIEWPORT CHECK */

      if (
        left + menuWidth >
        window.innerWidth - spacing
      ) {
        left =
          window.innerWidth -
          menuWidth -
          spacing;
      }

      setPosition({
        top,
        left,
        visible: true,
      });
    };

    /* INITIAL POSITION */

    updatePosition();

    /* SCROLL */

    window.addEventListener(
      "scroll",
      updatePosition,
      true
    );

    /* RESIZE */

    window.addEventListener(
      "resize",
      updatePosition
    );

    return () => {
      window.removeEventListener(
        "scroll",
        updatePosition,
        true
      );

      window.removeEventListener(
        "resize",
        updatePosition
      );
    };
  }, [anchorElement]);

  /* =======================================================
     ACTION HANDLER
  ======================================================= */

  const handleClick = (
    callback?: (performance: ClientPerformance) => void
  ) => {
    onClose();
    callback?.(performance);
  };

  /* =======================================================
     RENDER CHECK
  ======================================================= */

  if (
    !mounted ||
    !anchorElement ||
    !position.visible
  ) {
    return null;
  }

  /* =======================================================
     MENU
  ======================================================= */

  const menu = (
    <div
     className={`
        ${poppins.className}
        fixed
        z-[99999]
        w-[220px]
        overflow-hidden
        rounded-2xl
        border
        border-slate-200/90
        bg-white
        p-2
        shadow-[0_18px_45px_rgba(15,23,42,0.15)]
        ring-1
        ring-black/[0.02]
        animate-in
        fade-in
        zoom-in-95
        duration-150
      `}
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
      }}
      onMouseDown={(event) => {
        event.stopPropagation();
      }}
    >
      {/* ========================= HEADER ========================= */}

      <div className="mb-1.5 flex items-center justify-between border-b border-slate-100 px-2 pb-2.5 pt-1">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
            <MoreHorizontal size={17} />
          </div>

          <div>
            <p className="text-[11px] font-bold text-slate-800">
              Performance Actions
            </p>

            <p className="mt-0.5 text-[9px] text-slate-400">
              Manage daily entry
            </p>
          </div>
        </div>
      </div>

      {/* ========================= VIEW ========================= */}

      {onView && (
        <button
          type="button"
          onClick={() => handleClick(onView)}
          className="
            group/item
            flex
            w-full
            items-center
            gap-3
            rounded-xl
            px-2.5
            py-2.5
            text-left
            transition-all
            duration-200
            hover:bg-indigo-50/80
          "
        >
          <span className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-slate-100
            text-slate-600
            transition-all
            duration-200
            group-hover/item:bg-white
            group-hover/item:text-[#2E3192]
            group-hover/item:shadow-sm
          ">
            <Eye
              size={17}
              strokeWidth={1.8}
            />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-slate-700 transition-colors group-hover/item:text-[#2E3192]">
              View performance
            </span>

            <span className="mt-0.5 block text-[10px] text-slate-400">
              See entry details
            </span>
          </span>

          <ChevronRight
            size={15}
            className="shrink-0 text-slate-300 transition-all group-hover/item:translate-x-0.5 group-hover/item:text-[#2E3192]"
          />
        </button>
      )}

      {/* ========================= EDIT / LOCKED ========================= */}

      {isLocked ? (
        <div
          className="
            flex
            w-full
            cursor-not-allowed
            items-center
            gap-3
            rounded-xl
            px-2.5
            py-2.5
            opacity-65
          "
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <Lock
              size={16}
              strokeWidth={1.8}
            />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-slate-500">
              Performance locked
            </span>

            <span className="mt-0.5 block text-[10px] text-slate-400">
              Maximum edits reached
            </span>
          </span>
        </div>
      ) : (
        onEdit && (
          <button
            type="button"
            onClick={() => handleClick(onEdit)}
            className="
              group/item
              flex
              w-full
              items-center
              gap-3
              rounded-xl
              px-2.5
              py-2.5
              text-left
              transition-all
              duration-200
              hover:bg-indigo-50/80
            "
          >
            <span className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-slate-100
              text-slate-600
              transition-all
              duration-200
              group-hover/item:bg-white
              group-hover/item:text-[#2E3192]
              group-hover/item:shadow-sm
            ">
              <Pencil
                size={16}
                strokeWidth={1.8}
              />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-slate-700 transition-colors group-hover/item:text-[#2E3192]">
                Edit performance
              </span>

              <span className="mt-0.5 block text-[10px] text-slate-400">
                Update entry details
              </span>
            </span>

            <ChevronRight
              size={15}
              className="shrink-0 text-slate-300 transition-all group-hover/item:translate-x-0.5 group-hover/item:text-[#2E3192]"
            />
          </button>
        )
      )}

      {/* ========================= DIVIDER ========================= */}

      {(onView || onEdit || isLocked) && onDelete && (
        <div className="my-1.5 border-t border-slate-100" />
      )}

      {/* ========================= DELETE ========================= */}

      {onDelete && (
        <button
          type="button"
          onClick={() => handleClick(onDelete)}
          className="
            group/item
            flex
            w-full
            items-center
            gap-3
            rounded-xl
            px-2.5
            py-2.5
            text-left
            transition-all
            duration-200
            hover:bg-red-50
          "
        >
          <span className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-red-50
            text-red-500
            transition-all
            duration-200
            group-hover/item:bg-white
            group-hover/item:text-red-600
            group-hover/item:shadow-sm
          ">
            <Trash2
              size={16}
              strokeWidth={1.8}
            />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-red-600">
              Delete performance
            </span>

            <span className="mt-0.5 block text-[10px] text-red-400">
              Remove this entry
            </span>
          </span>

          <ChevronRight
            size={15}
            className="shrink-0 text-red-300 transition-all group-hover/item:translate-x-0.5 group-hover/item:text-red-500"
          />
        </button>
      )}
    </div>
  );

  /* =======================================================
     PORTAL
  ======================================================= */

  return createPortal(
    menu,
    document.body
  );
}