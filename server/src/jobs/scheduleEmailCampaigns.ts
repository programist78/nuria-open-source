import agenda from './index';

/**
 * Schedule all email campaign jobs
 * Call this function once on server startup
 */
export async function scheduleEmailCampaigns(): Promise<void> {
    try {
        await agenda.start();

        // ============================================
        // CAMPAIGN #1: NEW USER ONBOARDING
        // ============================================

        // Welcome emails - runs every hour to catch new registrations quickly
        await agenda.every('1 hour', 'sendWelcomeEmails');

        // First Day Follow-up - runs daily at 10:00 AM
        await agenda.every('0 10 * * *', 'sendFirstDayFollowupEmails');

        // Value & Tips - runs daily at 10:00 AM
        await agenda.every('0 10 * * *', 'sendValueAndTipsEmails');

        // Progress Check - runs daily at 10:00 AM
        await agenda.every('0 10 * * *', 'sendProgressCheckEmails');

        // Weekly Summary - runs daily at 9:00 AM
        await agenda.every('0 9 * * *', 'sendWeeklySummaryEmails');

        // ============================================
        // CAMPAIGN #2: RE-ENGAGEMENT
        // ============================================

        // Gentle Reminder - runs daily at 10:00 AM
        // await agenda.every('0 10 * * *', 'sendGentleReminderEmails');

        // // Goal-Focused Motivation - runs daily at 11:00 AM
        // await agenda.every('0 11 * * *', 'sendGoalFocusedMotivationEmails');

        // // Last Personal Touch - runs daily at 10:00 AM
        // await agenda.every('0 10 * * *', 'sendLastPersonalTouchEmails');

        // console.log('✅ Email campaign jobs scheduled successfully');
    } catch (error) {
        console.error('❌ Error scheduling email campaign jobs:', error);
    }
}

/**
 * Stop all scheduled jobs (useful for testing or graceful shutdown)
 */
export async function stopEmailCampaigns(): Promise<void> {
    await agenda.stop();
    console.log('Email campaign jobs stopped');
}
