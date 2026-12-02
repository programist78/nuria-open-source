import notificationsManager from '../../managers/tg/notifications/NotificationsManager';
import notificationsService from '../../services/NotificationsService';
import { NotificationType } from '../../generated/graphql';

export const sendUpdateWeightReminders = async () => {
    try {
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const filter = {
            $or: [
                {
                    'lastNotificationsSentAt.updateWeightReminder': {
                        $lt: monthAgo,
                    },
                },
                {
                    'lastNotificationsSentAt.updateWeightReminder': null,
                },
            ],
            createdAt: {
                $lt: monthAgo,
            },
        };

        const notifications =
            await notificationsService.getActiveNotificationsWithFilter(filter);

        for (const notification of notifications) {
            await notificationsManager.sendNotificationByUserId(
                NotificationType.UpdateWeightReminder,
                {},
                notification.userId.toString()
            );
            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                updateWeightReminder: new Date(),
            };
            await notification.save();
        }
    } catch (error) {
        console.error(error);
        throw error;
    }
};
