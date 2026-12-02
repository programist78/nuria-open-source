import { SubscriptionEventType } from '../../generated/graphql';
import notificationsManager from '../../managers/tg/notifications/NotificationsManager';
import notificationsService from '../../services/NotificationsService';
import subscriptionService from '../../services/SubscriptionService';
import { NotificationType } from '../../generated/graphql';
import mongoose from 'mongoose';

//unused
export const sendTrialEndReminders = async () => {
    try {
        const now = new Date();
        const twentyFourHoursFromNow = new Date(
            Date.now() + 24 * 60 * 60 * 1000
        );
        const subscriptions =
            await subscriptionService.getLatestSubscriptionsPerUserWithFilter({
                eventType: SubscriptionEventType.InitialPurchase,
                expirationAt: {
                    $gt: now,
                    $lt: twentyFourHoursFromNow,
                },
            });
        const subscriptionUserIds = subscriptions
            .map((subscription) => {
                try {
                    return new mongoose.Types.ObjectId(subscription.appUserId);
                } catch {
                    return null;
                }
            })
            .filter((id) => id !== null);
        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: {
                    $in: subscriptionUserIds,
                },
                'lastNotificationsSentAt.trialEndReminder': null,
            });

        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.TrialEndReminder,
                {},
                notification
            );
            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                trialEndReminder: new Date(),
            };
            await notification.save();
        }
    } catch (error) {
        console.error(error);
        throw error;
    }
};
