import type Agenda from 'agenda';
import emailAnalyticsDefinitions from './emailAnalyticsDefinitions';
import notificationAnalyticsDefinitions from './notificationAnalyticsDefinitions';
import statisticDefinitions from './statisticDefinitions';

// Deployed databases can still contain these jobs. Keep their handlers inert.
const retiredCampaignJobs = [
    'sendUpdateWeightReminders',
    'sendLogFoodReminders',
    'sendDailyNotificationsWithTimezone',
    'sendWelcomeNotifications',
    'sendSubscriptionDiscountReminders',
    'sendFirstScanReminders',
    'sendConsistencyTips',
    'sendWeekCompleteNotifications',
    'sendGentleNudges',
    'sendGoalReminders',
    'sendLastTouchNotifications',
    'sendWelcomeEmails',
    'sendFirstDayFollowupEmails',
    'sendValueAndTipsEmails',
    'sendProgressCheckEmails',
    'sendWeeklySummaryEmails',
    'sendGentleReminderEmails',
    'sendGoalFocusedMotivationEmails',
    'sendLastPersonalTouchEmails',
];

export default function defineJobs(agenda: Agenda): void {
    statisticDefinitions(agenda);
    notificationAnalyticsDefinitions(agenda);
    emailAnalyticsDefinitions(agenda);

    for (const name of retiredCampaignJobs) {
        agenda.define(name, async () => {});
    }
}
