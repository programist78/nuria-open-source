import { config } from '../../constants/config/env';
import { elevateError } from '../../errors/elevateError';
import { TgApi } from '../../managers/tg/TgApi';
import notificationMarketingStatService from '../../services/NotificationMarketingStatService';

/**
 * Send notification marketing analytics to Telegram
 */
export const sendNotificationMarketingStatistic = async () => {
    try {
        const stats = await notificationMarketingStatService.getNotificationMarketingStats(
            7
        );
        const breakdown =
            await notificationMarketingStatService.getNotificationCampaignBreakdown(7);
        const engagement =
            await notificationMarketingStatService.getNotificationEngagementRate(7);

        // Format notification types breakdown
        let notificationTypesBreakdown = '';
        for (const item of stats.notificationsByType) {
            const notificationType = item._id;
            const count = item.count;
            const conversions = item.conversions;
            notificationTypesBreakdown += `  ${notificationType}: ${count} sent, ${conversions} converted\n`;
        }

        const conversionRate =
            stats.totalNotificationsSent > 0
                ? ((stats.totalConversions / stats.totalNotificationsSent) * 100).toFixed(1)
                : '0.0';

        const message = `
📱 Notification Marketing Analytics (last 7 days)

Overview:
Total Notifications Sent - ${stats.totalNotificationsSent}
Unique Users Reached - ${stats.uniqueUsersReached}
Conversions (Trial after Notification) - ${stats.totalConversions}
Conversion Rate - ${conversionRate}%
Avg Days Since Registration - ${stats.avgDaysSinceRegistration.toFixed(1)}

Trial Stats:
Total Trial Users - ${engagement.totalTrialUsers}
Trial Users from Notifications - ${engagement.usersWithConversions}
Notification → Trial Rate - ${engagement.engagementRate.toFixed(1)}%

Notifications by Type:
${notificationTypesBreakdown.trim() || 'No data'}

Campaign Performance:
${breakdown.length > 0 ? formatCampaignBreakdown(breakdown) : 'No campaigns sent'}
        `.trim();

        TgApi.sendMessage(Number(config.TG_STATISTICS.CHAT_ID), message);
    } catch (error) {
        elevateError(error);
    }
};

/**
 * Format campaign breakdown for Telegram message
 */
function formatCampaignBreakdown(
    breakdown: any[]
): string {
    let result = '';
    for (const item of breakdown.slice(0, 10)) {
        // Top 10 campaigns
        const type = item.notificationType || 'Unknown';
        const withTrial = item.hasActiveTrial ? '✓ Trial' : '✗ No Trial';
        const count = item.count;
        const uniqueUsers = item.uniqueUsersCount;

        result += `  ${type} (${withTrial}): ${count} notifications, ${uniqueUsers} users\n`;
    }
    return result.trim();
}
