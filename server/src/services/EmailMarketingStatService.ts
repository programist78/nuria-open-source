import EmailMarketingStatModel from '../models/EmailMarketingStatModel';
import SubscriptionModel from '../models/SubscriptionModel';
import UserModel from '../models/UserModel';
import { EmailTemplateType } from '../types/email/IEmailCampaign';

class EmailMarketingStatService {
    /**
     * Record an email send immediately when it happens.
     * Creates a stat record with hasActiveTrial: false.
     * The conversion tracking job will later update it if trial is purchased.
     */
    async recordEmailSent(
        userId: string,
        emailType: EmailTemplateType,
        userCreatedAt: Date
    ): Promise<void> {
        try {
            const now = new Date();
            const daysSinceRegistration = Math.floor(
                (now.getTime() - userCreatedAt.getTime()) /
                    (1000 * 60 * 60 * 24)
            );

            await EmailMarketingStatModel.create({
                userId,
                emailType,
                sentAt: now,
                hasActiveTrial: false,
                daysSinceRegistration,
            });
        } catch (error) {
            console.error(
                `Error recording email sent (${emailType}) for user ${userId}:`,
                error
            );
        }
    }

    /**
     * Track email conversions — update existing stat records where user purchased trial AFTER email.
     * Checks emails sent 24-72h ago (wider window for reliability).
     * Run daily via Agenda job.
     */
    async trackEmailConversions(): Promise<void> {
        try {
            console.log('📊 Starting email conversion tracking...');

            const now = new Date();
            const hours24Ago = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            const hours72Ago = new Date(now.getTime() - 72 * 60 * 60 * 1000);

            // Find all stat records sent 24-72h ago that haven't been marked as converted yet
            const statRecords = await EmailMarketingStatModel.find({
                sentAt: { $gte: hours72Ago, $lte: hours24Ago },
                hasActiveTrial: false,
            });

            let conversionsTracked = 0;

            for (const stat of statRecords) {
                // Check if trial was purchased AFTER email was sent
                const trialAfterEmail = await SubscriptionModel.findOne({
                    appUserId: stat.userId.toString(),
                    periodType: 'TRIAL',
                    purchasedAt: { $gt: stat.sentAt },
                    isActive: true,
                    expirationAt: { $gt: now },
                });

                if (trialAfterEmail) {
                    stat.hasActiveTrial = true;
                    await stat.save();

                    conversionsTracked++;
                    console.log(
                        `✅ Conversion tracked: ${stat.emailType} → trial for user ${stat.userId}`
                    );
                }
            }

            console.log(
                `📊 Email conversion tracking complete: ${conversionsTracked} conversions tracked`
            );
        } catch (error) {
            console.error('Error tracking email conversions:', error);
        }
    }

    /**
     * Get email marketing statistics for last N days
     */
    async getEmailMarketingStats(days: number = 7) {
        try {
            const startDate = new Date(
                Date.now() - days * 24 * 60 * 60 * 1000
            );

            // Total emails sent
            const totalEmailsSent =
                await EmailMarketingStatModel.countDocuments({
                    sentAt: { $gte: startDate },
                });

            // Unique users reached
            const uniqueUsersReached =
                await EmailMarketingStatModel.distinct('userId', {
                    sentAt: { $gte: startDate },
                });

            // Total conversions (trial after email)
            const totalConversions =
                await EmailMarketingStatModel.countDocuments({
                    sentAt: { $gte: startDate },
                    hasActiveTrial: true,
                });

            // Emails by type
            const emailsByType = await EmailMarketingStatModel.aggregate([
                {
                    $match: {
                        sentAt: { $gte: startDate },
                    },
                },
                {
                    $group: {
                        _id: '$emailType',
                        count: { $sum: 1 },
                        conversions: {
                            $sum: {
                                $cond: ['$hasActiveTrial', 1, 0],
                            },
                        },
                    },
                },
                {
                    $sort: { count: -1 },
                },
            ]);

            // Average days since registration
            const avgDaysSinceRegistration =
                await EmailMarketingStatModel.aggregate([
                    {
                        $match: {
                            sentAt: { $gte: startDate },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            avgDays: { $avg: '$daysSinceRegistration' },
                        },
                    },
                ]);

            return {
                totalEmailsSent,
                uniqueUsersReached: uniqueUsersReached.length,
                totalConversions,
                emailsByType,
                avgDaysSinceRegistration:
                    avgDaysSinceRegistration[0]?.avgDays || 0,
            };
        } catch (error) {
            console.error('Error getting email marketing stats:', error);
            return {
                totalEmailsSent: 0,
                uniqueUsersReached: 0,
                totalConversions: 0,
                emailsByType: [],
                avgDaysSinceRegistration: 0,
            };
        }
    }

    /**
     * Get detailed breakdown by email campaign
     */
    async getEmailCampaignBreakdown(days: number = 7) {
        try {
            const startDate = new Date(
                Date.now() - days * 24 * 60 * 60 * 1000
            );

            const breakdown = await EmailMarketingStatModel.aggregate([
                {
                    $match: {
                        sentAt: { $gte: startDate },
                    },
                },
                {
                    $group: {
                        _id: {
                            emailType: '$emailType',
                            hasActiveTrial: '$hasActiveTrial',
                        },
                        count: { $sum: 1 },
                        uniqueUsers: { $addToSet: '$userId' },
                    },
                },
                {
                    $project: {
                        emailType: '$_id.emailType',
                        hasActiveTrial: '$_id.hasActiveTrial',
                        count: 1,
                        uniqueUsersCount: { $size: '$uniqueUsers' },
                    },
                },
                {
                    $sort: { count: -1 },
                },
            ]);

            return breakdown;
        } catch (error) {
            console.error('Error getting campaign breakdown:', error);
            return [];
        }
    }

    /**
     * Get email engagement rate (users with trial who received emails)
     */
    async getEmailEngagementRate(days: number = 7) {
        try {
            const startDate = new Date(
                Date.now() - days * 24 * 60 * 60 * 1000
            );

            // All trial users in period
            const allTrialUsers = await SubscriptionModel.distinct(
                'appUserId',
                {
                    periodType: 'TRIAL',
                    purchasedAt: { $gte: startDate },
                }
            );

            // Users who received emails and then converted
            const usersWithConversions =
                await EmailMarketingStatModel.distinct('userId', {
                    sentAt: { $gte: startDate },
                    hasActiveTrial: true,
                });

            const engagementRate =
                allTrialUsers.length > 0
                    ? (usersWithConversions.length / allTrialUsers.length) * 100
                    : 0;

            return {
                totalTrialUsers: allTrialUsers.length,
                usersWithConversions: usersWithConversions.length,
                engagementRate,
            };
        } catch (error) {
            console.error('Error calculating engagement rate:', error);
            return {
                totalTrialUsers: 0,
                usersWithConversions: 0,
                engagementRate: 0,
            };
        }
    }
}

export default new EmailMarketingStatService();
