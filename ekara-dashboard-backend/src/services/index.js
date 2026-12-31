// admin service
const authService = require('./admin/auth.service');
const adminClientService = require('./admin/client.service');
const adminClientPerformanceService = require('./admin/clientPerformance.service');
const adminPaymentService = require("./admin/payment.service");
const adminPaymentReminderLogService = require("./admin/paymentReminderLog.service");
const adminNotificationService = require("./admin/notification.service");
const paymentReminderSchedulerService = require("./admin/paymentReminderScheduler.service");
const adminSocialCalendarService = require("./admin/socialCalendar.service");
const settingsService = require("./admin/settings.service");
const exportService = require("./admin/export.service");
const adminEmployeeService = require("./admin/employee.service");
const adminTaskService = require("./admin/task.service");
const adminTaskMessageService = require("./admin/task.message.service");
const adminTaskAttachmentService = require("./admin/task.attachment.service");
const adminDashboardService = require("./admin/dashboard.service");
const clientPortalService = require("./admin/clientPortal.service");
const clientDeleteOtpService = require("./admin/clientDeleteOtp.service");
const employeeDeleteOtpService = require("./admin/employeeDeleteOtp.service");
const adminTeamService = require("./admin/team.service");
const adminEmployeeTaskService = require("./admin/employeeTask.service");
const adminEmployeePerformanceService = require("./admin/employeePerformance.service");
const adminSocialCalendarLiveService = require("./admin/socialCalendarLive.service");
const adminAttendanceService = require("./admin/attendance.service");
const monthlyFacebookReviewService = require("./admin/MonthlyFacebookReview.service");
const adminShootScheduleService = require("./admin/adminShootSchedule.service");

// client service
const clientmetaadsPerformanceService = require("./client/metaadsPerformance.service");
const clientGoogleAdsPerformanceService = require("./client/googleadsPerformance.service");
const clientLeadsService = require("./client/leads.service");
const clientPaymentsService = require("./client/payments.service");
const clientSocialCalendarService = require("./client/socialCalendar.service");
const clientDashboardService = require("./client/dashboard.service");
const clientSettingsService = require("./client/settings.service");
const clientNotificationService = require("./client/notification.service");
const clientMonthlyFacebookReviewService = require("./client/clientMonthlyFacebookReview.service");
const clientShootScheduleService = require("./client/shootSchedule.service");

// employee service
const employeeSettingsService = require("./employee/settings.service");
const employeeTaskService = require("./employee/task.service");
const employeeTaskMessageService = require("./employee/task-message.service");
const employeeTaskAttachmentService = require("./employee/task-attachment.service");
const employeeDashboardService = require("./employee/dashboard.service");
const employeeMyTaskService = require("./employee/employeeTask.service");
const employeePerformanceService = require("./employee/employeePerformance.service");
const employeeSocialCalendarLiveService = require("./employee/socialCalendarLive.service");
const employeeNotificationService = require("./employee/notification.service");
const employeeLeaveService = require("./employee/employeeLeave.service");
const employeeAttendanceService = require("./employee/attendance.service");
const employeeShootScheduleService = require("./employee/shootSchedule.service");

// data entry service
const dataEntrySettingsService = require("./dataEntry/settings.service");
const dataEntryDashboardService = require("./dataEntry/dashboard.service");
const sharedNoteService = require("./common/sharedNoteService");

module.exports = {

    // admin service
    authService:require('./admin/auth.service'),
    adminClientService:require('./admin/client.service'),
    adminClientPerformanceService:require('./admin/clientPerformance.service'),
    adminPaymentService:require('./admin/payment.service'),
    adminPaymentReminderLogService:require('./admin/paymentReminderLog.service'),
    adminNotificationService:require('./admin/notification.service'),
    paymentReminderSchedulerService:require('./admin/paymentReminderScheduler.service'),
    adminSocialCalendarService:require('./admin/socialCalendar.service'),
    settingsService:require('./admin/settings.service'),
    exportService:require('./admin/export.service'),
    adminEmployeeService:require('./admin/employee.service'),
    adminTaskService:require('./admin/task.service'),
    adminTaskMessageService:require('./admin/task.message.service'),
    adminTaskAttachmentService:require('./admin/task.attachment.service'),
    adminDashboardService:require('./admin/dashboard.service'),
    clientPortalService:require('./admin/clientPortal.service'),
    clientDeleteOtpService: require("./admin/clientDeleteOtp.service"),
    employeeDeleteOtpService:require("./admin/employeeDeleteOtp.service"),
    adminTeamService:require("./admin/team.service"),
    adminEmployeeTaskService:require("./admin/employeeTask.service"),
    adminEmployeePerformanceService:require("./admin/employeePerformance.service"),
    adminSocialCalendarLiveService:require("./admin/socialCalendarLive.service"),
    adminAttendanceService:require("./admin/attendance.service"),
    monthlyFacebookReviewService:require("./admin/MonthlyFacebookReview.service"),
    adminShootScheduleService:require("./admin/adminShootSchedule.service"),

    // client service
    clientmetaadsPerformanceService:require('./client/metaadsPerformance.service'),
    clientGoogleAdsPerformanceService:require('./client/googleadsPerformance.service'),
    clientLeadsService:require('./client/leads.service'),
    clientPaymentsService:require('./client/payments.service'),
    clientSocialCalendarService:require('./client/socialCalendar.service'),
    clientDashboardService:require('./client/dashboard.service'),
    clientSettingsService:require('./client/settings.service'),
    clientNotificationService:require('./client/notification.service'),
    clientMonthlyFacebookReviewService:require('./client/clientMonthlyFacebookReview.service'),
    clientShootScheduleService:require("./client/shootSchedule.service"),

    // employee service
    employeeSettingsService:require('./employee/settings.service'),
    employeeTaskService: require("./employee/task.service"),
    employeeTaskMessageService: require("./employee/task-message.service"),
    employeeTaskAttachmentService: require("./employee/task-attachment.service"),
    employeeDashboardService:require("./employee/dashboard.service"),
    employeeMyTaskService:require("./employee/employeeTask.service"),
    employeePerformanceService:require("./employee/employeePerformance.service"),
    employeeSocialCalendarLiveService:require("./employee/socialCalendarLive.service"),
    employeeNotificationService:require("./employee/notification.service"),
    employeeLeaveService:require("./employee/employeeLeave.service"),
    employeeAttendanceService:require("./employee/attendance.service"),
    employeeShootScheduleService:require("./employee/shootSchedule.service"),

    // data entry service
    dataEntrySettingsService:require("./dataEntry/settings.service"),
    dataEntryDashboardService:require("./dataEntry/dashboard.service"),
    sharedNoteService:require("./common/sharedNoteService"),
};