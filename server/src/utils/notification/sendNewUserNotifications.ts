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

// Campaign #1: NEW USER ONBOARDING

/**
 * Send Welcome notification to users registered less than 24 hours ago
 * Runs daily at 12:00 PM
 */
export const sendWelcomeNotifications = async () => {
    try {
        // Find users registered less than 24 hours ago
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const selectedUsers = await userService.getUsersWithFilter({
            createdAt: { $gt: oneDayAgo }, // Registered less than 24h ago
        });

        console.log('sendWelcomeNotifications - selectedUsers:', selectedUsers.length);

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

        console.log('sendWelcomeNotifications - userIdForNotifications:', userIdForNotifications.length);

        // Find notifications that haven't received welcome yet
        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: { $in: userIdForNotifications },
                'lastNotificationsSentAt.welcome': null,
            });

        console.log('sendWelcomeNotifications - notifications:', notifications.length);

        // Send notifications
        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.Welcome,
                {},
                notification
            );

            // Record stat
            const createdAt = userCreatedAtMap.get(notification.userId.toString());
            if (createdAt) {
                await notificationMarketingStatService.recordNotificationSent(
                    notification.userId.toString(),
                    NotificationType.Welcome,
                    createdAt
                );
            }

            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                welcome: new Date(),
            };
            await notification.save();
        }

        console.log('sendWelcomeNotifications - completed successfully');
    } catch (error) {
        console.error('sendWelcomeNotifications - error:', error);
        throw error;
    }
};



/**
 * Send Subscription Discount reminder to users registered 24-48 hours ago
 * Runs daily at 12:00 PM
 */
export const sendSubscriptionDiscountReminders = async () => {
    try {
        // Find users registered 24-48 hours ago
        const twentyFourHoursAgo = new Date(
            Date.now() - 24 * 60 * 60 * 1000
        );
        const fortyEightHoursAgo = new Date(
            Date.now() - 48 * 60 * 60 * 1000
        );

        const selectedUsers = await userService.getUsersWithFilter({
            createdAt: {
                $lt: twentyFourHoursAgo,
                $gt: fortyEightHoursAgo,
            },
        });

        console.log('sendSubscriptionDiscountReminders - selectedUsers:', selectedUsers.length);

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

        console.log('sendSubscriptionDiscountReminders - userIdForNotifications:', userIdForNotifications.length);

        // Find notifications that haven't received discount yet
        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: { $in: userIdForNotifications },
                'lastNotificationsSentAt.subscriptionDiscountReminder': null,
            });

        console.log('sendSubscriptionDiscountReminders - notifications:', notifications.length);

        // Send notifications
        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.SubscriptionDiscount,
                {},
                notification
            );

            // Record stat
            const createdAt = userCreatedAtMap.get(notification.userId.toString());
            if (createdAt) {
                await notificationMarketingStatService.recordNotificationSent(
                    notification.userId.toString(),
                    NotificationType.SubscriptionDiscount,
                    createdAt
                );
            }

            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                subscriptionDiscountReminder: new Date(),
            };
            await notification.save();
        }

        console.log('sendSubscriptionDiscountReminders - completed successfully');
    } catch (error) {
        console.error('sendSubscriptionDiscountReminders - error:', error);
        throw error;
    }
};

/**
 * Send First Scan Reminder to users registered 3 days ago
 * Runs daily at 12:00 PM
 */
export const sendFirstScanReminders = async () => {
    try {
        const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
        const fourDaysAgo = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000);

        const selectedUsers = await userService.getUsersWithFilter({
            createdAt: {
                $lt: threeDaysAgo,
                $gt: fourDaysAgo,
            },
        });

        console.log('sendFirstScanReminders - selectedUsers:', selectedUsers.length);

        let userIdForNotifications: string[] = [];
        const userCreatedAtMap = new Map<string, Date>();
        for (const user of selectedUsers) {
            const hasAccess = await hasPaidAccess(user._id.toString());

            if (!hasAccess) {
                userIdForNotifications.push(user._id.toString());
                userCreatedAtMap.set(user._id.toString(), user.createdAt);
            }
        }

        console.log('sendFirstScanReminders - userIdForNotifications:', userIdForNotifications.length);

        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: { $in: userIdForNotifications },
                'lastNotificationsSentAt.firstScanReminder': null,
            });

        console.log('sendFirstScanReminders - notifications:', notifications.length);

        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.FirstScanReminder,
                {},
                notification
            );

            // Record stat
            const createdAt = userCreatedAtMap.get(notification.userId.toString());
            if (createdAt) {
                await notificationMarketingStatService.recordNotificationSent(
                    notification.userId.toString(),
                    NotificationType.FirstScanReminder,
                    createdAt
                );
            }

            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                firstScanReminder: new Date(),
            };
            await notification.save();
        }

        console.log('sendFirstScanReminders - completed successfully');
    } catch (error) {
        console.error('sendFirstScanReminders - error:', error);
        throw error;
    }
};

