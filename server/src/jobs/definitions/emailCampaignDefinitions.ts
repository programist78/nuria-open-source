import Agenda from 'agenda';
import {
    sendWelcomeEmails,
    sendFirstDayFollowupEmails,
    sendValueAndTipsEmails,
    sendProgressCheckEmails,
    sendWeeklySummaryEmails,
} from '../../utils/email/sendNewUserEmails';
import {
    sendGentleReminderEmails,
    sendGoalFocusedMotivationEmails,
    sendLastPersonalTouchEmails,
} from '../../utils/email/sendReEngagementEmails';

const emailCampaignDefinitions = (agenda: Agenda) => {
    // ============================================
    // CAMPAIGN #1: NEW USER ONBOARDING
    // ============================================

    /**
     * Send Welcome emails (Day 0)
     * Runs every hour to catch new registrations
     */
    agenda.define('sendWelcomeEmails', async () => {
        // try {
        //     await sendWelcomeEmails();
        // } catch (err) {
        //     console.error('Error in sendWelcomeEmails job:', err);
        // }
    });

    /**
     * Send First Day Follow-up emails (Day 1)
     * Runs daily at 10:00 AM
     */
    agenda.define('sendFirstDayFollowupEmails', async () => {
        // try {
        //     await sendFirstDayFollowupEmails();
        // } catch (err) {
        //     console.error('Error in sendFirstDayFollowupEmails job:', err);
        // }
    });

    /**
     * Send Value & Tips emails (Day 3)
     * Runs daily at 10:00 AM
     */
    agenda.define('sendValueAndTipsEmails', async () => {
        // try {
        //     await sendValueAndTipsEmails();
        // } catch (err) {
        //     console.error('Error in sendValueAndTipsEmails job:', err);
        // }
    });

    /**
     * Send Progress Check emails (Day 5)
     * Runs daily at 10:00 AM
     */
    agenda.define('sendProgressCheckEmails', async () => {
        // try {
        //     await sendProgressCheckEmails();
        // } catch (err) {
        //     console.error('Error in sendProgressCheckEmails job:', err);
        // }
    });

    /**
     * Send Weekly Summary emails (Day 7)
     * Runs daily at 9:00 AM
     */
    agenda.define('sendWeeklySummaryEmails', async () => {
        // try {
        //     await sendWeeklySummaryEmails();
        // } catch (err) {
        //     console.error('Error in sendWeeklySummaryEmails job:', err);
        // }
    });

    // ============================================
    // CAMPAIGN #2: RE-ENGAGEMENT
    // ============================================

    /**
     * Send Gentle Reminder emails (Day 14 inactive)
     * Runs daily at 10:00 AM
     */
    agenda.define('sendGentleReminderEmails', async () => {
        // try {
        //     await sendGentleReminderEmails();
        // } catch (err) {
        //     console.error('Error in sendGentleReminderEmails job:', err);
        // }
    });

    /**
     * Send Goal-Focused Motivation emails (Day 21 inactive)
     * Runs daily at 11:00 AM
     */
    agenda.define('sendGoalFocusedMotivationEmails', async () => {
        // try {
        //     await sendGoalFocusedMotivationEmails();
        // } catch (err) {
        //     console.error('Error in sendGoalFocusedMotivationEmails job:', err);
        // }
    });

    /**
     * Send Last Personal Touch emails (Day 30 inactive)
     * Runs daily at 10:00 AM
     */
    agenda.define('sendLastPersonalTouchEmails', async () => {
        // try {
        //     await sendLastPersonalTouchEmails();
        // } catch (err) {
        //     console.error('Error in sendLastPersonalTouchEmails job:', err);
        // }
    });
};

export default emailCampaignDefinitions;
