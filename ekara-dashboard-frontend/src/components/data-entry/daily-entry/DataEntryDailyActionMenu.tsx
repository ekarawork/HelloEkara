
"use client";

import {
  Eye,
  Pencil,
  Trash2,
  Lock,
} from "lucide-react";

import {
  useLayoutEffect,
  useState,
} from "react";

import { createPortal } from "react-dom";

import {
  ClientPerformance,
} from "@/src/types/admin/clientPerformance.types";

interface DataEntryDailyActionMenuProps {
  performance: ClientPerformance;
  onView?: (performance: ClientPerformance) => void;
  onEdit?: (performance: ClientPerformance) => void;
  onDelete?: (performance: ClientPerformance) => void;
  onClose: () => void;
  anchorElement?: HTMLButtonElement | null;
}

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

  /* EDIT LIMIT */
  const isLocked = performance.edit_count >= 2;

  /* PORTAL MOUNT */
  useLayoutEffect(() => {
    setMounted(true);
  }, []);

  /* MENU POSITION */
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
      const menuWidth = 200;
      const menuHeight = 160;
      const spacing = 8;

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

  /* ACTION HANDLER */
  const handleClick = (
    callback?: (performance: ClientPerformance) => void
  ) => {
    onClose();
    callback?.(performance);
  };

  /* RENDER CHECK */
  if (
    !mounted ||
    !anchorElement ||
    !position.visible
  ) {
    return null;
  }

  const menu = (
    <div
      className="
        fixed
        z-[99999]
        w-[200px]
        overflow-hidden
        rounded-xl
        border
        border-slate-200
        bg-white
        p-1.5
        shadow-[0_15px_40px_rgba(15,23,42,0.12)]
      "
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
      }}
      onMouseDown={(event) => {
        event.stopPropagation();
      }}
    >

      {/* ========================= VIEW ========================= */}

      {onView && (
        <button
          type="button"
          onClick={() => handleClick(onView)}
          className="
            flex
            w-full
            items-center
            gap-2.5
            rounded-lg
            px-3
            py-2.5
            text-left
            text-sm
            font-medium
            text-slate-600
            transition
            hover:bg-slate-50
            hover:text-slate-900
          "
        >
          <Eye
            size={16}
            strokeWidth={1.8}
          />

          <span>
            View performance
          </span>
        </button>
      )}

      {/* ========================= EDIT / LOCKED ========================= */}

      {isLocked ? (
        <button
          type="button"
          disabled
          className="
            flex
            w-full
            cursor-not-allowed
            items-center
            gap-2.5
            rounded-lg
            px-3
            py-2.5
            text-left
            text-sm
            font-medium
            text-slate-400
          "
        >
          <Lock
            size={16}
            strokeWidth={1.8}
          />

          <span>
            Performance locked
          </span>
        </button>
      ) : (
        onEdit && (
          <button
            type="button"
            onClick={() => handleClick(onEdit)}
            className="
              flex
              w-full
              items-center
              gap-2.5
              rounded-lg
              px-3
              py-2.5
              text-left
              text-sm
              font-medium
              text-slate-600
              transition
              hover:bg-slate-50
              hover:text-slate-900
            "
          >
            <Pencil
              size={16}
              strokeWidth={1.8}
            />

            <span>
              Edit performance
            </span>
          </button>
        )
      )}

      {/* ========================= DIVIDER ========================= */}

      {(onView || onEdit) && onDelete && (
        <div className="my-1 border-t border-slate-100" />
      )}

      {/* ========================= DELETE ========================= */}

      {onDelete && (
        <button
          type="button"
          onClick={() => handleClick(onDelete)}
          className="
            flex
            w-full
            items-center
            gap-2.5
            rounded-lg
            px-3
            py-2.5
            text-left
            text-sm
            font-medium
            text-red-500
            transition
            hover:bg-red-50
            hover:text-red-600
          "
        >
          <Trash2
            size={16}
            strokeWidth={1.8}
          />

          <span>
            Delete performance
          </span>
        </button>
      )}

    </div>
  );

  return createPortal(
    menu,
    document.body
  );
}
