import Agenda from 'agenda';
import notificationMarketingStatService from '../../services/NotificationMarketingStatService';

const notificationAnalyticsDefinitions = (agenda: Agenda) => {
    /**
     * Track notification conversions daily
     * Checks notifications sent 24-48h ago for trial purchases
     */
    agenda.define('trackNotificationConversions', async () => {
        try {
            await notificationMarketingStatService.trackNotificationConversions();
        } catch (err) {
            console.error('trackNotificationConversions error:', err);
        }
    });
};

export default notificationAnalyticsDefinitions;
