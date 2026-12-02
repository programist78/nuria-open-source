import agenda from './index';

/**
 * Schedule all notification marketing campaign jobs
 * Call this function once on server startup
 */
export async function scheduleNotificationCampaigns(): Promise<void> {
    try {
        await agenda.start();

        // ============================================
        // CAMPAIGN #1: NEW USER ONBOARDING
        // ============================================

        // Welcome notifications - runs daily at 12:00 PM
        // Target: users registered <24h ago, no subscription
        // await agenda.every('0 12 * * *', 'sendWelcomeNotifications');

        // Subscription Discount - runs daily at 12:00 PM
        // Target: users registered 24-48h ago, no subscription
        await agenda.every('0 12 * * *', 'sendSubscriptionDiscountReminders');

        // First Scan Reminder - runs daily at 12:00 PM
        // Target: users registered 3 days ago, no subscription
        await agenda.every('0 12 * * *', 'sendFirstScanReminders');

        // Consistency Tip - runs daily at 9:00 AM
        // Target: users registered 5 days ago, no subscription
        await agenda.every('0 9 * * *', 'sendConsistencyTips');

        // Week Complete - runs daily at 10:00 AM
        // Target: users registered 7 days ago, no subscription
        await agenda.every('0 10 * * *', 'sendWeekCompleteNotifications');

        // ============================================
        // CAMPAIGN #2: RE-ENGAGEMENT
        // ============================================

        // Gentle Nudge - runs daily at 11:00 AM
        // Target: users registered 7+ days ago, no subscription
        // await agenda.every('0 11 * * *', 'sendGentleNudges');

        // // Goal Reminder - runs daily at 10:00 AM
        // // Target: users registered 14+ days ago, no subscription
        // await agenda.every('0 10 * * *', 'sendGoalReminders');

        // // Last Touch - runs daily at 9:00 AM
        // // Target: users registered 21+ days ago, no subscription
        // await agenda.every('0 9 * * *', 'sendLastTouchNotifications');

        console.log('✅ Notification marketing campaign jobs scheduled successfully');
    } catch (error) {
        console.error('❌ Error scheduling notification marketing campaign jobs:', error);
    }
}

/**
 * Stop all scheduled jobs (useful for testing or graceful shutdown)
 */
export async function stopNotificationCampaigns(): Promise<void> {
    await agenda.stop();
    console.log('Notification marketing campaign jobs stopped');
}
