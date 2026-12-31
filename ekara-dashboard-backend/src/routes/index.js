const express = require("express");
const router = express.Router();

// admin routes
const adminRoutes = require("./api/v1/admin/auth.routes");
const adminClientRoutes = require("./api/v1/admin/client.routes");
const adminPerformanceRoutes = require("./api/v1/admin/clientPerformance.routes");
const adminPaymentRoutes = require("./api/v1/admin/payment.routes");
const adminPaymentReminderLogRoutes = require("./api/v1/admin/paymentReminderLog.routes");
const adminNotificationRoutes = require("./api/v1/admin/notification.route");
const adminSocialCalendarRoutes = require("./api/v1/admin/socialCalendar.route");
const settingsRoutes = require("./api/v1/admin/settings.route");
const exportRoutes = require("./api/v1/admin/export.route");
const adminEmployeeRoutes = require("./api/v1/admin/employee.routes");
const adminTaskRoutes = require("./api/v1/admin/task.route");
const adminTaskMessageRoutes = require("./api/v1/admin/task.message.route");
const taskAttachmentRoutes = require("./api/v1/admin/task.attachment.route");
const adminDashboardRoutes = require("./api/v1/admin/dashboard.routes");
const clientPortalRoutes = require("./api/v1/admin/clientPortal.route");
const adminTeamRoutes = require("./api/v1/admin/team.routes");
const adminEmployeeTaskRoutes = require("./api/v1/admin/employeeTask.routes");
const adminEmployeePerformanceRoutes = require("./api/v1/admin/employeePerformance.routes");
const adminSocialCalendarLiveRoutes = require("./api/v1/admin/socialCalendarLive.routes");
const adminAttendanceRoutes = require("./api/v1/admin/attendance.routes");
const adminMonthlyFacebookReviewRoutes = require("./api/v1/admin/MonthlyFacebookReview.routes");
const adminShootScheduleRoutes = require('./api/v1/admin/adminShootSchedule.routes');

// client routes
const clientmetaadsPerformanceRoutes = require("./api/v1/client/metaadsPerformance.route");
const clientGoogleAdsPerformanceRoutes = require("./api/v1/client/googleadsPerformance.route");
const clientleadsRoutes = require("./api/v1/client/leads.route");
const clientPaymentRoutes = require("./api/v1/client/payments.route");
const clientSocialCalendarRoutes = require("./api/v1/client/socialCalendar.route");
const clientDashboardRoutes = require("./api/v1/client/dashboard.route");
const clientSettingRoutes = require("./api/v1/client/settings.routes");
const clientNotificationRoutes = require("./api/v1/client/notification.routes");
const clientFacebookReviewRoutes = require("./api/v1/client/clientMonthlyFacebookReview.route");
const clientShootScheduleRoutes = require("./api/v1/client/shootSchedule.routes");

// employee routes
const employeeSettingRoutes = require("./api/v1/employee/settings.routes");
const employeeTaskRoutes = require("./api/v1/employee/task.routes");
const employeeTaskMessageRoutes = require("./api/v1/employee/task-message.routes");
const employeeTaskAttachmentRoutes = require("./api/v1/employee/task-attachment.routes");
const employeeDashboardRoutes = require("./api/v1/employee/dashboard.routes");
const employeeMyTaskRoutes = require("./api/v1/employee/employeeTask.router");
const employeePerformanceRoutes = require("./api/v1/employee/employeePerformance.routes");
const employeeSocialCalendarLiveRoutes = require("./api/v1/employee/socialCalendarLive.routes");
const employeeNotificationRoutes = require("./api/v1/employee/notification.routes");
const employeeLeaveRoutes = require("./api/v1/employee/employeeLeave.routes");
const employeeAttendanceRoutes = require("./api/v1/employee/attendance.routes");
const employeeShootScheduleRoutes = require("./api/v1/employee/shootSchedule.routes");

// data entry routes
const dataEntryPerformanceRoutes = require("./api/v1/dataEntry/performance.routes");
const dataEntrySettingRoutes = require("./api/v1/dataEntry/settings.routes");
const dataEntryDashboardRoutes = require("./api/v1/dataEntry/dashboard.routes");

// common routes
const commonWelcomeRoutes = require("./api/v1/common/welcome.routes");
const sharedNoteRoutes = require("./api/v1/common/sharedNoteRoutes");

// admin routes
router.use("/admin/auth", adminRoutes);
router.use("/admin/client", adminClientRoutes);
router.use("/admin/client-performance", adminPerformanceRoutes);
router.use("/admin/payments", adminPaymentRoutes);
router.use("/admin/payment-reminder-log", adminPaymentReminderLogRoutes);
router.use("/admin/notifications",adminNotificationRoutes);
router.use("/admin/social-calendar", adminSocialCalendarRoutes);
router.use("/settings", settingsRoutes);
router.use("/admin/export", exportRoutes);
router.use("/admin/employee", adminEmployeeRoutes);
router.use("/admin/task", adminTaskRoutes);
router.use("/admin/task", adminTaskMessageRoutes);
router.use("/admin/task", taskAttachmentRoutes);
router.use("/admin/dashboard", adminDashboardRoutes);
router.use("/admin/client-portal", clientPortalRoutes);
router.use("/admin/team", adminTeamRoutes);
router.use("/admin/employee-task", adminEmployeeTaskRoutes);
router.use("/admin/employee-performance", adminEmployeePerformanceRoutes);
router.use("/admin/social-calendar-lives", adminSocialCalendarLiveRoutes);
router.use("/admin/attendance", adminAttendanceRoutes);
router.use("/admin/monthly-facebook-reviews", adminMonthlyFacebookReviewRoutes);
router.use("/admin/client-shoot-schedules", adminShootScheduleRoutes);

// client routes
router.use("/client", clientmetaadsPerformanceRoutes);
router.use("/client", clientGoogleAdsPerformanceRoutes);
router.use("/client", clientleadsRoutes);
router.use("/client", clientPaymentRoutes);
router.use("/client", clientSocialCalendarRoutes);
router.use("/client", clientDashboardRoutes);
router.use("/client/settings", clientSettingRoutes);
router.use("/client/notifications", clientNotificationRoutes);
router.use("/client/monthly-facebook-review", clientFacebookReviewRoutes);
router.use("/client/shoot-schedules", clientShootScheduleRoutes);

// employee routes
router.use("/employee/settings", employeeSettingRoutes);
router.use("/employee/tasks", employeeTaskRoutes);
router.use("/employee", employeeTaskMessageRoutes);
router.use("/employee", employeeTaskAttachmentRoutes);
router.use("/employee/dashboard", employeeDashboardRoutes);
router.use("/employee/personal-tasks", employeeMyTaskRoutes);
router.use("/employee/performance", employeePerformanceRoutes);
router.use("/employee/social-calendar-lives", employeeSocialCalendarLiveRoutes);
router.use("/employee/notifications", employeeNotificationRoutes);
router.use("/employee/leaves", employeeLeaveRoutes);
router.use("/employee/attendance", employeeAttendanceRoutes);
router.use("/employee/shoot-schedules", employeeShootScheduleRoutes);

// data entry routes
router.use("/data-entry/performance", dataEntryPerformanceRoutes);
router.use("/data-entry/settings", dataEntrySettingRoutes);
router.use("/data-entry/dashboard", dataEntryDashboardRoutes);

// common routes
router.use("/common/welcome", commonWelcomeRoutes);
router.use("/common/shared-notes", sharedNoteRoutes);

module.exports = router;