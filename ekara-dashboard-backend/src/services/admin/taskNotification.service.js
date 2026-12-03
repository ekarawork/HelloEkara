
"use strict";

const {
    sendHtmlMail,
} = require("../../helpers/mail.helper");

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

/* ========================= Exports ========================= */

module.exports = {
    sendNewTaskEmails,
};