/**
 * Send Consistency Tip to users registered 5 days ago
 * Runs daily at 9:00 AM
 */
export const sendConsistencyTips = async () => {
    try {
        const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
        const sixDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);

        const selectedUsers = await userService.getUsersWithFilter({
            createdAt: {
                $lt: fiveDaysAgo,
                $gt: sixDaysAgo,
            },
        });

        console.log('sendConsistencyTips - selectedUsers:', selectedUsers.length);

        let userIdForNotifications: string[] = [];
        const userCreatedAtMap = new Map<string, Date>();
        for (const user of selectedUsers) {
            const hasAccess = await hasPaidAccess(user._id.toString());

            if (!hasAccess) {
                userIdForNotifications.push(user._id.toString());
                userCreatedAtMap.set(user._id.toString(), user.createdAt);
            }
        }

        console.log('sendConsistencyTips - userIdForNotifications:', userIdForNotifications.length);

        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: { $in: userIdForNotifications },
                'lastNotificationsSentAt.consistencyTip': null,
            });

        console.log('sendConsistencyTips - notifications:', notifications.length);

        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.ConsistencyTip,
                {},
                notification
            );

            // Record stat
            const createdAt = userCreatedAtMap.get(notification.userId.toString());
            if (createdAt) {
                await notificationMarketingStatService.recordNotificationSent(
                    notification.userId.toString(),
                    NotificationType.ConsistencyTip,
                    createdAt
                );
            }

            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                consistencyTip: new Date(),
            };
            await notification.save();
        }

        console.log('sendConsistencyTips - completed successfully');
    } catch (error) {
        console.error('sendConsistencyTips - error:', error);
        throw error;
    }
};

/**
 * Send Week Complete notification to users registered 7 days ago
 * Runs daily at 10:00 AM
 */
export const sendWeekCompleteNotifications = async () => {
    try {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);

        const selectedUsers = await userService.getUsersWithFilter({
            createdAt: {
                $lt: sevenDaysAgo,
                $gt: eightDaysAgo,
            },
        });

        console.log('sendWeekCompleteNotifications - selectedUsers:', selectedUsers.length);

        let userIdForNotifications: string[] = [];
        const userCreatedAtMap = new Map<string, Date>();
        for (const user of selectedUsers) {
            const hasAccess = await hasPaidAccess(user._id.toString());

            if (!hasAccess) {
                userIdForNotifications.push(user._id.toString());
                userCreatedAtMap.set(user._id.toString(), user.createdAt);
            }
        }

        console.log('sendWeekCompleteNotifications - userIdForNotifications:', userIdForNotifications.length);

        const notifications =
            await notificationsService.getActiveNotificationsWithFilter({
                userId: { $in: userIdForNotifications },
                'lastNotificationsSentAt.weekComplete': null,
            });

        console.log('sendWeekCompleteNotifications - notifications:', notifications.length);

        for (const notification of notifications) {
            await notificationsManager.sendNotification(
                NotificationType.WeekComplete,
                {},
                notification
            );

            // Record stat
            const createdAt = userCreatedAtMap.get(notification.userId.toString());
            if (createdAt) {
                await notificationMarketingStatService.recordNotificationSent(
                    notification.userId.toString(),
                    NotificationType.WeekComplete,
                    createdAt
                );
            }

            notification.lastNotificationsSentAt = {
                ...notification.lastNotificationsSentAt,
                weekComplete: new Date(),
            };
            await notification.save();
        }

        console.log('sendWeekCompleteNotifications - completed successfully');
    } catch (error) {
        console.error('sendWeekCompleteNotifications - error:', error);
        throw error;
    }
};
