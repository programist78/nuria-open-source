import Agenda from 'agenda';
import { NotificationType } from '../../generated/graphql';
import notificationsManager from '../../managers/tg/notifications/NotificationsManager';
import notificationsService from '../../services/NotificationsService';
import { sendUpdateWeightReminders, sendLogFoodReminders } from '../../utils';

const DAILY_NOTIFICATIONS_WINDOW_MINUTES = 10;
const DAILY_NOTIFICATION_MIN_REPEAT_INTERVAL_MS = 23 * 60 * 60 * 1000;

type DailyNotificationWithTime = {
    type: NotificationType;
    time: Date | string;
    lastSentAt?: Date | string | null;
};

const getUtcMinuteOfDay = (date: Date) => date.getUTCHours() * 60 + date.getUTCMinutes();

const isInCurrentWindow = (
    scheduledTime: Date,
    now: Date,
    windowInMinutes: number
) => {
    const target = getUtcMinuteOfDay(scheduledTime);
    const current = getUtcMinuteOfDay(now);
    const prev = (current - windowInMinutes + 1440) % 1440;

    if (prev < current) {
        return target > prev && target <= current;
    }

    return target > prev || target <= current;
};

const canSendDailyNotification = (
    now: Date,
    lastSentAt?: Date | string | null
) => {
    if (!lastSentAt) {
        return true;
    }

    const lastSentDate = new Date(lastSentAt);
    if (isNaN(lastSentDate.getTime())) {
        return true;
    }

    return (
        now.getTime() - lastSentDate.getTime() >=
        DAILY_NOTIFICATION_MIN_REPEAT_INTERVAL_MS
    );
};

const notificationDefinitions = (agenda: Agenda) => {
    agenda.define('sendUpdateWeightReminders', async () => {
        // try {
        //     await sendUpdateWeightReminders();
        // } catch (err) {
        //     console.error(err);
        // }
    });

    agenda.define('sendLogFoodReminders', async () => {
        try {
            // await sendLogFoodReminders();
        } catch (err) {
            console.error(err);
        }
    });

    agenda.define('sendDailyNotificationsWithTimezone', async () => {
        // try {
        //     const now = new Date();
        //     const notifications =
        //         await notificationsService.getActiveNotificationsWithFilter({
        //             'dailyNotifications.isActive': true,
        //             'dailyNotifications.notificationWithTime.0': { $exists: true },
        //         });

        //     for (const notification of notifications) {
        //         let isNotificationChanged = false;
        //         const notificationWithTime = (((notification as any)
        //             .dailyNotifications?.notificationWithTime ??
        //             []) as DailyNotificationWithTime[]);

        //         for (const item of notificationWithTime) {
        //             const time = new Date(item.time);
        //             if (isNaN(time.getTime())) {
        //                 continue;
        //             }

        //             if (
        //                 !isInCurrentWindow(
        //                     time,
        //                     now,
        //                     DAILY_NOTIFICATIONS_WINDOW_MINUTES
        //                 )
        //             ) {
        //                 continue;
        //             }

        //             if (!canSendDailyNotification(now, item.lastSentAt)) {
        //                 continue;
        //             }

        //             await notificationsManager.sendNotification(
        //                 item.type,
        //                 {},
        //                 notification
        //             );

        //             item.lastSentAt = now;
        //             isNotificationChanged = true;
        //         }

        //         if (isNotificationChanged) {
        //             (notification as any).dailyNotifications.notificationWithTime =
        //                 notificationWithTime;
        //             notification.markModified('dailyNotifications.notificationWithTime');
        //             await notification.save();
        //         }
        //     }
        // } catch (err) {
        //     console.error(err);
        // }
    });
};

export default notificationDefinitions;
