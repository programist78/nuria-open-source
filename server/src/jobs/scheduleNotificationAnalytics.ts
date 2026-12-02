import Agenda from 'agenda';

/**
 * Schedule notification marketing analytics tracking jobs
 * @param agenda Agenda instance
 */
export async function scheduleNotificationAnalytics(agenda: Agenda): Promise<void> {
    try {
        await agenda.start();

        // Track notification conversions daily at 1:00 AM
        // Checks notifications sent 24-48h ago for trial purchases
        await agenda.every('0 1 * * *', 'trackNotificationConversions');

        console.log('✅ Notification analytics jobs scheduled successfully');
    } catch (error) {
        console.error('❌ Error scheduling notification analytics jobs:', error);
    }
}
