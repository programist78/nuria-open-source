import { config } from '../../constants/config/env';
import { elevateError } from '../../errors/elevateError';
import { TgApi } from '../../managers/tg/TgApi';
import emailMarketingStatService from '../../services/EmailMarketingStatService';

/**
 * Send email marketing analytics to Telegram
 */
export const sendEmailMarketingStatistic = async () => {
    try {
        const stats = await emailMarketingStatService.getEmailMarketingStats(
            7
        );
        const breakdown =
            await emailMarketingStatService.getEmailCampaignBreakdown(7);
        const engagement =
            await emailMarketingStatService.getEmailEngagementRate(7);

        // Format email types breakdown
        let emailTypesBreakdown = '';
        for (const item of stats.emailsByType) {
            const emailType = item._id;
            const count = item.count;
            const conversions = item.conversions;
            emailTypesBreakdown += `  ${emailType}: ${count} sent, ${conversions} converted\n`;
        }

        const conversionRate =
            stats.totalEmailsSent > 0
                ? ((stats.totalConversions / stats.totalEmailsSent) * 100).toFixed(1)
                : '0.0';

        const message = `
📧 Email Marketing Analytics (last 7 days)

Overview:
Total Emails Sent - ${stats.totalEmailsSent}
Unique Users Reached - ${stats.uniqueUsersReached}
Conversions (Trial after Email) - ${stats.totalConversions}
Conversion Rate - ${conversionRate}%
Avg Days Since Registration - ${stats.avgDaysSinceRegistration.toFixed(1)}

Trial Stats:
Total Trial Users - ${engagement.totalTrialUsers}
Trial Users from Emails - ${engagement.usersWithConversions}
Email → Trial Rate - ${engagement.engagementRate.toFixed(1)}%

Emails by Type:
${emailTypesBreakdown.trim() || 'No data'}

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
        const type = item.emailType || 'Unknown';
        const withTrial = item.hasActiveTrial ? '✓ Trial' : '✗ No Trial';
        const count = item.count;
        const uniqueUsers = item.uniqueUsersCount;

        result += `  ${type} (${withTrial}): ${count} emails, ${uniqueUsers} users\n`;
    }
    return result.trim();
}
