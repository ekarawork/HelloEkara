
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  X,
  StickyNote,
  FileText,
  Flag,
  AlertCircle,
  Clock3,
  CheckCircle2,
  Loader2,
  Plus,
} from "lucide-react";

import type {
  CreateSharedNotePayload,
  SharedNotePriority,
} from "@/src/types/common/sharedNote.types";

/* =========================================================
   PROPS
========================================================= */

interface SharedNoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateSharedNotePayload) => Promise<boolean>;
  isSubmitting: boolean;
}

/* =========================================================
   PRIORITY OPTIONS
========================================================= */

const PRIORITY_OPTIONS: {
  value: SharedNotePriority;
  label: string;
  description: string;
  icon: typeof AlertCircle;
  activeClass: string;
  iconClass: string;
}[] = [
  {
    value: "HIGH",
    label: "High",
    description: "Urgent attention required",
    icon: AlertCircle,
    activeClass: "border-rose-300 bg-rose-50 ring-2 ring-rose-100",
    iconClass: "bg-rose-100 text-rose-600",
  },
  {
    value: "MEDIUM",
    label: "Medium",
    description: "Normal priority",
    icon: Clock3,
    activeClass: "border-amber-300 bg-amber-50 ring-2 ring-amber-100",
    iconClass: "bg-amber-100 text-amber-600",
  },
  {
    value: "LOW",
    label: "Low",
    description: "Can be handled later",
    icon: CheckCircle2,
    activeClass: "border-emerald-300 bg-emerald-50 ring-2 ring-emerald-100",
    iconClass: "bg-emerald-100 text-emerald-600",
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function SharedNoteFormModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}: SharedNoteFormModalProps) {

  /* =======================================================
     FORM STATE
  ======================================================= */

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [priority, setPriority] =
    useState<SharedNotePriority>("MEDIUM");

  const [formError, setFormError] = useState<string | null>(null);


  /* =======================================================
     RESET FORM
  ======================================================= */

  useEffect(() => {

    if (isOpen) {
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      setFormError(null);
    }

  }, [isOpen]);


  /* =======================================================
     CLOSE MODAL
  ======================================================= */

  const handleClose = () => {

    if (isSubmitting) return;

    setFormError(null);
    onClose();

  };


  /* =======================================================
     SUBMIT FORM
  ======================================================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault();

    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setFormError("Please enter a note title.");
      return;
    }

    if (trimmedTitle.length > 255) {
      setFormError("Title cannot exceed 255 characters.");
      return;
    }

    if (!trimmedDescription) {
      setFormError("Please enter a note description.");
      return;
    }

    const payload: CreateSharedNotePayload = {
      title: trimmedTitle,
      description: trimmedDescription,
      priority,
    };

    const success = await onSubmit(payload);

    if (!success) {
      setFormError("Unable to create note. Please try again.");
    }

  };


  /* =======================================================
     MODAL VISIBILITY
  ======================================================= */

  if (!isOpen) return null;


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 px-3 py-5 backdrop-blur-sm sm:px-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >

      {/* =================================================
          MODAL CONTAINER
      ================================================= */}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shared-note-modal-title"
        className="relative my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.18)]"
      >

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/50 px-5 py-5 sm:px-6 sm:py-6">

          {/* DECORATIVE BACKGROUND */}

          <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-indigo-100/50 blur-2xl" />

          <div className="relative flex items-start justify-between gap-3">

            <div className="flex min-w-0 items-center gap-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">

                <StickyNote
                  size={21}
                  strokeWidth={1.8}
                />

              </div>

              <div className="min-w-0">

                <h2
                  id="shared-note-modal-title"
                  className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
                >
                  Add New Note
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Share an important update with your team.
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              aria-label="Close modal"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <X size={18} />

            </button>

          </div>

        </div>


        {/* =================================================
            FORM
        ================================================= */}

        <form onSubmit={handleSubmit}>

          <div className="space-y-5 px-5 py-5 sm:px-6 sm:py-6">

            {/* =================================================
                TITLE
            ================================================= */}

            <div>

              <label
                htmlFor="shared-note-title"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700 sm:text-sm"
              >

                <FileText
                  size={15}
                  className="text-[#2E3192]"
                />

                Note Title

                <span className="text-rose-500">*</span>

              </label>

              <input
                id="shared-note-title"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setFormError(null);
                }}
                placeholder="Enter note title..."
                maxLength={255}
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <div className="mt-1.5 flex justify-end">

                <span className="text-[10px] text-slate-400">
                  {title.length}/255
                </span>

              </div>

            </div>


            {/* =================================================
                DESCRIPTION
            ================================================= */}

            <div>

              <label
                htmlFor="shared-note-description"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700 sm:text-sm"
              >

                <StickyNote
                  size={15}
                  className="text-[#2E3192]"
                />

                Description

                <span className="text-rose-500">*</span>

              </label>

              <textarea
                id="shared-note-description"
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  setFormError(null);
                }}
                placeholder="Write your note details here..."
                rows={5}
                disabled={isSubmitting}
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-sm leading-6 text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <p className="mt-1.5 text-[10px] text-slate-400">
                Add reminders, important information or team updates.
              </p>

            </div>


            {/* =================================================
                PRIORITY
            ================================================= */}

            <div>

              <label className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-700 sm:text-sm">

                <Flag
                  size={15}
                  className="text-[#2E3192]"
                />

                Select Priority

              </label>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">

                {PRIORITY_OPTIONS.map((option) => {

                  const Icon = option.icon;
                  const isSelected = priority === option.value;

                  return (

                    <button
                      key={option.value}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setPriority(option.value)}
                      className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-col sm:items-start ${
                        isSelected
                          ? option.activeClass
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >

                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${option.iconClass}`}>

                        <Icon size={17} />

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="text-xs font-bold text-slate-800">
                          {option.label}
                        </p>

                        <p className="mt-1 text-[10px] leading-4 text-slate-500">
                          {option.description}
                        </p>

                      </div>

                      {isSelected && (
                        <CheckCircle2
                          size={17}
                          className="shrink-0 text-[#2E3192] sm:self-end"
                        />
                      )}

                    </button>

                  );

                })}

              </div>

            </div>


            {/* =================================================
                FORM ERROR
            ================================================= */}

            {formError && (

              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3">

                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0 text-rose-600"
                />

                <p className="text-xs leading-5 text-rose-700">
                  {formError}
                </p>

              </div>

            )}

          </div>


          {/* =================================================
              FOOTER ACTIONS
          ================================================= */}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">

            {/* CANCEL */}

            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              Cancel
            </button>


            {/* SUBMIT */}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#252879] hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >

              {isSubmitting ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Create Note
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}
