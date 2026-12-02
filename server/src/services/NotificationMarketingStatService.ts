import NotificationMarketingStatModel from '../models/NotificationMarketingStatModel';
import SubscriptionModel from '../models/SubscriptionModel';
import { NotificationType } from '../generated/graphql';

class NotificationMarketingStatService {
    /**
     * Record a notification send immediately when it happens.
     * Creates a stat record with hasActiveTrial: false.
     * The conversion tracking job will later update it if trial is purchased.
     */
    async recordNotificationSent(
        userId: string,
        notificationType: NotificationType,
        userCreatedAt: Date
    ): Promise<void> {
        try {
            const now = new Date();
            const daysSinceRegistration = Math.floor(
                (now.getTime() - userCreatedAt.getTime()) /
                    (1000 * 60 * 60 * 24)
            );

            await NotificationMarketingStatModel.create({
                userId,
                notificationType,
                sentAt: now,
                hasActiveTrial: false,
                daysSinceRegistration,
            });
        } catch (error) {
            console.error(
                `Error recording notification sent (${notificationType}) for user ${userId}:`,
                error
            );
        }
    }

    /**
     * Track notification conversions — update existing stat records where user purchased trial AFTER notification.
     * Checks notifications sent 24-72h ago (wider window for reliability).
     * Run daily via Agenda job.
     */
    async trackNotificationConversions(): Promise<void> {
        try {
            console.log('📊 Starting notification conversion tracking...');

            const now = new Date();
            const hours24Ago = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            const hours72Ago = new Date(now.getTime() - 72 * 60 * 60 * 1000);

            // Find all stat records sent 24-72h ago that haven't been marked as converted yet
            const statRecords = await NotificationMarketingStatModel.find({
                sentAt: { $gte: hours72Ago, $lte: hours24Ago },
                hasActiveTrial: false,
            });

            let conversionsTracked = 0;

            for (const stat of statRecords) {
                // Check if trial was purchased AFTER notification was sent
                const trialAfterNotification = await SubscriptionModel.findOne({
                    appUserId: stat.userId.toString(),
                    periodType: 'TRIAL',
                    purchasedAt: { $gt: stat.sentAt },
                    isActive: true,
                    expirationAt: { $gt: now },
                });

                if (trialAfterNotification) {
                    stat.hasActiveTrial = true;
                    await stat.save();

                    conversionsTracked++;
                    console.log(
                        `✅ Conversion tracked: ${stat.notificationType} → trial for user ${stat.userId}`
                    );
                }
            }

            console.log(
                `📊 Notification conversion tracking complete: ${conversionsTracked} conversions tracked`
            );
        } catch (error) {
            console.error('Error tracking notification conversions:', error);
        }
    }

    /**
     * Get notification marketing stats for a given period
     * @param days Number of days to look back (default: 7)
     */
    async getNotificationMarketingStats(days: number = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const stats = await NotificationMarketingStatModel.aggregate([
            {
                $match: {
                    sentAt: { $gte: startDate },
                },
            },
            {
                $facet: {
                    total: [{ $count: 'count' }],
                    uniqueUsers: [
                        {
                            $group: {
                                _id: '$userId',
                            },
                        },
                        { $count: 'count' },
                    ],
                    conversions: [
                        {
                            $match: { hasActiveTrial: true },
                        },
                        { $count: 'count' },
                    ],
                    avgDays: [
                        {
                            $group: {
                                _id: null,
                                avg: { $avg: '$daysSinceRegistration' },
                            },
                        },
                    ],
                    byType: [
                        {
                            $group: {
                                _id: '$notificationType',
                                count: { $sum: 1 },
                                conversions: {
                                    $sum: {
                                        $cond: ['$hasActiveTrial', 1, 0],
                                    },
                                },
                            },
                        },
                        { $sort: { count: -1 } },
                    ],
                },
            },
        ]);

        const result = stats[0];

        return {
            totalNotificationsSent: result.total[0]?.count || 0,
            uniqueUsersReached: result.uniqueUsers[0]?.count || 0,
            totalConversions: result.conversions[0]?.count || 0,
            avgDaysSinceRegistration: result.avgDays[0]?.avg || 0,
            notificationsByType: result.byType || [],
        };
    }

    /**
     * Get notification campaign breakdown
     */
    async getNotificationCampaignBreakdown(days: number = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        return await NotificationMarketingStatModel.aggregate([
            {
                $match: {
                    sentAt: { $gte: startDate },
                },
            },
            {
                $group: {
                    _id: {
                        notificationType: '$notificationType',
                        hasActiveTrial: '$hasActiveTrial',
                    },
                    count: { $sum: 1 },
                    uniqueUsersCount: { $addToSet: '$userId' },
                },
            },
            {
                $project: {
                    notificationType: '$_id.notificationType',
                    hasActiveTrial: '$_id.hasActiveTrial',
                    count: 1,
                    uniqueUsersCount: { $size: '$uniqueUsersCount' },
                },
            },
            { $sort: { count: -1 } },
        ]);
    }

    /**
     * Get notification engagement rate (% of trial users who received marketing notifications)
     */
    async getNotificationEngagementRate(days: number = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Count active trial users
        const activeTrialUsers = await SubscriptionModel.countDocuments({
            periodType: 'TRIAL',
            isActive: true,
            expirationAt: { $gt: new Date() },
            purchasedAt: { $gte: startDate },
        });

        // Count users who received notifications and then converted
        const usersWithConversions =
            await NotificationMarketingStatModel.distinct('userId', {
                sentAt: { $gte: startDate },
                hasActiveTrial: true,
            });

        const engagementRate =
            activeTrialUsers > 0
                ? (usersWithConversions.length / activeTrialUsers) * 100
                : 0;

        return {
            totalTrialUsers: activeTrialUsers,
            usersWithConversions: usersWithConversions.length,
            engagementRate,
        };
    }

    /**
     * Get notification conversion rate by type
     */
    async getNotificationConversionRate(days: number = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        return await NotificationMarketingStatModel.aggregate([
            {
                $match: {
                    sentAt: { $gte: startDate },
                },
            },
            {
                $group: {
                    _id: '$notificationType',
                    totalSent: { $sum: 1 },
                    conversions: {
                        $sum: {
                            $cond: ['$hasActiveTrial', 1, 0],
                        },
                    },
                },
            },
            {
                $project: {
                    notificationType: '$_id',
                    totalSent: 1,
                    conversions: 1,
                    conversionRate: {
                        $multiply: [
                            { $divide: ['$conversions', '$totalSent'] },
                            100,
                        ],
                    },
                },
            },
            { $sort: { conversionRate: -1 } },
        ]);
    }
}

const notificationMarketingStatService = new NotificationMarketingStatService();
export default notificationMarketingStatService;
