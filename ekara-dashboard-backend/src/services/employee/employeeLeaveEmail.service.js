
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

    const parsedDate = new Date(
        `${String(date).slice(0, 10)}T00:00:00`
    );

    if (Number.isNaN(parsedDate.getTime())) {
        return String(date);
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: process.env.APP_TIMEZONE || "Asia/Kolkata",
    }).format(parsedDate);
};

// Get employee name
const getEmployeeName = (leave) => {
    return [
        leave?.employee?.first_name,
        leave?.employee?.last_name,
    ]
        .filter(Boolean)
        .join(" ") || "Employee";
};

// Get admin name
const getAdminName = (leave, action) => {
    const admin =
        action === "APPROVED"
            ? leave?.approvedBy
            : leave?.rejectedBy;

    return [
        admin?.first_name,
        admin?.last_name,
    ]
        .filter(Boolean)
        .join(" ") || "Admin";
};

// Format leave type
const getLeaveTypeName = (leaveType) => {
    if (!leaveType) {
        return "Leave";
    }

    return String(leaveType)
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

// Format duration
const getLeaveDuration = (leave) => {
    switch (leave?.duration_type) {
        case "FULL_DAY":
            return `${leave?.total_days || 1} day(s)`;

        case "HALF_DAY":
            return `Half Day - ${
                leave?.half_day_session === "FIRST_HALF"
                    ? "First Half"
                    : leave?.half_day_session === "SECOND_HALF"
                        ? "Second Half"
                        : "Not specified"
            }`;

        case "HOURLY":
            return `${leave?.hours || 0} hour(s)`;

        default:
            return "Not specified";
    }
};

// Format time
const formatTime = (time) => {
    if (!time) {
        return "Not specified";
    }

    const [hours, minutes] = String(time).split(":");

    if (hours === undefined || minutes === undefined) {
        return time;
    }

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: process.env.APP_TIMEZONE || "Asia/Kolkata",
    }).format(date);
};

// Get duration details
const getDurationDetails = (leave) => {
    if (leave?.duration_type === "HALF_DAY") {
        return [
            {
                label: "Half Day Session",
                value:
                    leave?.half_day_session === "FIRST_HALF"
                        ? "First Half"
                        : leave?.half_day_session === "SECOND_HALF"
                            ? "Second Half"
                            : "Not specified",
            },
        ];
    }

    if (leave?.duration_type === "HOURLY") {
        return [
            {
                label: "Start Time",
                value: formatTime(leave?.start_time),
            },
            {
                label: "End Time",
                value: formatTime(leave?.end_time),
            },
            {
                label: "Total Hours",
                value: `${leave?.hours || 0} hour(s)`,
            },
        ];
    }

    if (leave?.duration_type === "FULL_DAY") {
        return [
            {
                label: "Total Days",
                value: `${leave?.total_days || 1} day(s)`,
            },
        ];
    }

    return [];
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
                                        Employee Leave Management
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
const sendEmployeeLeaveEmail = async ({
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
            "Employee Leave email recipient is missing."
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

// Common leave details
const getLeaveDetailsRows = (leave) => {
    return [
        {
            label: "Employee",
            value: getEmployeeName(leave),
        },
        {
            label: "Employee Code",
            value: leave?.employee?.employee_code || "Not specified",
        },
        {
            label: "Leave Type",
            value: getLeaveTypeName(leave?.leave_type),
        },
        {
            label: "Duration",
            value: getLeaveDuration(leave),
        },
        {
            label: "Start Date",
            value: formatDate(leave?.start_date),
        },
        {
            label: "End Date",
            value: formatDate(leave?.end_date),
        },
        ...getDurationDetails(leave),
        {
            label: "Reason",
            value: leave?.reason || "Not specified",
        },
    ];
};

/* =========================================================
   1. LEAVE APPLIED - EMAIL TO ADMIN
========================================================= */

const sendLeaveAppliedEmailToAdmin = async (leave) => {
    const employeeName = getEmployeeName(leave);

    return await sendEmployeeLeaveEmail({
        to: process.env.EMPLOYEE_LEAVE_ADMIN_EMAIL,

        subject:
            "New Employee Leave Request - Hello Ekara",

        title: "New Employee Leave Request",

        greeting: "Hello Admin,",

        message:
            `${employeeName} has submitted a new leave request. Please review the request and approve or reject it from the admin dashboard.`,

        details: getLeaveDetailsRows(leave),

        footerMessage:
            "This leave request is currently pending approval. The leave will not be considered approved until an admin approves it.",
    });
};

/* =========================================================
   2. LEAVE APPROVED - EMAIL TO EMPLOYEE
========================================================= */

const sendLeaveApprovedEmailToEmployee = async (leave) => {
    const employeeName = getEmployeeName(leave);
    const adminName = getAdminName(leave, "APPROVED");

    return await sendEmployeeLeaveEmail({
        to: leave?.employee?.email,

        subject:
            "Your Leave Request Has Been Approved - Hello Ekara",

        title: "Leave Request Approved",

        greeting: `Hello ${employeeName},`,

        message:
            `Your leave request has been approved by ${adminName}. You can review the approved leave details below.`,

        details: [
            ...getLeaveDetailsRows(leave),
            {
                label: "Status",
                value: "APPROVED",
            },
            {
                label: "Approved By",
                value: adminName,
            },
        ],

        footerMessage:
            "Your leave has been officially approved. Please coordinate your work accordingly.",
    });
};

/* =========================================================
   3. LEAVE REJECTED - EMAIL TO EMPLOYEE
========================================================= */

const sendLeaveRejectedEmailToEmployee = async (leave) => {
    const employeeName = getEmployeeName(leave);
    const adminName = getAdminName(leave, "REJECTED");

    return await sendEmployeeLeaveEmail({
        to: leave?.employee?.email,

        subject:
            "Your Leave Request Has Been Rejected - Hello Ekara",

        title: "Leave Request Rejected",

        greeting: `Hello ${employeeName},`,

        message:
            `Your leave request has been rejected by ${adminName}. Please review the request details and the admin's remarks below.`,

        details: [
            ...getLeaveDetailsRows(leave),
            {
                label: "Status",
                value: "REJECTED",
            },
            {
                label: "Rejected By",
                value: adminName,
            },
            {
                label: "Admin Remarks",
                value: leave?.admin_remarks || "No remarks provided",
            },
        ],

        footerMessage:
            "Your leave request has not been approved. Please contact your admin if you need any clarification.",
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    sendLeaveAppliedEmailToAdmin,
    sendLeaveApprovedEmailToEmployee,
    sendLeaveRejectedEmailToEmployee,
};
