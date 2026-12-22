
"use strict";

const {
    client_social_account,
} = require("../../database/models");

/* ========================= Create Social Account ========================= */

const createClientSocialAccount = async (
    payload,
    transaction
) => {
    return await client_social_account.create(
        payload,
        { transaction }
    );
};

/* ========================= Find Social Account By ID ========================= */

const findById = async (id, options = {}) => {
    return await client_social_account.findByPk(id, {
        attributes: [
            "id",
            "uuid",
            "client_id",
            "platform",
            "platform_user_id",
            "username",
            "display_name",
            "profile_url",
            "profile_picture_url",
            "status",
            "is_primary",
            "connected_at",
            "last_synced_at",
            "connection_error",
            "created_by",
            "updated_by",
            "createdAt",
            "updatedAt",
        ],
        ...options,
    });
};

const findByUuid = async (uuid, options = {}) => {
    return await client_social_account.findOne({
        where: { uuid },
        attributes: [
            "id",
            "uuid",
            "client_id",
            "platform",
            "platform_user_id",
            "username",
            "display_name",
            "profile_url",
            "profile_picture_url",
            "status",
            "is_primary",
            "connected_at",
            "last_synced_at",
            "connection_error",
            "created_by",
            "updated_by",
            "createdAt",
            "updatedAt",
        ],
        ...options,
    });
};

/* ========================= Get Client Social Accounts ========================= */

const getClientSocialAccounts = async ({
    client_id,
    platform,
    status,
} = {}) => {
    const where = {};

    if (client_id) {
        where.client_id = client_id;
    }

    if (platform) {
        where.platform = platform;
    }

    if (status) {
        where.status = status;
    }

    return await client_social_account.findAll({
        where,
        attributes: [
            "id",
            "uuid",
            "client_id",
            "platform",
            "platform_user_id",
            "username",
            "display_name",
            "profile_url",
            "profile_picture_url",
            "status",
            "is_primary",
            "connected_at",
            "last_synced_at",
            "connection_error",
            "createdAt",
            "updatedAt",
        ],
        order: [
            ["is_primary", "DESC"],
            ["createdAt", "DESC"],
        ],
    });
};

/* ========================= Update Social Account ========================= */

const updateClientSocialAccount = async (
    socialAccount,
    payload,
    transaction
) => {
    return await socialAccount.update(
        payload,
        { transaction }
    );
};

/* ========================= Export ========================= */

module.exports = {
    createClientSocialAccount,
    findById,
    findByUuid,
    getClientSocialAccounts,
    updateClientSocialAccount,
};
