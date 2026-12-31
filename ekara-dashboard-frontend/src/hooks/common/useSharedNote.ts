
"use client";

import {
  useCallback,
  useRef,
  useState,
} from "react";

import { toast } from "sonner";

import { sharedNoteService } from "@/src/services/common/sharedNote.service";

import {
  SharedNote,
  SharedNoteCounts,
  CreateSharedNotePayload,
  SharedNoteFilters,
} from "@/src/types/common/sharedNote.types";

interface UseSharedNoteReturn {
  notes: SharedNote[];
  counts: SharedNoteCounts;
  selectedNote: SharedNote | null;
  isLoading: boolean;
  isSubmitting: boolean;
  isDeleting: boolean;
  error: string | null;

  getAllSharedNotes: (filters?: SharedNoteFilters) => Promise<void>;
  createSharedNote: (payload: CreateSharedNotePayload) => Promise<boolean>;
  getSharedNoteByUuid: (uuid: string) => Promise<SharedNote | null>;
  deleteSharedNote: (uuid: string) => Promise<boolean>;
  setSelectedNote: (note: SharedNote | null) => void;
  clearError: () => void;
}

const DEFAULT_COUNTS: SharedNoteCounts = {
  all: 0,
  HIGH: 0,
  MEDIUM: 0,
  LOW: 0,
};

const useSharedNote = (): UseSharedNoteReturn => {

  const [notes, setNotes] = useState<SharedNote[]>([]);
  const [counts, setCounts] = useState<SharedNoteCounts>(DEFAULT_COUNTS);

  const [selectedNote, setSelectedNote] =
    useState<SharedNote | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const currentFilters = useRef<SharedNoteFilters>({});


  /* =========================================================
     GET ALL SHARED NOTES
  ========================================================= */

  const getAllSharedNotes = useCallback(
    async (filters: SharedNoteFilters = {}): Promise<void> => {
      try {
        setIsLoading(true);
        setError(null);

        const response =
          await sharedNoteService.getAllSharedNotes(filters);

        setNotes(response.notes);
        setCounts(response.counts);

        currentFilters.current = filters;

      } catch (error: any) {

        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Unable to fetch shared notes.";

        setError(message);

        toast.error("Failed to load notes", {
          description: message,
        });

      } finally {
        setIsLoading(false);
      }
    },
    []
  );


  /* =========================================================
     CREATE SHARED NOTE
  ========================================================= */

  const createSharedNote = useCallback(
    async (payload: CreateSharedNotePayload): Promise<boolean> => {
      try {
        setIsSubmitting(true);
        setError(null);

        await sharedNoteService.createSharedNote(payload);

        toast.success("Note created successfully.");

        await getAllSharedNotes(currentFilters.current);

        return true;

      } catch (error: any) {

        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Unable to create shared note.";

        setError(message);

        toast.error("Failed to create note", {
          description: message,
        });

        return false;

      } finally {
        setIsSubmitting(false);
      }
    },
    [getAllSharedNotes]
  );


  /* =========================================================
     GET SHARED NOTE BY UUID
  ========================================================= */

  const getSharedNoteByUuid = useCallback(
    async (uuid: string): Promise<SharedNote | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const response =
          await sharedNoteService.getSharedNoteByUuid(uuid);

        setSelectedNote(response);

        return response;

      } catch (error: any) {

        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Unable to fetch note details.";

        setError(message);

        toast.error("Failed to load note details", {
          description: message,
        });

        return null;

      } finally {
        setIsLoading(false);
      }
    },
    []
  );


  /* =========================================================
     DELETE SHARED NOTE
  ========================================================= */

  const deleteSharedNote = useCallback(
    async (uuid: string): Promise<boolean> => {
      try {
        setIsDeleting(true);
        setError(null);

        await sharedNoteService.deleteSharedNote(uuid);

        setSelectedNote((previousNote) =>
          previousNote?.uuid === uuid ? null : previousNote
        );

        toast.success("Note deleted successfully.");

        await getAllSharedNotes(currentFilters.current);

        return true;

      } catch (error: any) {

        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Unable to delete shared note.";

        setError(message);

        toast.error("Failed to delete note", {
          description: message,
        });

        return false;

      } finally {
        setIsDeleting(false);
      }
    },
    [getAllSharedNotes]
  );


  /* =========================================================
     CLEAR ERROR
  ========================================================= */

  const clearError = useCallback((): void => {
    setError(null);
  }, []);


  /* =========================================================
     RETURN
  ========================================================= */

  return {
    notes,
    counts,
    selectedNote,

    isLoading,
    isSubmitting,
    isDeleting,

    error,

    getAllSharedNotes,
    createSharedNote,
    getSharedNoteByUuid,
    deleteSharedNote,

    setSelectedNote,
    clearError,
  };
};

export default useSharedNote;
