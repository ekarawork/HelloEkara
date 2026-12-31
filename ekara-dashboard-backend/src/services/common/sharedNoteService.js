
const ApiError = require("../../utils/ApiError");

const {sharedNoteRepository} = require(
    "../../repositories"
);


// ========================= ROLE CHECK =========================

const validateUserRole = (req) => {

    const user = req.user;

    if (!user) {
        throw new ApiError(401, "Authentication required.");
    }

    if (!["SUPER_ADMIN", "ADMIN", "EMPLOYEE"].includes(user.role)) {
        throw new ApiError(
            403,
            "You are not authorized to access shared notes."
        );
    }

    return user;
};


// ========================= CREATE SHARED NOTE =========================

const createSharedNote = async (req, payload) => {

    const currentUser = validateUserRole(req);

    const {
        title,
        description,
        priority = "MEDIUM",
    } = payload;

    if (!title || !title.trim()) {
        throw new ApiError(400, "Note title is required.");
    }

    if (!description || !description.trim()) {
        throw new ApiError(400, "Note description is required.");
    }

    const normalizedPriority = priority.toUpperCase();

    if (!["HIGH", "MEDIUM", "LOW"].includes(normalizedPriority)) {
        throw new ApiError(400, "Invalid note priority.");
    }

    const note = await sharedNoteRepository.createSharedNote({
        title: title.trim(),
        description: description.trim(),
        priority: normalizedPriority,
        created_by: currentUser.id,
    });

    return note;
};


// ========================= GET ALL SHARED NOTES =========================

const getAllSharedNotes = async (req, filters = {}) => {

    validateUserRole(req);

    const normalizedFilters = {};

    if (filters.priority) {

        const priority = filters.priority.toUpperCase();

        if (!["HIGH", "MEDIUM", "LOW"].includes(priority)) {
            throw new ApiError(400, "Invalid priority filter.");
        }

        normalizedFilters.priority = priority;
    }

    const [notes, counts] = await Promise.all([

        sharedNoteRepository.findAllSharedNotes(
            normalizedFilters
        ),

        sharedNoteRepository.getSharedNoteCounts(),

    ]);

    return {
        notes,
        counts,
    };
};


// ========================= GET SHARED NOTE BY UUID =========================

const getSharedNoteByUuid = async (req, uuid) => {

    validateUserRole(req);

    if (!uuid) {
        throw new ApiError(400, "Note UUID is required.");
    }

    const note = await sharedNoteRepository.findSharedNoteByUuid(uuid);

    if (!note) {
        throw new ApiError(404, "Shared note not found.");
    }

    return note;
};


// ========================= DELETE SHARED NOTE =========================

const deleteSharedNote = async (req, uuid) => {

    validateUserRole(req);

    if (!uuid) {
        throw new ApiError(400, "Note UUID is required.");
    }

    const note = await sharedNoteRepository.findSharedNoteByUuid(uuid);

    if (!note) {
        throw new ApiError(404, "Shared note not found.");
    }

    await sharedNoteRepository.deleteSharedNote(uuid);

    return {
        message: "Shared note deleted successfully.",
    };
};


module.exports = {

    createSharedNote,
    getAllSharedNotes,
    getSharedNoteByUuid,
    deleteSharedNote,

};
