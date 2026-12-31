// admin controller
const authController = require('./admin/auth.controller');
const adminClientController = require('./admin/client.controller');
const adminClientPerformanceController = require("./admin/clientPerformance.controller");
const adminPaymentController = require("./admin/payment.controller");
const adminPaymentReminderLogController = require("./admin/paymentReminderLog.controller");
const adminNotificationController = require("./admin/notification.controller");
const adminSocialCalendarController = require("./admin/socialCalendar.controller");
const settingsController = require("./admin/settings.controller");
const exportController = require("./admin/export.controller");
const adminEmployeeController = require("./admin/employee.controller");
const adminTaskController = require("./admin/task.controller");
const adminTaskMessageController = require("./admin/task.message.controller");
const adminTaskAttachmentController = require("./admin/task.attachment.controller");
const adminDashboardController = require("./admin/dashboard.controller");
const clientPortalController = require("./admin/clientPortal.controller");
const clientDeleteOtpController = require("./admin/clientDeleteOtp.controller");
const employeeDeleteOtpController = require("./admin/employeeDeleteOtp.controller");
const adminTeamController = require("./admin/team.controller");
const adminEmployeeTaskController = require("./admin/employeeTask.controller");
const adminEmployeePerformanceController = require("./admin/employeePerformance.controller");
const adminSocialCalendarLiveController = require("./admin/socialCalendarLive.controller");
const adminAttendanceController = require("./admin/attendance.controller");
const adminMonthlyFacebookReviewController = require("./admin/MonthlyFacebookReview.controller");
const adminShootScheduleController = require("./admin/adminShootSchedule.controller");


// client controller
const clientmetaadsPerformanceController = require("./client/metaadsPerformance.controller");
const clientGoogleAdsPerformanceController = require("./client/googleadsPerformance.controller");
const clientLeadsController = require("./client/leads.controller");
const clientPaymentsController = require("./client/payments.controller");
const clientSocialCalendarController = require("./client/socialCalendar.controller");
const clientDashboardController = require("./client/dashboard.controller");
const clientSettingsController = require("./client/settings.controller");
const clientNotificationController = require("./client/notification.controller");
const clientMonthlyFacebookReviewController = require("./client/clientMonthlyFacebookReview.controller");
const clientShootScheduleController = require("./client/shootSchedule.controller");

// employee controller
const employeeSettingsController = require("./employee/settings.controller");
const employeeTaskController = require("./employee/task.controller");
const employeeTaskMessageController = require("./employee/task-message.controller");
const employeeTaskAttachmentController = require("./employee/task-attachment.controller");
const employeeDashboardController = require("./employee/dashboard.controller");
const employeeMyTaskController = require("./employee/employeeTask.controller");
const employeePerformanceController = require("./employee/employeePerformance.controller");
const employeeSocialCalendarLiveController = require("./employee/socialCalendarLive.controller");
const employeeNotificationController = require("./employee/notification.controller");
const employeeLeaveController = require("./employee/employeeLeave.controller");
const employeeAttendanceController = require("./employee/attendance.controller");
const employeeShootScheduleController = require("./employee/shootSchedule.controller");

// data entry controller
const dataEntrySettingsController = require("./dataEntry/settings.controller");
const dataEntryDashboardController = require("./dataEntry/dashboard.controller");
const sharedNoteController = require("./common/sharedNoteController");

module.exports = {

    // admin controller
    authController:require('./admin/auth.controller'),
    adminClientController:require('./admin/client.controller'),
    adminClientPerformanceController:require('./admin/clientPerformance.controller'),
    adminPaymentController:require('./admin/payment.controller'),
    adminPaymentReminderLogController:require('./admin/paymentReminderLog.controller'),
    adminNotificationController:require('./admin/notification.controller'),
    adminSocialCalendarController:require('./admin/socialCalendar.controller'),
    settingsController:require('./admin/settings.controller'),
    exportController:require('./admin/export.controller'),
    adminEmployeeController:require('./admin/employee.controller'),
    adminTaskController:require('./admin/task.controller'),
    adminTaskMessageController:require('./admin/task.message.controller'),
    adminTaskAttachmentController:require('./admin/task.attachment.controller'),
    adminDashboardController:require('./admin/dashboard.controller'),
    clientPortalController:require('./admin/clientPortal.controller'),
    clientDeleteOtpController: require("./admin/clientDeleteOtp.controller"),
    employeeDeleteOtpController:require("./admin/employeeDeleteOtp.controller"),
    adminTeamController:require("./admin/team.controller"),
    adminEmployeeTaskController:require("./admin/employeeTask.controller"),
    adminEmployeePerformanceController:require("./admin/employeePerformance.controller"),
    adminSocialCalendarLiveController:require("./admin/socialCalendarLive.controller"),
    adminAttendanceController:require("./admin/attendance.controller"),
    adminMonthlyFacebookReviewController:require("./admin/MonthlyFacebookReview.controller"),
    adminShootScheduleController:require("./admin/adminShootSchedule.controller"),

    // client controller
    clientmetaadsPerformanceController:require('./client/metaadsPerformance.controller'),
    clientGoogleAdsPerformanceController:require('./client/googleadsPerformance.controller'),
    clientLeadsController:require('./client/leads.controller'),
    clientPaymentsController:require('./client/payments.controller'),
    clientSocialCalendarController:require('./client/socialCalendar.controller'),
    clientDashboardController:require('./client/dashboard.controller'),
    clientSettingsController:require('./client/settings.controller'),
    clientNotificationController:require('./client/notification.controller'),
    clientMonthlyFacebookReviewController:require('./client/clientMonthlyFacebookReview.controller'),
    clientShootScheduleController:require('./client/shootSchedule.controller'),

    // employee controller
    employeeSettingsController:require('./employee/settings.controller'),
    employeeTaskController:require('./employee/task.controller'),
    employeeTaskMessageController:require('./employee/task-message.controller'),
    employeeTaskAttachmentController:require('./employee/task-attachment.controller'),
    employeeDashboardController:require('./employee/dashboard.controller'),
    employeeMyTaskController:require('./employee/employeeTask.controller'),
    employeePerformanceController:require('./employee/employeePerformance.controller'),
    employeeSocialCalendarLiveController:require("./employee/socialCalendarLive.controller"),
    employeeNotificationController:require("./employee/notification.controller"),
    employeeLeaveController:require("./employee/employeeLeave.controller"),
    employeeAttendanceController:require("./employee/attendance.controller"),
    employeeShootScheduleController:require("./employee/shootSchedule.controller"),

    // data entry controller
    dataEntrySettingsController:require('./dataEntry/settings.controller'),
    dataEntryDashboardController:require('./dataEntry/dashboard.controller'),
    sharedNoteController:require('./common/sharedNoteController'),
};