
import { sharedNoteApi } from "@/src/api/common/sharedNote.api";

import {
  CreateSharedNotePayload,
  SharedNote,
  GetAllSharedNotesData,
  SharedNoteFilters,
} from "@/src/types/common/sharedNote.types";

/* =========================================================
   CREATE SHARED NOTE
========================================================= */

const createSharedNote = async (
  payload: CreateSharedNotePayload
): Promise<SharedNote> => {
  const response = await sharedNoteApi.createSharedNote(payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Unable to create shared note."
    );
  }

  return response.data;
};

/* =========================================================
   GET ALL SHARED NOTES
========================================================= */

const getAllSharedNotes = async (
  filters?: SharedNoteFilters
): Promise<GetAllSharedNotesData> => {
  const response = await sharedNoteApi.getAllSharedNotes(filters);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Unable to fetch shared notes."
    );
  }

  return response.data;
};

/* =========================================================
   GET SHARED NOTE BY UUID
========================================================= */

const getSharedNoteByUuid = async (
  uuid: string
): Promise<SharedNote> => {
  const response = await sharedNoteApi.getSharedNoteByUuid(uuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Unable to fetch shared note details."
    );
  }

  return response.data;
};

/* =========================================================
   DELETE SHARED NOTE
========================================================= */

const deleteSharedNote = async (
  uuid: string
): Promise<void> => {
  const response = await sharedNoteApi.deleteSharedNote(uuid);

  if (!response.success) {
    throw new Error(
      response.message || "Unable to delete shared note."
    );
  }
};

/* =========================================================
   EXPORTS
========================================================= */

export const sharedNoteService = {
  createSharedNote,
  getAllSharedNotes,
  getSharedNoteByUuid,
  deleteSharedNote,
};
