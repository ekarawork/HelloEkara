
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  Eye,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";

import type {
  SocialCalendarPost,
} from "@/src/types/admin/socialCalendar.types";

/* ========================= PROPS ========================= */

interface SocialCalendarActionMenuProps {
  post: SocialCalendarPost;

  onView: (post: SocialCalendarPost) => void;
  onEdit: (post: SocialCalendarPost) => void;
  onDelete: (post: SocialCalendarPost) => void;

  disabled?: boolean;
}

/* ========================= COMPONENT ========================= */

export default function SocialCalendarActionMenu({
  post,
  onView,
  onEdit,
  onDelete,
  disabled = false,
}: SocialCalendarActionMenuProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const menuId = useId();

  /* ========================= CLOSE ON OUTSIDE CLICK ========================= */

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, [isOpen]);

  /* ========================= CLOSE ON ESCAPE ========================= */

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen]);

  /* ========================= HANDLERS ========================= */

  const handleToggle = () => {
    if (disabled) return;

    setIsOpen((prev) => !prev);
  };

  const handleView = () => {
    setIsOpen(false);
    onView(post);
  };

  const handleEdit = () => {
    setIsOpen(false);
    onEdit(post);
  };

  const handleDelete = () => {
    setIsOpen(false);
    onDelete(post);
  };

  /* ========================= RENDER ========================= */

  return (
    <div
      ref={menuRef}
      className="relative inline-block text-left"
    >
      {/* ========================= TRIGGER ========================= */}

      <button
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-label="Social calendar post actions"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-300 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white dark:focus:ring-gray-700"
      >
        <MoreVertical className="h-5 w-5" />
      </button>

      {/* ========================= DROPDOWN ========================= */}

      {isOpen && !disabled && (
        <div
          id={menuId}
          role="menu"
          aria-label="Post actions"
          className="absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-xl border border-gray-100 bg-white p-1.5 shadow-lg ring-1 ring-black/5 dark:border-gray-800 dark:bg-gray-900 dark:ring-white/10"
        >
          {/* VIEW */}

          <button
            type="button"
            role="menuitem"
            onClick={handleView}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white dark:focus:bg-gray-800"
          >
            <Eye className="h-4 w-4 text-gray-500 dark:text-gray-400" />

            <span>View</span>
          </button>

          {/* EDIT */}

          <button
            type="button"
            role="menuitem"
            onClick={handleEdit}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white dark:focus:bg-gray-800"
          >
            <Pencil className="h-4 w-4 text-gray-500 dark:text-gray-400" />

            <span>Edit</span>
          </button>

          {/* DIVIDER */}

          <div className="my-1 border-t border-gray-100 dark:border-gray-800" />

          {/* DELETE */}

          <button
            type="button"
            role="menuitem"
            onClick={handleDelete}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 dark:focus:bg-red-950/40"
          >
            <Trash2 className="h-4 w-4" />

            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}
