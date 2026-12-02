import Agenda from 'agenda';
import {
    sendWelcomeNotifications,
    sendSubscriptionDiscountReminders,
    sendFirstScanReminders,
    sendConsistencyTips,
    sendWeekCompleteNotifications,
} from '../../utils/notification/sendNewUserNotifications';
import {
    sendGentleNudges,
    sendGoalReminders,
    sendLastTouchNotifications,
} from '../../utils/notification/sendReEngagementNotifications';

const notificationCampaignDefinitions = (agenda: Agenda) => {
    // Campaign #1: NEW USER ONBOARDING

    agenda.define('sendWelcomeNotifications', async () => {
        // try {
        //     await sendWelcomeNotifications();
        // } catch (err) {
        //     console.error('sendWelcomeNotifications error:', err);
        // }
    });

    agenda.define('sendSubscriptionDiscountReminders', async () => {
        // try {
        //     await sendSubscriptionDiscountReminders();
        // } catch (err) {
        //     console.error('sendSubscriptionDiscountReminders error:', err);
        // }
    });

    agenda.define('sendFirstScanReminders', async () => {
        // try {
        //     await sendFirstScanReminders();
        // } catch (err) {
        //     console.error('sendFirstScanReminders error:', err);
        // }
    });

    agenda.define('sendConsistencyTips', async () => {
        // try {
        //     await sendConsistencyTips();
        // } catch (err) {
        //     console.error('sendConsistencyTips error:', err);
        // }
    });

    agenda.define('sendWeekCompleteNotifications', async () => {
        // try {
        //     await sendWeekCompleteNotifications();
        // } catch (err) {
        //     console.error('sendWeekCompleteNotifications error:', err);
        // }
    });

    // Campaign #2: RE-ENGAGEMENT

    agenda.define('sendGentleNudges', async () => {
        // try {
        //     await sendGentleNudges();
        // } catch (err) {
        //     console.error('sendGentleNudges error:', err);
        // }
    });

    agenda.define('sendGoalReminders', async () => {
        // try {
        //     await sendGoalReminders();
        // } catch (err) {
        //     console.error('sendGoalReminders error:', err);
        // }
    });

    agenda.define('sendLastTouchNotifications', async () => {
        // try {
        //     await sendLastTouchNotifications();
        // } catch (err) {
        //     console.error('sendLastTouchNotifications error:', err);
        // }
    });
};

export default notificationCampaignDefinitions;
