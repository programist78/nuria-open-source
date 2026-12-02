import UserModel from '../../models/UserModel';
import UserInfoModel from '../../models/UserInfoModel';
import EmailService from '../../services/email/EmailService';
import { EmailTemplateType } from '../../types/email/IEmailCampaign';
import subscriptionService from '../../services/SubscriptionService';
import emailMarketingStatService from '../../services/EmailMarketingStatService';
import dailyLimitationsService from '../../services/DailyLimitationsService';

async function hasPaidAccess(userId: string): Promise<boolean> {
    const subscription = await subscriptionService.getSubscriptionByAppUserId(userId);
    if (subscription) {
        return true;
    }

    return dailyLimitationsService.hasAnyLimitationsByUserId(userId);
}

/**
 * Send Gentle Reminder email (Day 14 inactive)
 */
export async function sendGentleReminderEmails(): Promise<void> {
    try {
        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
        fourteenDaysAgo.setHours(0, 0, 0, 0);

        const fifteenDaysAgo = new Date();
        fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
        fifteenDaysAgo.setHours(0, 0, 0, 0);

        // Find users registered 14+ days ago
        const users = await UserModel.find({
            createdAt: { $lt: fourteenDaysAgo },
            email: { $exists: true, $ne: null },
            'lastEmailsSentAt.gentleReminder': { $exists: false },
        });

        console.log(
            `Found ${users.length} users for gentle reminder email`
        );

        let sentCount = 0;

        for (const user of users) {
            if (!user.email) continue;

            if (await hasPaidAccess(user._id.toString())) continue;

            const userInfo = await UserInfoModel.findOne({ userId: user._id });
            if (!userInfo) continue;

            await EmailService.sendEmail({
                to: user.email,
                userGoal: userInfo.goal,
                emailType: EmailTemplateType.GENTLE_REMINDER,
                userId: user._id.toString(),
            });

            // Record stat
            await emailMarketingStatService.recordEmailSent(
                user._id.toString(),
                EmailTemplateType.GENTLE_REMINDER,
                user.createdAt
            );

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        'lastEmailsSentAt.gentleReminder': new Date(),
                    },
                }
            );

            sentCount++;
        }

        console.log(`Gentle reminder emails sent: ${sentCount}`);
    } catch (error) {
        console.error('Error sending gentle reminder emails:', error);
    }
}

/**
 * Send Goal-Focused Motivation email (7 days after gentle reminder was sent)
 */
export async function sendGoalFocusedMotivationEmails(): Promise<void> {
    try {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        sevenDaysAgo.setHours(23, 59, 59, 999);

        const users = await UserModel.find({
            email: { $exists: true, $ne: null },
            'lastEmailsSentAt.gentleReminder': { $exists: true, $lte: sevenDaysAgo },
            'lastEmailsSentAt.goalFocusedMotivation': { $exists: false },
        });

        console.log(
            `Found ${users.length} users for goal-focused motivation email`
        );

        let sentCount = 0;

        for (const user of users) {
            if (!user.email) continue;

            if (await hasPaidAccess(user._id.toString())) continue;

            const userInfo = await UserInfoModel.findOne({ userId: user._id });
            if (!userInfo) continue;

            await EmailService.sendEmail({
                to: user.email,
                userGoal: userInfo.goal,
                emailType: EmailTemplateType.GOAL_FOCUSED_MOTIVATION,
                userId: user._id.toString(),
            });

            // Record stat
            await emailMarketingStatService.recordEmailSent(
                user._id.toString(),
                EmailTemplateType.GOAL_FOCUSED_MOTIVATION,
                user.createdAt
            );

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        'lastEmailsSentAt.goalFocusedMotivation': new Date(),
                    },
                }
            );

            sentCount++;
        }

        console.log(`Goal-focused motivation emails sent: ${sentCount}`);
    } catch (error) {
        console.error('Error sending goal-focused motivation emails:', error);
    }
}

/**
 * Send Last Personal Touch email (9 days after goal-focused motivation was sent)
 */
export async function sendLastPersonalTouchEmails(): Promise<void> {
    try {
        const nineDaysAgo = new Date();
        nineDaysAgo.setDate(nineDaysAgo.getDate() - 9);
        nineDaysAgo.setHours(23, 59, 59, 999);

        const users = await UserModel.find({
            email: { $exists: true, $ne: null },
            'lastEmailsSentAt.goalFocusedMotivation': { $exists: true, $lte: nineDaysAgo },
            'lastEmailsSentAt.lastPersonalTouch': { $exists: false },
        });

        console.log(
            `Found ${users.length} users for last personal touch email`
        );

        let sentCount = 0;

        for (const user of users) {
            if (!user.email) continue;

            if (await hasPaidAccess(user._id.toString())) continue;

            const userInfo = await UserInfoModel.findOne({ userId: user._id });
            if (!userInfo) continue;

            await EmailService.sendEmail({
                to: user.email,
                userGoal: userInfo.goal,
                emailType: EmailTemplateType.LAST_PERSONAL_TOUCH,
                userId: user._id.toString(),
            });

            // Record stat
            await emailMarketingStatService.recordEmailSent(
                user._id.toString(),
                EmailTemplateType.LAST_PERSONAL_TOUCH,
                user.createdAt
            );

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        'lastEmailsSentAt.lastPersonalTouch': new Date(),
                    },
                }
            );

            sentCount++;
        }

        console.log(`Last personal touch emails sent: ${sentCount}`);
    } catch (error) {
        console.error('Error sending last personal touch emails:', error);
    }
}
