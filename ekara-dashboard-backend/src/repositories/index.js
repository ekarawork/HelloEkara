// admin repository
const authRepository = require('./admin/auth.repository');
const sessionRepository = require('./admin/session.repository');
const loginLogRepository = require('./admin/loginLog.repository');
const adminClientRepository = require('./admin/client.repository');
const adminClientPerformanceRepository = require("./admin/clientPerformance.repository");
const adminPaymentRepository = require("./admin/payment.repository");
const adminPaymentReminderRepository = require("./admin/paymentReminder.repository");
const adminPaymentReminderLogRepository = require("./admin/paymentReminderLog.repository");
const adminNotificationRepository = require("./admin/notification.repository");
const adminSocialCalendarRepository = require("./admin/socialCalendar.repository");
const settingsRepository = require("./admin/settings.repository");
const adminExportRepository = require("./admin/export.repository");
const adminEmployeeRepository = require("./admin/employee.repository");
const adminTaskRepository = require("./admin/task.repository");
const adminTaskMessageRepository = require("./admin/task.message.repository");
const adminTaskAttachmentRepository = require("./admin/task.attachment.repository");
const adminDashboardRepository = require("./admin/dashboard.repository");
const clientPortalRepository = require("./admin/clientPortal.repository");
const adminTeamRepository = require("./admin/team.repository");
const adminEmployeeTaskRepository = require("./admin/employeeTask.repository");
const adminEmployeePerformanceRepository = require("./admin/employeePerformance.repository");
const adminSocialCalendarLiveRepository = require('./admin/socialCalendarLive.repository');
const adminClientSocialAccountRepository = require('./admin/clientSocialAccount.repository');
const adminAttendanceRepository = require('./admin/attendance.repository');
const monthlyFacebookReviewRepository = require('./admin/MonthlyFacebookReview.repository');
const adminShootScheduleRepository = require('./admin/adminShootSchedule.repository');

// client repository
const clientmetaadsPerformanceRepository = require("./client/metaadsPerformance.repository");
const clientGoogleAdsPerformanceRepository = require("./client/googleadsPerformance.repository");
const clientLeadsRepository = require("./client/leads.repository");
const clientPaymentsRepository = require("./client/payments.repository");
const clientSocialCalendarRepository = require("./client/socialCalendar.repository");
const clientDashboardRepository = require("./client/dashboard.repository");
const clientSettingsRepository = require("./client/settings.repository");
const clientNotificationRepository = require("./client/notification.repository");
const clientFacebookReviewRepository = require("./client/clientMonthlyFacebookReview.repository");
const clientShootScheduleRepository = require("./client/shootSchedule.repository");

// employee repository
const employeeSettingsRepository = require("./employee/settings.repository");
const employeeTaskRepository = require("./employee/task.repository");
const employeeTaskMessageRepository = require("./employee/task-message.repository");
const employeeTaskAttachmentRepository = require("./employee/task-attachment.repository");
const employeeDashboardRepository = require("./employee/dashboard.repository");
const employeeMyTaskRepository = require("./employee/employeeTask.repository");
const employeePerformanceRepository = require("./admin/employeePerformance.repository");
const employeeSocialCalendarLiveRepository = require("./employee/socialCalendarLive.repository");
const employeeNotificationRepository = require("./employee/notification.repository");
const employeeLeaveRepository = require("./employee/employeeLeave.repository");
const employeeAttendanceRepository = require("./employee/attendance.repository");
const employeeShootScheduleRepository = require("./employee/shootSchedule.repository");

// data entry repository
const dataEntrySettingsRepository = require("./dataEntry/settings.repository");
const dataEntryDashboardRepository = require("./dataEntry/dashboard.repository");
const sharedNoteRepository = require("./common/sharedNoteRepository");

module.exports = {
    
    // admin repository
    authRepository:require('./admin/auth.repository'),
    sessionRepository:require('./admin/session.repository'),
    loginLogRepository:require('./admin/loginLog.repository'),
    adminClientRepository:require('./admin/client.repository'),
    adminClientPerformanceRepository:require('./admin/clientPerformance.repository'),
    adminPaymentRepository:require('./admin/payment.repository'),
    adminPaymentReminderRepository:require('./admin/paymentReminder.repository'),
    adminPaymentReminderLogRepository:require('./admin/paymentReminderLog.repository'),
    adminNotificationRepository:require('./admin/notification.repository'),
    adminSocialCalendarRepository:require('./admin/socialCalendar.repository'),
    settingsRepository:require('./admin/settings.repository'),
    adminExportRepository:require('./admin/export.repository'),
    adminEmployeeRepository:require('./admin/employee.repository'),
    adminTaskRepository:require('./admin/task.repository'),
    adminTaskMessageRepository:require('./admin/task.message.repository'),
    adminTaskAttachmentRepository:require('./admin/task.attachment.repository'),
    adminDashboardRepository:require('./admin/dashboard.repository'),
    clientPortalRepository:require('./admin/clientPortal.repository'),
    adminTeamRepository:require('./admin/team.repository'),
    adminEmployeeTaskRepository:require('./admin/employeeTask.repository'),
    adminEmployeePerformanceRepository:require('./admin/employeePerformance.repository'),
    adminSocialCalendarLiveRepository:require("./admin/socialCalendarLive.repository"),
    adminClientSocialAccountRepository:require("./admin/clientSocialAccount.repository"),
    adminAttendanceRepository:require("./admin/attendance.repository"),
    monthlyFacebookReviewRepository:require("./admin/MonthlyFacebookReview.repository"),
    adminShootScheduleRepository:require("./admin/adminShootSchedule.repository"),

    // client repository
    clientmetaadsPerformanceRepository:require('./client/metaadsPerformance.repository'),
    clientGoogleAdsPerformanceRepository:require('./client/googleadsPerformance.repository'),
    clientLeadsRepository:require('./client/leads.repository'),
    clientPaymentsRepository:require('./client/payments.repository'),
    clientSocialCalendarRepository:require('./client/socialCalendar.repository'),
    clientDashboardRepository:require('./client/dashboard.repository'),
    clientSettingsRepository:require('./client/settings.repository'),
    clientNotificationRepository:require('./client/notification.repository'),
    clientFacebookReviewRepository:require('./client/clientMonthlyFacebookReview.repository'),
    clientShootScheduleRepository:require('./client/shootSchedule.repository'),

    // employee repository
    employeeSettingsRepository:require('./employee/settings.repository'),
    employeeTaskRepository:require("./employee/task.repository"),
    employeeTaskMessageRepository:require("./employee/task-message.repository"),
    employeeTaskAttachmentRepository:require("./employee/task-attachment.repository"),
    employeeDashboardRepository:require("./employee/dashboard.repository"),
    employeeMyTaskRepository:require("./employee/employeeTask.repository"),
    employeePerformanceRepository:require("./employee/employeePerformance.repository"),
    employeeSocialCalendarLiveRepository:require("./employee/socialCalendarLive.repository"),
    employeeNotificationRepository:require("./employee/notification.repository"),
    employeeLeaveRepository:require("./employee/employeeLeave.repository"),
    employeeAttendanceRepository:require("./employee/attendance.repository"),
    employeeShootScheduleRepository:require("./employee/shootSchedule.repository"),

    // data entry repository
    dataEntrySettingsRepository:require("./dataEntry/settings.repository"),
    dataEntryDashboardRepository:require("./dataEntry/dashboard.repository"),
    sharedNoteRepository:require("./common/sharedNoteRepository"),

};