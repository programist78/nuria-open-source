import notificationsManager from '../../managers/tg/notifications/NotificationsManager';
import notificationsService from '../../services/NotificationsService';
import scannedFoodService from '../../services/ScannedFoodService';
import { NotificationType } from '../../generated/graphql';

export const sendLogFoodReminders = async () => {
    try {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const filter = {
            $or: [
                {
                    'lastNotificationsSentAt.logFoodReminder': {
                        $lte: twentyFourHoursAgo,
                    },
                },
                {
                    'lastNotificationsSentAt.logFoodReminder': null,
                },
            ],
        };
        const notifications =
            await notificationsService.getActiveNotificationsWithFilter(filter);
        for (const notification of notifications) {
            const scannedFoods =
                await scannedFoodService.getScannedFoodsByDateRange(
                    notification.userId.toString(),
                    twentyFourHoursAgo,
                    new Date()
                );
            if (scannedFoods.length === 0) {
                await notificationsManager.sendNotification(
                    NotificationType.LogFoodReminder,
                    {},
                    notification
                );
                notification.lastNotificationsSentAt = {
                    ...notification.lastNotificationsSentAt,
                    logFoodReminder: new Date(),
                };
                await notification.save();
            }
        }
    } catch (error) {
        console.error(error);
        throw error;
    }
};
