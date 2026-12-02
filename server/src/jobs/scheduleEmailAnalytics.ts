import { Agenda } from 'agenda';

/**
 * Schedule email analytics jobs
 */
export async function scheduleEmailAnalytics(agenda: Agenda): Promise<void> {
    try {
        // Track email conversions daily at 23:00
        await agenda.every('0 23 * * *', 'trackEmailConversions', {}, {
            timezone: 'Europe/Kiev',
        });

        console.log('✅ Email analytics jobs scheduled');
    } catch (error) {
        console.error('Error scheduling email analytics jobs:', error);
        throw error;
    }
}
