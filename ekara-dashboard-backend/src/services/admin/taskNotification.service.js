
"use strict";

const {
    sendHtmlMail,
} = require("../../helpers/mail.helper");
const { Op } = require("sequelize");

const {
    user,
} = require("../../database/models");
const logger = require("../../utils/winston.util");

/* ========================= Helpers ========================= */

// Escape HTML values to prevent HTML injection
const escapeHtml = (value = "") => {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
};

// Format task date
const formatTaskDate = (date) => {
    if (!date) {
        return "Not specified";
    }

    const dateValue = new Date(
        `${String(date).slice(0, 10)}T00:00:00`
    );

    if (Number.isNaN(dateValue.getTime())) {
        return "Not specified";
    }

    return dateValue.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

/* ========================= New Task Email ========================= */

// Send new task email to all assigned employees
const sendNewTaskEmails = async (taskData) => {
    try {
        if (!taskData) {
            logger.warn(
                "New task email skipped: task data is missing."
            );
            return;
        }

        const assignments =
            taskData.assignments || [];

        // Get unique employees with valid email addresses
        const employees = [
            ...new Map(
                assignments
                    .map((assignment) => assignment.employee)
                    .filter(
                        (employee) =>
                            employee?.email &&
                            employee.email.trim()
                    )
                    .map((employee) => [
                        employee.email.trim().toLowerCase(),
                        employee,
                    ])
            ).values(),
        ];

        if (employees.length === 0) {
            logger.warn(
                `No valid employee email found for task ${taskData.task_code || taskData.uuid}`
            );
            return;
        }

        const taskTitle =
            escapeHtml(taskData.title || "New Task");

        const taskCode =
            escapeHtml(taskData.task_code || "Not specified");

        const description =
            escapeHtml(
                taskData.description ||
                "No description provided."
            );

        const clientName =
            escapeHtml(
                taskData.client?.name ||
                "Not specified"
            );

        const priority =
            escapeHtml(taskData.priority || "MEDIUM");

        const status =
            escapeHtml(taskData.status || "TODO");

        const startDate =
            formatTaskDate(taskData.start_date);

        const dueDate =
            formatTaskDate(taskData.due_date);

        // Send an individual email to each assigned employee
        const emailResults = await Promise.allSettled(
            employees.map((employee) => {
                const employeeName =
                    escapeHtml(
                        `${employee.first_name || ""} ${employee.last_name || ""}`.trim() ||
                        "Employee"
                    );

                const html = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8" />
                        <meta
                            name="viewport"
                            content="width=device-width, initial-scale=1.0"
                        />
                        <title>New Task Assigned</title>
                    </head>

                    <body style="margin:0; padding:0; background-color:#f4f5f9; font-family:Arial,sans-serif; color:#334155;">

                        <div style="max-width:600px; margin:30px auto; background:#ffffff; border-radius:12px; overflow:hidden;">

                            <!-- Header -->
                            <div style="background:#2E3192; padding:25px 30px; color:#ffffff;">
                                <h2 style="margin:0; font-size:22px;">
                                    New Task Assigned
                                </h2>

                                <p style="margin:8px 0 0; font-size:14px; color:#e0e7ff;">
                                    Hello Ekara Task Notification
                                </p>
                            </div>

                            <!-- Content -->
                            <div style="padding:30px;">

                                <p style="font-size:15px; line-height:1.6;">
                                    Hello <strong>${employeeName}</strong>,
                                </p>

                                <p style="font-size:14px; line-height:1.7; color:#475569;">
                                    A new task has been assigned to you.
                                    Please review the task details below.
                                </p>

                                <!-- Task Details -->
                                <div style="margin-top:25px; padding:20px; background:#f8f8ff; border:1px solid #e0e7ff; border-radius:10px;">

                                    <p style="margin:0 0 8px; font-size:12px; color:#64748b;">
                                        TASK CODE
                                    </p>

                                    <p style="margin:0 0 20px; font-size:15px; font-weight:bold; color:#2E3192;">
                                        ${taskCode}
                                    </p>

                                    <p style="margin:0 0 8px; font-size:12px; color:#64748b;">
                                        TASK TITLE
                                    </p>

                                    <h3 style="margin:0 0 20px; font-size:19px; color:#1e293b;">
                                        ${taskTitle}
                                    </h3>

                                    <p style="margin:0 0 8px; font-size:12px; color:#64748b;">
                                        DESCRIPTION
                                    </p>

                                    <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#475569; white-space:pre-wrap;">
                                        ${description}
                                    </p>

                                    <table style="width:100%; border-collapse:collapse; font-size:14px;">

                                        <tr>
                                            <td style="padding:10px 0; color:#64748b;">
                                                Client
                                            </td>
                                            <td style="padding:10px 0; text-align:right; font-weight:600;">
                                                ${clientName}
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="padding:10px 0; color:#64748b;">
                                                Priority
                                            </td>
                                            <td style="padding:10px 0; text-align:right; font-weight:600;">
                                                ${priority}
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="padding:10px 0; color:#64748b;">
                                                Status
                                            </td>
                                            <td style="padding:10px 0; text-align:right; font-weight:600;">
                                                ${status}
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="padding:10px 0; color:#64748b;">
                                                Start Date
                                            </td>
                                            <td style="padding:10px 0; text-align:right; font-weight:600;">
                                                ${startDate}
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="padding:10px 0; color:#64748b;">
                                                Due Date
                                            </td>
                                            <td style="padding:10px 0; text-align:right; font-weight:600;">
                                                ${dueDate}
                                            </td>
                                        </tr>

                                    </table>
                                </div>

                                <p style="margin-top:25px; font-size:14px; line-height:1.6; color:#475569;">
                                    Please log in to your Hello Ekara dashboard
                                    to view and manage your assigned task.
                                </p>

                                <p style="margin-top:25px; font-size:14px;">
                                    Regards,<br />
                                    <strong>Hello Ekara Team</strong>
                                </p>

                            </div>

                            <!-- Footer -->
                            <div style="padding:16px 25px; background:#f8fafc; text-align:center; font-size:12px; color:#94a3b8;">
                                This is an automated notification from Hello Ekara.
                                Please do not reply to this email.
                            </div>

                        </div>

                    </body>
                    </html>
                `;

                const text = `
                    Hello ${employee.first_name || "Employee"},

                    A new task has been assigned to you.

                    Task Code: ${taskData.task_code || "Not specified"}
                    Task Title: ${taskData.title || "New Task"}
                    Description: ${taskData.description || "No description provided."}
                    Client: ${taskData.client?.name || "Not specified"}
                    Priority: ${taskData.priority || "MEDIUM"}
                    Status: ${taskData.status || "TODO"}
                    Start Date: ${startDate}
                    Due Date: ${dueDate}

                    Please log in to your Hello Ekara dashboard to view your task.

                    Regards,
                    Hello Ekara Team
                `;

                return sendHtmlMail({
                    to: employee.email.trim(),
                    subject: `New Task Assigned: ${taskData.title || "New Task"}`,
                    html,
                    text,
                });
            })
        );

        // Log each email result separately
        emailResults.forEach((result, index) => {
            const employeeEmail =
                employees[index].email;

            if (result.status === "fulfilled") {
                logger.info(
                    `New task email sent successfully to ${employeeEmail} for task ${taskData.task_code}`
                );
            } else {
                logger.error(
                    `Failed to send new task email to ${employeeEmail} for task ${taskData.task_code}: ${result.reason?.message || result.reason}`
                );
            }
        });

    } catch (error) {
        // Email failure must not interrupt task creation
        logger.error(
            `New task email notification error: ${error.message}`
        );
    }
};



/* ========================= Overdue Reason Submitted Email ========================= */

/**
 * Send overdue reason submission email to all active admins.
 */
const sendOverdueReasonSubmittedEmails = async (
    taskData,
    assignment
) => {
    try {
        if (!taskData || !assignment) {
            logger.warn(
                "Overdue reason email skipped: task or assignment data is missing."
            );
            return;
        }

        // Fetch all active ADMIN and SUPER_ADMIN users.
        const admins = await user.findAll({
            where: {
                role: {
                    [Op.in]: ["ADMIN", "SUPER_ADMIN"],
                },
                status: "ACTIVE",
            },
            attributes: [
                "id",
                "first_name",
                "last_name",
                "email",
            ],
        });

        const recipients = [
            ...new Map(
                admins
                    .filter(
                        (admin) =>
                            admin.email &&
                            admin.email.trim()
                    )
                    .map((admin) => [
                        admin.email.trim().toLowerCase(),
                        admin,
                    ])
            ).values(),
        ];

        if (recipients.length === 0) {
            logger.warn(
                `No active admin email found for overdue reason submission: ${taskData.task_code || taskData.uuid}`
            );
            return;
        }

        const employee = assignment.employee;

        const employeeName =
            `${employee?.first_name || ""} ${employee?.last_name || ""}`.trim() ||
            "Employee";

        const taskTitle =
            taskData.title || "Task";

        const taskCode =
            taskData.task_code || "Not specified";

        const overdueReason =
            assignment.overdue_reason || "No reason provided.";

        const safeEmployeeName =
            escapeHtml(employeeName);

        const safeTaskTitle =
            escapeHtml(taskTitle);

        const safeTaskCode =
            escapeHtml(taskCode);

        const safeReason =
            escapeHtml(overdueReason);

        const submittedAt =
            assignment.overdue_reason_submitted_at
                ? new Date(
                    assignment.overdue_reason_submitted_at
                ).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                })
                : "Not specified";

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>Overdue Reason Submitted</title>
            </head>

            <body style="margin:0; padding:0; background-color:#f4f5f9; font-family:Arial,sans-serif; color:#334155;">

                <div style="max-width:600px; margin:30px auto; background:#ffffff; border-radius:12px; overflow:hidden;">

                    <div style="background:#2E3192; padding:25px 30px; color:#ffffff;">
                        <h2 style="margin:0; font-size:22px;">
                            Overdue Reason Submitted
                        </h2>

                        <p style="margin:8px 0 0; font-size:14px; color:#e0e7ff;">
                            Hello Ekara Task Notification
                        </p>
                    </div>

                    <div style="padding:30px;">

                        <p style="font-size:15px; line-height:1.6;">
                            Hello Admin,
                        </p>

                        <p style="font-size:14px; line-height:1.7; color:#475569;">
                            <strong>${safeEmployeeName}</strong>
                            has submitted an overdue reason for an assigned task.
                            Please review the submission from your admin dashboard.
                        </p>

                        <div style="margin-top:25px; padding:20px; background:#f8f8ff; border:1px solid #e0e7ff; border-radius:10px;">

                            <p style="margin:0 0 8px; font-size:12px; color:#64748b;">
                                TASK CODE
                            </p>

                            <p style="margin:0 0 20px; font-size:15px; font-weight:bold; color:#2E3192;">
                                ${safeTaskCode}
                            </p>

                            <p style="margin:0 0 8px; font-size:12px; color:#64748b;">
                                TASK TITLE
                            </p>

                            <h3 style="margin:0 0 20px; font-size:19px; color:#1e293b;">
                                ${safeTaskTitle}
                            </h3>

                            <p style="margin:0 0 8px; font-size:12px; color:#64748b;">
                                EMPLOYEE
                            </p>

                            <p style="margin:0 0 20px; font-size:14px; font-weight:600; color:#1e293b;">
                                ${safeEmployeeName}
                            </p>

                            <p style="margin:0 0 8px; font-size:12px; color:#64748b;">
                                OVERDUE REASON
                            </p>

                            <div style="padding:15px; background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; font-size:14px; line-height:1.7; color:#475569; white-space:pre-wrap; overflow-wrap:anywhere;">
                                ${safeReason}
                            </div>

                            <p style="margin:20px 0 0; font-size:12px; color:#64748b;">
                                SUBMITTED AT
                            </p>

                            <p style="margin:6px 0 0; font-size:14px; font-weight:600; color:#1e293b;">
                                ${escapeHtml(submittedAt)}
                            </p>

                        </div>

                        <p style="margin-top:25px; font-size:14px; line-height:1.6; color:#475569;">
                            Please log in to your Hello Ekara admin dashboard
                            to review the employee's overdue reason.
                        </p>

                        <p style="margin-top:25px; font-size:14px;">
                            Regards,<br />
                            <strong>Hello Ekara Team</strong>
                        </p>

                    </div>

                    <div style="padding:16px 25px; background:#f8fafc; text-align:center; font-size:12px; color:#94a3b8;">
                        This is an automated notification from Hello Ekara.
                        Please do not reply to this email.
                    </div>

                </div>

            </body>
            </html>
        `;

        const text = `
Hello Admin,

${employeeName} has submitted an overdue reason for a task.

Task Code: ${taskCode}
Task Title: ${taskTitle}
Employee: ${employeeName}

Overdue Reason:
${overdueReason}

Submitted At: ${submittedAt}

Please log in to your Hello Ekara admin dashboard to review the submission.

Regards,
Hello Ekara Team
        `;

        const emailResults = await Promise.allSettled(
            recipients.map((admin) =>
                sendHtmlMail({
                    to: admin.email.trim(),
                    subject: `Overdue Reason Submitted: ${taskTitle}`,
                    html,
                    text,
                })
            )
        );

        emailResults.forEach((result, index) => {
            const adminEmail = recipients[index].email;

            if (result.status === "fulfilled") {
                logger.info(
                    `Overdue reason email sent successfully to ${adminEmail} for task ${taskCode}`
                );
            } else {
                logger.error(
                    `Failed to send overdue reason email to ${adminEmail} for task ${taskCode}: ${result.reason?.message || result.reason}`
                );
            }
        });

    } catch (error) {
        // Email failure must not interrupt overdue reason submission.
        logger.error(
            `Overdue reason email notification error: ${error.message}`
        );
    }
};


/* ========================= Exports ========================= */

module.exports = {
    sendNewTaskEmails,
    sendOverdueReasonSubmittedEmails,
};
