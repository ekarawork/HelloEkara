
"use strict";

const {
    sendHtmlMail,
} = require("../../helpers/mail.helper");

/* =========================================================
   EMAIL HELPERS
========================================================= */

// Escape HTML to prevent HTML injection
const escapeHtml = (value = "") => {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
};

// Format date and time
const formatDateTime = (date) => {
    if (!date) {
        return "Not specified";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Not specified";
    }

    return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: process.env.APP_TIMEZONE || "Asia/Kolkata",
    }).format(parsedDate);
};

// Get client name
const getClientName = (post) => {
    return (
        post?.client?.name ||
        "Client"
    );
};

// Get platform name
const getPlatformName = (platform) => {
    if (!platform) {
        return "Social Media";
    }

    return String(platform)
        .charAt(0)
        .toUpperCase() +
        String(platform).slice(1);
};

// Get content type
const getContentType = (contentType) => {
    if (!contentType) {
        return "Not specified";
    }

    return String(contentType)
        .charAt(0)
        .toUpperCase() +
        String(contentType).slice(1);
};

// Common email layout
const getEmailTemplate = ({
    title,
    greeting,
    message,
    details,
    footerMessage,
}) => {
    const detailRows = details
        .map(
            ({ label, value }) => `
                <tr>
                    <td style="
                        padding: 10px 12px;
                        color: #666666;
                        font-size: 14px;
                        border-bottom: 1px solid #eeeeee;
                        width: 38%;
                    ">
                        ${escapeHtml(label)}
                    </td>

                    <td style="
                        padding: 10px 12px;
                        color: #292929;
                        font-size: 14px;
                        font-weight: 600;
                        border-bottom: 1px solid #eeeeee;
                    ">
                        ${escapeHtml(value)}
                    </td>
                </tr>
            `
        )
        .join("");

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>${escapeHtml(title)}</title>
        </head>

        <body style="
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
            font-family: Arial, Helvetica, sans-serif;
        ">

            <table
                width="100%"
                cellpadding="0"
                cellspacing="0"
                style="padding: 30px 12px;"
            >
                <tr>
                    <td align="center">

                        <table
                            width="100%"
                            cellpadding="0"
                            cellspacing="0"
                            style="
                                max-width: 600px;
                                background-color: #ffffff;
                                border-radius: 10px;
                                overflow: hidden;
                            "
                        >

                            <!-- Header -->
                            <tr>
                                <td style="
                                    background-color: #252525;
                                    padding: 25px 30px;
                                    text-align: center;
                                ">
                                    <h1 style="
                                        margin: 0;
                                        color: #ffffff;
                                        font-size: 24px;
                                        letter-spacing: 1px;
                                    ">
                                        HELLO EKARA
                                    </h1>

                                    <p style="
                                        margin: 8px 0 0;
                                        color: #cccccc;
                                        font-size: 13px;
                                    ">
                                        Social Media Management
                                    </p>
                                </td>
                            </tr>

                            <!-- Content -->
                            <tr>
                                <td style="padding: 30px;">

                                    <h2 style="
                                        margin: 0 0 18px;
                                        color: #252525;
                                        font-size: 21px;
                                    ">
                                        ${escapeHtml(title)}
                                    </h2>

                                    <p style="
                                        margin: 0 0 14px;
                                        color: #444444;
                                        font-size: 15px;
                                        line-height: 1.7;
                                    ">
                                        ${escapeHtml(greeting)}
                                    </p>

                                    <p style="
                                        margin: 0 0 22px;
                                        color: #555555;
                                        font-size: 14px;
                                        line-height: 1.7;
                                    ">
                                        ${escapeHtml(message)}
                                    </p>

                                    <!-- Post Details -->
                                    <table
                                        width="100%"
                                        cellpadding="0"
                                        cellspacing="0"
                                        style="
                                            border: 1px solid #eeeeee;
                                            border-radius: 6px;
                                            border-collapse: collapse;
                                        "
                                    >
                                        ${detailRows}
                                    </table>

                                    <p style="
                                        margin: 22px 0 0;
                                        color: #555555;
                                        font-size: 14px;
                                        line-height: 1.7;
                                    ">
                                        ${escapeHtml(footerMessage)}
                                    </p>

                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="
                                    background-color: #f8f8f8;
                                    padding: 20px 30px;
                                    text-align: center;
                                ">
                                    <p style="
                                        margin: 0;
                                        color: #777777;
                                        font-size: 12px;
                                        line-height: 1.6;
                                    ">
                                        This is an automated notification from Hello Ekara.
                                        Please do not reply directly to this email.
                                    </p>

                                    <p style="
                                        margin: 10px 0 0;
                                        color: #999999;
                                        font-size: 11px;
                                    ">
                                        &copy; ${new Date().getFullYear()} Hello Ekara.
                                        All rights reserved.
                                    </p>
                                </td>
                            </tr>

                        </table>

                    </td>
                </tr>
            </table>

        </body>
        </html>
    `;
};

// Send common email
const sendSocialCalendarEmail = async ({
    to,
    subject,
    title,
    greeting,
    message,
    details,
    footerMessage,
}) => {
    if (!to) {
        throw new Error(
            "Social calendar email recipient is missing."
        );
    }

    const html = getEmailTemplate({
        title,
        greeting,
        message,
        details,
        footerMessage,
    });

    return await sendHtmlMail({
        to,
        subject,
        html,
    });
};

/* =========================================================
   1. POST CREATED - EMAIL TO CLIENT
========================================================= */

const sendPostCreatedEmailToClient = async (post) => {
    const clientName = getClientName(post);

    return await sendSocialCalendarEmail({
        to: post?.client?.email,

        subject: "New Social Media Post Ready for Your Review - Hello Ekara",

        title: "New Social Media Post",

        greeting: `Hello ${clientName},`,

        message:
            "A new social media post has been created for your account. Please log in to your Hello Ekara client portal to review the post and approve it.",

        details: [
            {
                label: "Platform",
                value: getPlatformName(post?.platform),
            },
            {
                label: "Content Type",
                value: getContentType(post?.content_type),
            },
            {
                label: "Post Date",
                value: formatDateTime(post?.post_date),
            },
            {
                label: "Status",
                value: "Draft - Awaiting Your Approval",
            },
        ],

        footerMessage:
            "Your approval is required before this post can be scheduled for publishing.",
    });
};


/* =========================================================
   2. POST APPROVED - EMAIL TO POST CREATOR
========================================================= */

const sendPostApprovedEmailToAdmin = async (post) => {
    const clientName = getClientName(post);

    const adminName = [
        post?.createdBy?.first_name,
        post?.createdBy?.last_name,
    ]
        .filter(Boolean)
        .join(" ");

    const adminEmail =
        post?.createdBy?.email ||
        process.env.SOCIAL_CALENDAR_ADMIN_EMAIL;

    return await sendSocialCalendarEmail({
        to: adminEmail,

        subject: "Client Approved Social Media Post - Hello Ekara",

        title: "Social Media Post Approved",

        greeting: `Hello ${adminName || "Admin"},`,

        message:
            `${clientName} has approved a social media post. The post is now ready for scheduling.`,

        details: [
            {
                label: "Client",
                value: clientName,
            },
            {
                label: "Platform",
                value: getPlatformName(post?.platform),
            },
            {
                label: "Content Type",
                value: getContentType(post?.content_type),
            },
            {
                label: "Post Date",
                value: formatDateTime(post?.post_date),
            },
            {
                label: "Status",
                value: "Approved",
            },
        ],

        footerMessage:
            "You can now select the publishing date and time from the admin dashboard.",
    });
};


/* =========================================================
   3. POST SCHEDULED - EMAIL TO CLIENT
========================================================= */

const sendPostScheduledEmailToClient = async (post) => {
    const clientName = getClientName(post);

    return await sendSocialCalendarEmail({
        to: post?.client?.email,

        subject: "Your Social Media Post Has Been Scheduled - Hello Ekara",

        title: "Post Successfully Scheduled",

        greeting: `Hello ${clientName},`,

        message:
            "Your approved social media post has been scheduled for publishing.",

        details: [
            {
                label: "Platform",
                value: getPlatformName(post?.platform),
            },
            {
                label: "Content Type",
                value: getContentType(post?.content_type),
            },
            {
                label: "Scheduled Date & Time",
                value: formatDateTime(post?.scheduled_at),
            },
            {
                label: "Status",
                value: "Scheduled",
            },
        ],

        footerMessage:
            "We will notify you once your post has been successfully published.",
    });
};

/* =========================================================
   4. POST PUBLISHED - EMAIL TO CLIENT
========================================================= */

const sendPostPublishedEmailToClient = async (post) => {
    const clientName = getClientName(post);

    return await sendSocialCalendarEmail({
        to: post?.client?.email,

        subject: "Your Social Media Post Has Been Published - Hello Ekara",

        title: "Post Successfully Published",

        greeting: `Hello ${clientName},`,

        message:
            "Great news! Your social media post has been successfully published on your selected platform.",

        details: [
            {
                label: "Platform",
                value: getPlatformName(post?.platform),
            },
            {
                label: "Content Type",
                value: getContentType(post?.content_type),
            },
            {
                label: "Published Date & Time",
                value: formatDateTime(post?.published_at),
            },
            {
                label: "Platform Post ID",
                value: post?.platform_post_id || "Not available",
            },
            {
                label: "Status",
                value: "Published",
            },
        ],

        footerMessage:
            "Thank you for choosing Hello Ekara for your social media management.",
    });
};

const sendPostOverdueEmailToClient = async (post) => {
    const clientName = getClientName(post);

    return await sendSocialCalendarEmail({
        to: post?.client?.email,
        subject: "Your Social Media Post Is Overdue - Hello Ekara",
        title: "Social Media Post Overdue",
        greeting: `Hello ${clientName},`,
        message:
            "The scheduled publishing time for your social media post has passed, but the post has not yet been marked as published. Our team will look into this.",
        details: [
            {
                label: "Platform",
                value: getPlatformName(post?.platform),
            },
            {
                label: "Content Type",
                value: getContentType(post?.content_type),
            },
            {
                label: "Scheduled Date & Time",
                value: formatDateTime(post?.scheduled_at),
            },
            {
                label: "Status",
                value: "Overdue",
            },
        ],
        footerMessage:
            "Thank you for choosing Hello Ekara.",
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    sendPostCreatedEmailToClient,
    sendPostApprovedEmailToAdmin,
    sendPostScheduledEmailToClient,
    sendPostPublishedEmailToClient,
    sendPostOverdueEmailToClient,
};