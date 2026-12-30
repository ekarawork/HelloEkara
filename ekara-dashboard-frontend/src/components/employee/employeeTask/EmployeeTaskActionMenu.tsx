
"use client";

import {
  Eye,
  Pencil,
  Trash2,
  MoreVertical,
  Play,
} from "lucide-react";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Poppins } from "next/font/google";
import { createPortal } from "react-dom";

import type {
  EmployeeTask,
} from "@/src/types/employee/employeeTask.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskActionMenuProps {
  task: EmployeeTask;
  onView?: (task: EmployeeTask) => void;
  onStart?: (task: EmployeeTask) => void;
  onEdit?: (task: EmployeeTask) => void;
  onDelete?: (task: EmployeeTask) => void;
}

interface MenuPosition {
  top: number;
  left: number;
}

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskActionMenu({
  task,
  onView,
  onStart,
  onEdit,
  onDelete,
}: EmployeeTaskActionMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [positionReady, setPositionReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({
    top: 0,
    left: 0,
  });

  /* =======================================================
     TASK STATUS
  ======================================================= */

  const canEdit =
    task.status !== "IN_PROGRESS" &&
    task.status !== "COMPLETED" &&
    task.status !== "CANCELLED" &&
    task.status !== "OVERDUE";

  /* =======================================================
     MOUNT
  ======================================================= */

  useEffect(() => {
    setMounted(true);
  }, []);

  /* =======================================================
     CLOSE MENU
  ======================================================= */

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleClick = (
    callback?: (task: EmployeeTask) => void
  ) => {
    handleClose();
    callback?.(task);
  };

  /* =======================================================
     MENU POSITION
  ======================================================= */

useLayoutEffect(() => {
  if (!isOpen || !mounted) return;

  const updatePosition = () => {
    const trigger = triggerRef.current;
    const menu = menuRef.current;

    if (!trigger || !menu) return;

    const rect = trigger.getBoundingClientRect();

    const menuWidth = 190;
    const menuHeight = menu.offsetHeight || 190;
    const gap = 6;
    const padding = 10;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const openUpward =
      spaceBelow < menuHeight + gap &&
      spaceAbove > menuHeight + gap;

    const top = openUpward
      ? rect.top - menuHeight - gap
      : rect.bottom + gap;

    const left = rect.right - menuWidth;

    setPosition({
      top: Math.max(
        padding,
        Math.min(top, window.innerHeight - menuHeight - padding)
      ),
      left: Math.max(
        padding,
        Math.min(left, window.innerWidth - menuWidth - padding)
      ),
    });

    setPositionReady(true);
  };

  updatePosition();

  return;
}, [isOpen, mounted]);

  /* =======================================================
     OUTSIDE CLICK + ESCAPE
  ======================================================= */

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }

      handleClose();
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  /* =======================================================
     MENU ITEM STYLE
  ======================================================= */

  const menuItemClass =
    "group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11px] font-medium transition-colors duration-150";

  /* =======================================================
     MENU CONTENT
  ======================================================= */

  const menuContent = (
    <div
      ref={menuRef}
     style={{
  position: "fixed",
  top: position.top,
  left: position.left,
  width: 190,
  zIndex: 99999,
  visibility: positionReady ? "visible" : "hidden",
}}
      className={`
  ${poppins.className}
  overflow-hidden rounded-xl
  border border-slate-200
  bg-white p-1.5
  shadow-[0_10px_30px_rgba(15,23,42,0.16)]
`}
      onMouseDown={(event) => event.stopPropagation()}
    >
      {/* MENU HEADER */}

      <div className="border-b border-slate-100 px-2.5 py-2">
        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
          Task Actions
        </p>

        <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-700">
          {task.title}
        </p>
      </div>

      {/* VIEW TASK */}

      <div className="space-y-0.5 py-1">
        <button
          type="button"
          onClick={() => handleClick(onView)}
          className={`${menuItemClass} text-slate-600 hover:bg-slate-50 hover:text-slate-900`}
        >
          <Eye
            size={14}
            className="shrink-0 text-slate-400 group-hover:text-slate-700"
          />
          <span>View task</span>
        </button>

        {/* START TASK */}

        {task.status === "PENDING" && (
          <button
            type="button"
            onClick={() => handleClick(onStart)}
            className={`${menuItemClass} text-emerald-700 hover:bg-emerald-50`}
          >
            <Play
              size={14}
              className="shrink-0"
            />
            <span>Start task</span>
          </button>
        )}

        {/* EDIT TASK */}

        <button
          type="button"
          disabled={!canEdit}
          onClick={() => handleClick(onEdit)}
          className={`${menuItemClass} text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent`}
        >
          <Pencil
            size={14}
            className="shrink-0 text-slate-400"
          />
          <span>Edit task</span>
        </button>
      </div>

      {/* DIVIDER */}

      <div className="border-t border-slate-100" />

      {/* DELETE TASK */}

      <div className="pt-1">
        <button
          type="button"
          onClick={() => handleClick(onDelete)}
          className={`${menuItemClass} text-rose-600 hover:bg-rose-50`}
        >
          <Trash2
            size={14}
            className="shrink-0"
          />
          <span>Move to trash</span>
        </button>
      </div>
    </div>
  );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
<button
  ref={triggerRef}
  type="button"
  onClick={(event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isOpen) {
      setPositionReady(false);
    }

    setIsOpen((prev) => !prev);
  }}
        aria-label="Task actions"
        aria-expanded={isOpen}
        title="Task actions"
        className={`
          flex h-7 w-7 shrink-0 items-center justify-center
          rounded-md transition-all duration-150
          ${
            isOpen
              ? "bg-slate-100 text-slate-700"
              : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          }
        `}
      >
        <MoreVertical size={17} strokeWidth={2} />
      </button>

      {mounted && isOpen &&
        createPortal(menuContent, document.body)}
    </>
  );
}
