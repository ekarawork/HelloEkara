
const {
    shared_note: SharedNote,
    user,
} = require("../../database/models");


// ========================= CREATE SHARED NOTE =========================

// Create new shared note
const createSharedNote = async (payload, options = {}) => {
    return await SharedNote.create(
        payload,
        options
    );
};


// ========================= GET ALL SHARED NOTES =========================

// Find all shared notes with creator details
const findAllSharedNotes = async (
    filters = {},
    options = {}
) => {

    const where = {};

    if (filters.priority) {
        where.priority = filters.priority;
    }

    return await SharedNote.findAll({
        ...options,

        where,

        include: [
            {
                model: user,
                as: "creator",
                attributes: [
                    "id",
                    "uuid",
                    "first_name",
                    "last_name",
                    "role",
                ],
            },
        ],

        order: [
            ["createdAt", "DESC"],
        ],
    });
};


// ========================= GET SHARED NOTE BY UUID =========================

// Find shared note by UUID
const findSharedNoteByUuid = async (
    uuid,
    options = {}
) => {

    return await SharedNote.findOne({
        ...options,

        where: {
            uuid,
        },

        include: [
            {
                model: user,
                as: "creator",
                attributes: [
                    "id",
                    "uuid",
                    "first_name",
                    "last_name",
                    "role",
                ],
            },
        ],
    });
};


// ========================= COUNT SHARED NOTES =========================

// Get total notes count by priority
const getSharedNoteCounts = async (options = {}) => {

    const counts = await SharedNote.findAll({
        ...options,

        attributes: [
            "priority",
            [
                SharedNote.sequelize.fn(
                    "COUNT",
                    SharedNote.sequelize.col("id")
                ),
                "count",
            ],
        ],

        group: ["priority"],

        raw: true,
    });

    const result = {
        all: 0,
        HIGH: 0,
        MEDIUM: 0,
        LOW: 0,
    };

    counts.forEach((item) => {
        const count = Number(item.count);

        result[item.priority] = count;
        result.all += count;
    });

    return result;
};


// ========================= DELETE SHARED NOTE =========================

// Delete shared note by UUID
const deleteSharedNote = async (
    uuid,
    options = {}
) => {

    return await SharedNote.destroy({
        ...options,

        where: {
            uuid,
        },
    });
};


module.exports = {

    createSharedNote,

    findAllSharedNotes,

    findSharedNoteByUuid,

    getSharedNoteCounts,

    deleteSharedNote,

};
