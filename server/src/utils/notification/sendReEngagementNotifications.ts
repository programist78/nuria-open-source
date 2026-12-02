import { NotificationType } from '../../generated/graphql';
import notificationsManager from '../../managers/tg/notifications/NotificationsManager';
import notificationsService from '../../services/NotificationsService';
import subscriptionService from '../../services/SubscriptionService';
import dailyLimitationsService from '../../services/DailyLimitationsService';
import { userService } from '../../services';
import notificationMarketingStatService from '../../services/NotificationMarketingStatService';

async function hasPaidAccess(userId: string): Promise<boolean> {
    const subscription = await subscriptionService.getSubscriptionByAppUserId(userId);
    if (subscription) {
        return true;
    }

    return dailyLimitationsService.hasAnyLimitationsByUserId(userId);
}

// Campaign #2: RE-ENGAGEMENT

/**
 * Send Gentle Nudge to users registered 7+ days ago
 * Runs daily at 11:00 AM
 */
export const sendGentleNudges = async () => {
    try {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

        const selectedUsers = await userService.getUsersWithFilter({
            createdAt: { $lt: sevenDaysAgo }, // Registered 7+ days ago
        });

        console.log('sendGentleNudges - selectedUsers:', selectedUsers.length);

        // Filter users WITHOUT paid access
        let userIdForNotifications: string[] = [];
        const userCreatedAtMap = new Map<string, Date>();
        for (const user of selectedUsers) {
            const hasAccess = await hasPaidAccess(user._id.toString());

            if (!hasAccess) {
                userIdForNotifications.push(user._id.toString());
                userCreatedAtMap.set(user._id.toString(), user.createdAt);
            }
        }

        console.log('sendGentleNudges - userIdForNotifications:', userIdForNotifications.length);

        // Find notifications that haven't received gentle nudge yet
        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: { $in: userIdForNotifications },
                'lastNotificationsSentAt.gentleNudge': null,
            });

        console.log('sendGentleNudges - notifications:', notifications.length);

        // Send notifications
        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.GentleNudge,
                {},
                notification
            );

            // Record stat
            const createdAt = userCreatedAtMap.get(notification.userId.toString());
            if (createdAt) {
                await notificationMarketingStatService.recordNotificationSent(
                    notification.userId.toString(),
                    NotificationType.GentleNudge,
                    createdAt
                );
            }

            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                gentleNudge: new Date(),
            };
            await notification.save();
        }

        console.log('sendGentleNudges - completed successfully');
    } catch (error) {
        console.error('sendGentleNudges - error:', error);
        throw error;
    }
};

/**
 * Send Goal Reminder to users registered 14+ days ago
 * Runs daily at 10:00 AM
 */
export const sendGoalReminders = async () => {
    try {
        const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

        const selectedUsers = await userService.getUsersWithFilter({
            createdAt: { $lt: fourteenDaysAgo }, // Registered 14+ days ago
        });

        console.log('sendGoalReminders - selectedUsers:', selectedUsers.length);

        let userIdForNotifications: string[] = [];
        const userCreatedAtMap = new Map<string, Date>();
        for (const user of selectedUsers) {
            const hasAccess = await hasPaidAccess(user._id.toString());

            if (!hasAccess) {
                userIdForNotifications.push(user._id.toString());
                userCreatedAtMap.set(user._id.toString(), user.createdAt);
            }
        }

        console.log('sendGoalReminders - userIdForNotifications:', userIdForNotifications.length);

        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: { $in: userIdForNotifications },
                'lastNotificationsSentAt.goalReminder': null,
            });

        console.log('sendGoalReminders - notifications:', notifications.length);

        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.GoalReminder,
                {},
                notification
            );

            // Record stat
            const createdAt = userCreatedAtMap.get(notification.userId.toString());
            if (createdAt) {
                await notificationMarketingStatService.recordNotificationSent(
                    notification.userId.toString(),
                    NotificationType.GoalReminder,
                    createdAt
                );
            }

            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                goalReminder: new Date(),
            };
            await notification.save();
        }

        console.log('sendGoalReminders - completed successfully');
    } catch (error) {
        console.error('sendGoalReminders - error:', error);
        throw error;
    }
};

/**
 * Send Last Touch to users registered 21+ days ago
 * Runs daily at 9:00 AM
 */
export const sendLastTouchNotifications = async () => {
    try {
        const twentyOneDaysAgo = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000);

        const selectedUsers = await userService.getUsersWithFilter({
            createdAt: { $lt: twentyOneDaysAgo }, // Registered 21+ days ago
        });

        console.log('sendLastTouchNotifications - selectedUsers:', selectedUsers.length);

        let userIdForNotifications: string[] = [];
        const userCreatedAtMap = new Map<string, Date>();
        for (const user of selectedUsers) {
            const hasAccess = await hasPaidAccess(user._id.toString());

            if (!hasAccess) {
                userIdForNotifications.push(user._id.toString());
                userCreatedAtMap.set(user._id.toString(), user.createdAt);
            }
        }

        console.log('sendLastTouchNotifications - userIdForNotifications:', userIdForNotifications.length);

        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: { $in: userIdForNotifications },
                'lastNotificationsSentAt.lastTouch': null,
            });

        console.log('sendLastTouchNotifications - notifications:', notifications.length);

        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.LastTouch,
                {},
                notification
            );

            // Record stat
            const createdAt = userCreatedAtMap.get(notification.userId.toString());
            if (createdAt) {
                await notificationMarketingStatService.recordNotificationSent(
                    notification.userId.toString(),
                    NotificationType.LastTouch,
                    createdAt
                );
            }

            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                lastTouch: new Date(),
            };
            await notification.save();
        }

        console.log('sendLastTouchNotifications - completed successfully');
    } catch (error) {
        console.error('sendLastTouchNotifications - error:', error);
        throw error;
    }
};
