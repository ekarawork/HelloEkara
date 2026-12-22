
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

import type {
  EmployeeTask,
} from "@/src/types/employee/employeeTask.types";

/* ========================= Props ========================= */

interface EmployeeTaskActionMenuProps {
  task: EmployeeTask;

  onView?: (task: EmployeeTask) => void;
  onStart?: (task: EmployeeTask) => void;
  onEdit?: (task: EmployeeTask) => void;
  onDelete?: (task: EmployeeTask) => void;
}

/* ========================= Component ========================= */

export default function EmployeeTaskActionMenu({
  task,
  onView,
  onStart,
  onEdit,
  onDelete,
}: EmployeeTaskActionMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);

const isInProgress = task.status === "IN_PROGRESS";
const isCompleted = task.status === "COMPLETED";
const isCancelled = task.status === "CANCELLED";
const isOverdue = task.status === "OVERDUE";

const canEdit =
  !isInProgress &&
  !isCompleted &&
  !isCancelled &&
  !isOverdue;
  

  /* ========================= Close Menu ========================= */

  const handleClose = () => {
    setIsOpen(false);
  };

  /* ========================= Handle Action ========================= */

  const handleClick = (
    callback?: (task: EmployeeTask) => void
  ) => {
    handleClose();
    callback?.(task);
  };

  /* ========================= Outside Click ========================= */

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        handleClose();
      }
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

  /* ========================= Menu Position ========================= */

  useLayoutEffect(() => {
    if (!isOpen || !menuRef.current) return;

    const checkMenuPosition = () => {
      if (!menuRef.current) return;

      const rect = menuRef.current.getBoundingClientRect();

      const menuHeight = 150;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      setOpenUpward(
        spaceBelow < menuHeight + 16 &&
        spaceAbove > menuHeight + 16
      );
    };

    checkMenuPosition();

    window.addEventListener("resize", checkMenuPosition);
    window.addEventListener("scroll", checkMenuPosition, true);

    return () => {
      window.removeEventListener("resize", checkMenuPosition);
      window.removeEventListener("scroll", checkMenuPosition, true);
    };
  }, [isOpen]);

  /* ========================= Render ========================= */

  return (
    <div
      ref={menuRef}
      className="relative"
    >
      {/* Three Dot Button */}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Task actions"
        aria-expanded={isOpen}
        title="Task actions"
        className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
          isOpen
            ? "bg-indigo-50 text-[#2E3192]"
            : "text-slate-500 hover:bg-indigo-50 hover:text-[#2E3192]"
        }`}
      >
        <MoreVertical size={20} />
      </button>

      {/* Dropdown Menu */}

      {isOpen && (
        <div
          className={`absolute right-0 z-50 w-[210px] overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_15px_40px_rgba(15,23,42,0.12)] ${
            openUpward
              ? "bottom-full mb-2"
              : "top-full mt-2"
          }`}
          onMouseDown={(event) => event.stopPropagation()}
        >
          {/* View Task */}

          <button
            type="button"
            onClick={() => handleClick(onView)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-[#2E3192]"
          >
            <Eye size={16} strokeWidth={1.8} />
            <span>View task</span>
          </button>

{/* Start Task */}

{task.status === "PENDING" && (
  <button
    type="button"
    onClick={() => handleClick(onStart)}
    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-emerald-600 transition hover:bg-emerald-50 hover:text-emerald-700"
  >
    <Play size={16} strokeWidth={1.8} />
    <span>Start task</span>
  </button>
)}

          {/* Edit Task */}

          <button
            type="button"
            disabled={!canEdit}
            onClick={() => handleClick(onEdit)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Pencil size={16} strokeWidth={1.8} />
            <span>Edit task</span>
          </button>

          <div className="my-1 border-t border-slate-100" />

          {/* Move To Trash */}

          <button
            type="button"
            onClick={() => handleClick(onDelete)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={16} strokeWidth={1.8} />
            <span>Move to trash</span>
          </button>
        </div>
      )}
    </div>
  );
}
