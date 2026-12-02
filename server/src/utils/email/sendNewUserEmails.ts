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
 * Send Welcome email (Day 0) to new users
 * Only sends after 1 hour from registration
 */
export async function sendWelcomeEmails(): Promise<void> {
    try {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const users = await UserModel.find({
            createdAt: { $gt: oneDayAgo },
            email: { $exists: true, $ne: null },
            'lastEmailsSentAt.welcome': { $exists: false },
        });

        console.log(`Found ${users.length} users for welcome email (registered >24h ago)`);

        for (const user of users) {
            if (!user.email) continue;

            if (await hasPaidAccess(user._id.toString())) continue;

            const userInfo = await UserInfoModel.findOne({ userId: user._id });
            if (!userInfo) continue;

            await EmailService.sendEmail({
                to: user.email,
                userGoal: userInfo.goal,
                emailType: EmailTemplateType.WELCOME,
                userId: user._id.toString(),
            });

            // Record stat
            await emailMarketingStatService.recordEmailSent(
                user._id.toString(),
                EmailTemplateType.WELCOME,
                user.createdAt
            );

            // Mark as sent
            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        'lastEmailsSentAt.welcome': new Date(),
                    },
                }
            );
        }

        console.log(`Welcome emails sent: ${users.length}`);
    } catch (error) {
        console.error('Error sending welcome emails:', error);
    }
}

/**
 * Send First Day Follow-up email (Day 1)
 */
export async function sendFirstDayFollowupEmails(): Promise<void> {
    try {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const users = await UserModel.find({
            createdAt: { $gte: yesterday, $lt: today },
            email: { $exists: true, $ne: null },
            'lastEmailsSentAt.firstDayFollowup': { $exists: false },
        });

        console.log(`Found ${users.length} users for first day follow-up email`);

        for (const user of users) {
            if (!user.email) continue;

            if (await hasPaidAccess(user._id.toString())) continue;

            const userInfo = await UserInfoModel.findOne({ userId: user._id });
            if (!userInfo) continue;

            await EmailService.sendEmail({
                to: user.email,
                userGoal: userInfo.goal,
                emailType: EmailTemplateType.FIRST_DAY_FOLLOWUP,
                userId: user._id.toString(),
            });

            // Record stat
            await emailMarketingStatService.recordEmailSent(
                user._id.toString(),
                EmailTemplateType.FIRST_DAY_FOLLOWUP,
                user.createdAt
            );

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        'lastEmailsSentAt.firstDayFollowup': new Date(),
                    },
                }
            );
        }

        console.log(`First day follow-up emails sent: ${users.length}`);
    } catch (error) {
        console.error('Error sending first day follow-up emails:', error);
    }
}

/**
 * Send Value & Tips email (Day 3)
 */
export async function sendValueAndTipsEmails(): Promise<void> {
    try {
        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
        threeDaysAgo.setHours(0, 0, 0, 0);

        const fourDaysAgo = new Date();
        fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);
        fourDaysAgo.setHours(0, 0, 0, 0);

        const users = await UserModel.find({
            createdAt: { $gte: fourDaysAgo, $lt: threeDaysAgo },
            email: { $exists: true, $ne: null },
            'lastEmailsSentAt.valueAndTips': { $exists: false },
        });

        console.log(`Found ${users.length} users for value & tips email`);

        for (const user of users) {
            if (!user.email) continue;

            if (await hasPaidAccess(user._id.toString())) continue;

            const userInfo = await UserInfoModel.findOne({ userId: user._id });
            if (!userInfo) continue;

            await EmailService.sendEmail({
                to: user.email,
                userGoal: userInfo.goal,
                emailType: EmailTemplateType.VALUE_AND_TIPS,
                userId: user._id.toString(),
            });

            // Record stat
            await emailMarketingStatService.recordEmailSent(
                user._id.toString(),
                EmailTemplateType.VALUE_AND_TIPS,
                user.createdAt
            );

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        'lastEmailsSentAt.valueAndTips': new Date(),
                    },
                }
            );
        }

        console.log(`Value & tips emails sent: ${users.length}`);
    } catch (error) {
        console.error('Error sending value & tips emails:', error);
    }
}

/**
 * Send Progress Check email (Day 5)
 */
export async function sendProgressCheckEmails(): Promise<void> {
    try {
        const fiveDaysAgo = new Date();
        fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
        fiveDaysAgo.setHours(0, 0, 0, 0);

        const sixDaysAgo = new Date();
        sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);
        sixDaysAgo.setHours(0, 0, 0, 0);

        const users = await UserModel.find({
            createdAt: { $gte: sixDaysAgo, $lt: fiveDaysAgo },
            email: { $exists: true, $ne: null },
            'lastEmailsSentAt.progressCheck': { $exists: false },
        });

        console.log(`Found ${users.length} users for progress check email`);

        for (const user of users) {
            if (!user.email) continue;

            if (await hasPaidAccess(user._id.toString())) continue;

            const userInfo = await UserInfoModel.findOne({ userId: user._id });
            if (!userInfo) continue;

            await EmailService.sendEmail({
                to: user.email,
                userGoal: userInfo.goal,
                emailType: EmailTemplateType.PROGRESS_CHECK,
                userId: user._id.toString(),
            });

            // Record stat
            await emailMarketingStatService.recordEmailSent(
                user._id.toString(),
                EmailTemplateType.PROGRESS_CHECK,
                user.createdAt
            );

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        'lastEmailsSentAt.progressCheck': new Date(),
                    },
                }
            );
        }

        console.log(`Progress check emails sent: ${users.length}`);
    } catch (error) {
        console.error('Error sending progress check emails:', error);
    }
}

/**
 * Send Weekly Summary email (Day 7)
 */
export async function sendWeeklySummaryEmails(): Promise<void> {
    try {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const eightDaysAgo = new Date();
        eightDaysAgo.setDate(eightDaysAgo.getDate() - 8);
        eightDaysAgo.setHours(0, 0, 0, 0);

        const users = await UserModel.find({
            createdAt: { $gte: eightDaysAgo, $lt: sevenDaysAgo },
            email: { $exists: true, $ne: null },
            'lastEmailsSentAt.weeklySummary': { $exists: false },
        });

        console.log(`Found ${users.length} users for weekly summary email`);

        for (const user of users) {
            if (!user.email) continue;

            if (await hasPaidAccess(user._id.toString())) continue;

            const userInfo = await UserInfoModel.findOne({ userId: user._id });
            if (!userInfo) continue;

            await EmailService.sendEmail({
                to: user.email,
                userGoal: userInfo.goal,
                emailType: EmailTemplateType.WEEKLY_SUMMARY,
                userId: user._id.toString(),
            });

            // Record stat
            await emailMarketingStatService.recordEmailSent(
                user._id.toString(),
                EmailTemplateType.WEEKLY_SUMMARY,
                user.createdAt
            );

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        'lastEmailsSentAt.weeklySummary': new Date(),
                    },
                }
            );
        }

        console.log(`Weekly summary emails sent: ${users.length}`);
    } catch (error) {
        console.error('Error sending weekly summary emails:', error);
    }
}
