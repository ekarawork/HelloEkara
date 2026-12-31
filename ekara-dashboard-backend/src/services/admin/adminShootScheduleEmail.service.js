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

// Format date without timezone conversion
const formatDate = (date) => {
    if (!date) {
        return "Not specified";
    }

    const datePart = String(date).split("T")[0];
    const parsedDate = new Date(`${datePart}T00:00:00Z`);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Not specified";
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(parsedDate);
};

// Format time
const formatTime = (time) => {
    if (!time) {
        return "Not specified";
    }

    const [hours, minutes] = String(time).split(":");

    const hour = Number(hours);
    const minute = Number(minutes);

    if (
        !Number.isInteger(hour) ||
        !Number.isInteger(minute) ||
        hour < 0 ||
        hour > 23 ||
        minute < 0 ||
        minute > 59
    ) {
        return "Not specified";
    }

    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${String(displayHour).padStart(2, "0")}:${String(
        minute
    ).padStart(2, "0")} ${period}`;
};

// Get client name
const getClientName = (schedule) => {
    return schedule?.client?.name || "Client";
};

// Get admin name
const getAdminName = (schedule) => {
    return (
        [
            schedule?.createdBy?.first_name,
            schedule?.createdBy?.last_name,
        ]
            .filter(Boolean)
            .join(" ") || "Admin"
    );
};

// Get admin email
const getAdminEmail = (schedule) => {
    return (
        schedule?.createdBy?.email ||
        process.env.SHOOT_SCHEDULE_ADMIN_EMAIL
    );
};

// Get employee name
const getEmployeeName = (schedule) => {
    const employee = schedule?.employee;

    if (!employee) {
        return "Not assigned";
    }

    return (
        employee.name ||
        [
            employee.first_name,
            employee.last_name,
        ]
            .filter(Boolean)
            .join(" ") ||
        "Not assigned"
    );
};

// Format status
const getStatusName = (status) => {
    if (!status) {
        return "Not specified";
    }

    return String(status)
        .charAt(0)
        .toUpperCase() +
        String(status).slice(1).toLowerCase();
};

/* =========================================================
   COMMON SHOOT SCHEDULE DETAILS
========================================================= */

const getScheduleDetails = (schedule) => {
    return [
        {
            label: "Client",
            value: getClientName(schedule),
        },
        {
            label: "Assigned Employee",
            value: getEmployeeName(schedule),
        },
        {
            label: "Start Date",
            value: formatDate(schedule?.start_date),
        },
        {
            label: "Start Time",
            value: formatTime(schedule?.start_time),
        },
        {
            label: "End Date",
            value: formatDate(schedule?.end_date),
        },
        {
            label: "End Time",
            value: formatTime(schedule?.end_time),
        },
        {
            label: "Notes",
            value: schedule?.notes || "No notes",
        },
        {
            label: "Status",
            value: getStatusName(schedule?.status),
        },
    ];
};

/* =========================================================
   COMMON EMAIL TEMPLATE
========================================================= */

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
                        vertical-align: top;
                    ">
                        ${escapeHtml(label)}
                    </td>

                    <td style="
                        padding: 10px 12px;
                        color: #292929;
                        font-size: 14px;
                        font-weight: 600;
                        border-bottom: 1px solid #eeeeee;
                        vertical-align: top;
                        white-space: pre-wrap;
                        word-break: break-word;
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
                                        Client Shoot Schedule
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

                                    <!-- Shoot Schedule Details -->
                                    <table
                                        width="100%"
                                        cellpadding="0"
                                        cellspacing="0"
                                        style="
                                            border: 1px solid #eeeeee;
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

/* =========================================================
   SEND COMMON EMAIL
========================================================= */

const sendShootScheduleEmail = async ({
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
            "Shoot schedule email recipient is missing."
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
   1. SHOOT SCHEDULE CREATED - EMAIL TO CLIENT
========================================================= */

const sendShootScheduleCreatedEmail = async (schedule) => {
    const clientName = getClientName(schedule);

    return await sendShootScheduleEmail({
        to: schedule?.client?.email,

        subject:
            "New Shoot Schedule Created - Hello Ekara",

        title:
            "New Shoot Schedule",

        greeting:
            `Hello ${clientName},`,

        message:
            "A new shoot schedule has been created for your account. Please log in to your Hello Ekara client portal to review the schedule and confirm your availability.",

        details: getScheduleDetails(schedule),

        footerMessage:
            "Please review the shoot schedule and confirm it from your client portal.",
    });
};

/* =========================================================
   2. SHOOT SCHEDULE CONFIRMED - EMAIL TO ADMIN
========================================================= */

const sendShootScheduleConfirmedEmailToAdmin = async (
    schedule
) => {
    const clientName = getClientName(schedule);
    const adminName = getAdminName(schedule);

    return await sendShootScheduleEmail({
        to: getAdminEmail(schedule),

        subject:
            "Client Confirmed Shoot Schedule - Hello Ekara",

        title:
            "Shoot Schedule Confirmed",

        greeting:
            `Hello ${adminName},`,

        message:
            `${clientName} has confirmed the shoot schedule. The schedule is now confirmed and the assigned team can proceed with the shoot preparations.`,

        details: getScheduleDetails(schedule),

        footerMessage:
            "Please check the admin dashboard for the latest shoot schedule details.",
    });
};

/* =========================================================
   3. SHOOT SCHEDULE DELAYED - EMAIL TO ADMIN
========================================================= */

const sendShootScheduleDelayedEmailToAdmin = async (
    schedule
) => {
    const clientName = getClientName(schedule);
    const adminName = getAdminName(schedule);

    return await sendShootScheduleEmail({
        to: getAdminEmail(schedule),

        subject:
            "Client Shoot Schedule Delayed - Hello Ekara",

        title:
            "Shoot Schedule Delayed",

        greeting:
            `Hello ${adminName},`,

        message:
            `The shoot schedule for ${clientName} has been marked as delayed. Please review the schedule and coordinate with the assigned team and client.`,

        details: getScheduleDetails(schedule),

        footerMessage:
            "Please review the delayed shoot schedule in the admin dashboard.",
    });
};

/* =========================================================
   4. SHOOT SCHEDULE COMPLETED - EMAIL TO ADMIN
========================================================= */

const sendShootScheduleCompletedEmailToAdmin = async (
    schedule
) => {
    const clientName = getClientName(schedule);
    const adminName = getAdminName(schedule);

    return await sendShootScheduleEmail({
        to: getAdminEmail(schedule),

        subject:
            "Client Shoot Schedule Completed - Hello Ekara",

        title:
            "Shoot Schedule Completed",

        greeting:
            `Hello ${adminName},`,

        message:
            `The shoot schedule for ${clientName} has been marked as completed.`,

        details: getScheduleDetails(schedule),

        footerMessage:
            "Please check the admin dashboard for the completed shoot schedule.",
    });
};

/* =========================================================
   5. SHOOT SCHEDULE CANCELLED - EMAIL TO ADMIN
========================================================= */

const sendShootScheduleCancelledEmailToAdmin = async (
    schedule
) => {
    const clientName = getClientName(schedule);
    const adminName = getAdminName(schedule);

    return await sendShootScheduleEmail({
        to: getAdminEmail(schedule),

        subject:
            "Client Cancelled Shoot Schedule - Hello Ekara",

        title:
            "Shoot Schedule Cancelled",

        greeting:
            `Hello ${adminName},`,

        message:
            `${clientName} has cancelled the shoot schedule. Please review the cancellation reason and coordinate with the client if required.`,

        details: [
            ...getScheduleDetails(schedule),

            {
                label: "Cancellation Reason",
                value:
                    schedule?.cancellation_reason ||
                    "Not specified",
            },
        ],

        footerMessage:
            "Please review the cancelled shoot schedule in the admin dashboard.",
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    sendShootScheduleCreatedEmail,

    sendShootScheduleConfirmedEmailToAdmin,

    sendShootScheduleDelayedEmailToAdmin,

    sendShootScheduleCompletedEmailToAdmin,

    sendShootScheduleCancelledEmailToAdmin,
};