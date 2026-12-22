
"use strict";

const {
    sendHtmlMail,
} = require("../../helpers/mail.helper");

/* =========================================================
   EMAIL HELPERS
========================================================= */

// Escape HTML
const escapeHtml = (value = "") => {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
};

// Format date
const formatDate = (date) => {
    if (!date) {
        return "Not specified";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return String(date);
    }

    return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "long",
        timeZone: process.env.APP_TIMEZONE || "Asia/Kolkata",
    }).format(parsedDate);
};

// Get employee name
const getEmployeeName = (live) => {
    return [
        live?.employee?.first_name,
        live?.employee?.last_name,
    ]
        .filter(Boolean)
        .join(" ") || "Employee";
};

// Get admin name
const getAdminName = (live) => {
    return [
        live?.createdBy?.first_name,
        live?.createdBy?.last_name,
    ]
        .filter(Boolean)
        .join(" ") || "Admin";
};

// Format platform
const getPlatformName = (platform) => {
    if (!platform) {
        return "Social Media";
    }

    return String(platform)
        .charAt(0)
        .toUpperCase() +
        String(platform).slice(1);
};

// Common email template
const getEmailTemplate = ({
    title,
    greeting,
    message,
    details = [],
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
            <meta
                name="viewport"
                content="width=device-width, initial-scale=1.0"
            />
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
                                        This is an automated notification
                                        from Hello Ekara.
                                        Please do not reply directly
                                        to this email.
                                    </p>

                                    <p style="
                                        margin: 10px 0 0;
                                        color: #999999;
                                        font-size: 11px;
                                    ">
                                        &copy; ${new Date().getFullYear()}
                                        Hello Ekara.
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
const sendSocialCalendarLiveEmail = async ({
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
            "Social Calendar Live email recipient is missing."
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

// Common live details
const getLiveDetailsRows = (live) => {
    return [
        {
            label: "Employee",
            value: getEmployeeName(live),
        },
        {
            label: "Platform",
            value: getPlatformName(live?.platform),
        },
        {
            label: "Live Date",
            value: formatDate(live?.post_date),
        },
        {
            label: "Notes",
            value: live?.notes || "Not specified",
        },
        {
            label: "Status",
            value: live?.status || "Not specified",
        },
    ];
};

/* =========================================================
   1. LIVE CREATED - EMAIL TO EMPLOYEE
========================================================= */

const sendLiveCreatedEmailToEmployee = async (live) => {
    const employeeName = getEmployeeName(live);

    return await sendSocialCalendarLiveEmail({
        to: live?.employee?.email,

        subject:
            "New Social Media Live Assigned - Hello Ekara",

        title: "New Social Media Live Assigned",

        greeting: `Hello ${employeeName},`,

        message:
            "A new social media live activity has been assigned to you. Please review the live date, platform and notes.",

        details: getLiveDetailsRows(live),

        footerMessage:
            "Please make sure to complete the assigned activity and update its status from your employee dashboard.",
    });
};

/* =========================================================
   2. LIVE UPDATED - EMAIL TO EMPLOYEE
========================================================= */

const sendLiveUpdatedEmailToEmployee = async (live) => {
    const employeeName = getEmployeeName(live);

    return await sendSocialCalendarLiveEmail({
        to: live?.employee?.email,

        subject:
            "Social Media Live Details Updated - Hello Ekara",

        title: "Social Media Live Updated",

        greeting: `Hello ${employeeName},`,

        message:
            "The details of your assigned social media live activity have been updated. Please review the latest information.",

        details: getLiveDetailsRows(live),

        footerMessage:
            "Please follow the updated schedule and instructions.",
    });
};

/* =========================================================
   3. LIVE CANCELLED - EMAIL TO EMPLOYEE
========================================================= */

const sendLiveCancelledEmailToEmployee = async (live) => {
    const employeeName = getEmployeeName(live);

    return await sendSocialCalendarLiveEmail({
        to: live?.employee?.email,

        subject:
            "Social Media Live Cancelled - Hello Ekara",

        title: "Social Media Live Cancelled",

        greeting: `Hello ${employeeName},`,

        message:
            "Your assigned social media live activity has been cancelled by the admin.",

        details: getLiveDetailsRows(live),

        footerMessage:
            "You do not need to proceed with this cancelled activity.",
    });
};

/* =========================================================
   4. EMPLOYEE LIVE CREATED - EMAIL TO ADMIN
========================================================= */

const sendEmployeeLiveCreatedEmailToAdmin = async (live) => {
    return await sendSocialCalendarLiveEmail({
        to: process.env.SOCIAL_CALENDAR_ADMIN_EMAIL,

        subject:
            "New Social Media Live Created by Employee - Hello Ekara",

        title: "New Social Media Live Created",

        greeting: "Hello Admin,",

        message:
            `${getEmployeeName(live)} has created a new social media live activity. Please review the submitted details.`,

        details: getLiveDetailsRows(live),

        footerMessage:
            "You can review this employee-created live activity from the admin dashboard.",
    });
};

/* =========================================================
   5. EMPLOYEE LIVE UPDATED - EMAIL TO ADMIN
========================================================= */

const sendEmployeeLiveUpdatedEmailToAdmin = async (live) => {
    return await sendSocialCalendarLiveEmail({
        to: process.env.SOCIAL_CALENDAR_ADMIN_EMAIL,

        subject:
            "Social Media Live Updated by Employee - Hello Ekara",

        title: "Social Media Live Updated",

        greeting: "Hello Admin,",

        message:
            `${getEmployeeName(live)} has updated the details of a social media live activity. Please review the latest information.`,

        details: getLiveDetailsRows(live),

        footerMessage:
            "You can review the updated live activity from the admin dashboard.",
    });
};

/* =========================================================
   6. LIVE STATUS UPDATED - EMAIL TO ADMIN
========================================================= */

const sendLiveStatusUpdatedEmailToAdmin = async (live) => {
    const adminName = getAdminName(live);

    return await sendSocialCalendarLiveEmail({
        to:
            live?.createdBy?.email ||
            process.env.SOCIAL_CALENDAR_ADMIN_EMAIL,

        subject:
            "Social Media Live Status Updated - Hello Ekara",

        title: "Social Media Live Status Updated",

        greeting: `Hello ${adminName},`,

        message:
            `${getEmployeeName(live)} has updated the status of an assigned social media live activity.`,

        details: getLiveDetailsRows(live),

        footerMessage:
            "You can review the latest live activity details from the admin dashboard.",
    });
};

/* =========================================================
   7. LIVE COMPLETED - EMAIL TO ADMIN
========================================================= */

const sendLiveCompletedEmailToAdmin = async (live) => {
    const adminName = getAdminName(live);

    return await sendSocialCalendarLiveEmail({
        to:
            live?.createdBy?.email ||
            process.env.SOCIAL_CALENDAR_ADMIN_EMAIL,

        subject:
            "Social Media Live Completed - Hello Ekara",

        title: "Social Media Live Completed",

        greeting: `Hello ${adminName},`,

        message:
            `${getEmployeeName(live)} has successfully marked the assigned social media live activity as completed.`,

        details: getLiveDetailsRows(live),

        footerMessage:
            "The live activity has been marked as completed in the dashboard.",
    });
};

/* =========================================================
   8. LIVE OVERDUE - EMAIL TO EMPLOYEE
========================================================= */

const sendLiveOverdueEmailToEmployee = async (live) => {
    const employeeName = getEmployeeName(live);

    return await sendSocialCalendarLiveEmail({
        to: live?.employee?.email,

        subject:
            "Social Media Live Is Overdue - Hello Ekara",

        title: "Social Media Live Overdue",

        greeting: `Hello ${employeeName},`,

        message:
            "The scheduled date for your social media live activity has passed, but its status is still pending. Please review and update the activity.",

        details: getLiveDetailsRows(live),

        footerMessage:
            "Please contact your admin if you need assistance.",
    });
};

/* =========================================================
   9. LIVE OVERDUE - EMAIL TO ADMIN
========================================================= */

const sendLiveOverdueEmailToAdmin = async (live) => {
    const adminName = getAdminName(live);

    return await sendSocialCalendarLiveEmail({
        to:
            live?.createdBy?.email ||
            process.env.SOCIAL_CALENDAR_ADMIN_EMAIL,

        subject:
            "Social Media Live Overdue - Hello Ekara",

        title: "Social Media Live Overdue",

        greeting: `Hello ${adminName},`,

        message:
            `The social media live activity assigned to ${getEmployeeName(live)} has passed its scheduled date and is still pending.`,

        details: getLiveDetailsRows(live),

        footerMessage:
            "Please review the overdue activity from the admin dashboard.",
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    // Admin -> Employee
    sendLiveCreatedEmailToEmployee,
    sendLiveUpdatedEmailToEmployee,
    sendLiveCancelledEmailToEmployee,

    // Employee -> Admin
    sendEmployeeLiveCreatedEmailToAdmin,
    sendEmployeeLiveUpdatedEmailToAdmin,

    // Status workflow -> Admin
    sendLiveStatusUpdatedEmailToAdmin,
    sendLiveCompletedEmailToAdmin,

    // Overdue
    sendLiveOverdueEmailToEmployee,
    sendLiveOverdueEmailToAdmin,
};
