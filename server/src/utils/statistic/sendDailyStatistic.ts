import { config } from '../../constants/config/env';
import { elevateError } from '../../errors/elevateError';
import { TgApi } from '../../managers/tg/TgApi';
import { userService } from '../../services';
import barcodedFoodService from '../../services/BarcodedFoodService';
import dailyLimitationsService from '../../services/DailyLimitationsService';
import scannedFoodService from '../../services/ScannedFoodService';
import subscriptionService from '../../services/SubscriptionService';
import {
    formatRegistrationSourceStats,
    getRegistrationSourceStats,
} from './registrationSourceStats';

export const sendDailyStatistic = async () => {
    try {
        const newUsers24h = await userService.getNewUsersNDaysAgo(1);
        const registrationSourceStats = await getRegistrationSourceStats(
            newUsers24h.map((user) => user._id),
            newUsers24h.length
        );
        const registrationSourceText =
            formatRegistrationSourceStats(registrationSourceStats);

        const textScanningStats =
            await scannedFoodService.getSuccessRateLastNDays(1, 'text');
        const imageScanningStats =
            await scannedFoodService.getSuccessRateLastNDays(1, 'image');
        const barcodeScanningStats =
            await barcodedFoodService.getSuccessRateLastNDays(1);

        const createdTrials =
            await subscriptionService.getNumberSubscriptionsNDaysAgo(1);

        const sentMessagesToFoodHelper =
            await dailyLimitationsService.getUniqueUsersLimitationsInLastNDays(1, 'usedChatMessage');

        const scannedFoodReviewsStats =
            await scannedFoodService.getReviewsStatsLastNDays(1);
        const barcodedFoodReviewsStats =
            await barcodedFoodService.getReviewsStatsLastNDays(1);

        const message = `
📊 Daily Statistic (last 24 hours)

Registrations - ${newUsers24h.length}
By source:
${registrationSourceText}

Created Trials - ${createdTrials}

Success rate:
Food scanning (text) - ${textScanningStats.successRate.toFixed(1)}% (${
            textScanningStats.completed
        }/${textScanningStats.completed + textScanningStats.failed})
Food scanning (image) - ${imageScanningStats.successRate.toFixed(1)}% (${
            imageScanningStats.completed
        }/${imageScanningStats.completed + imageScanningStats.failed})
Barcode scanning - ${barcodeScanningStats.successRate.toFixed(1)}% (${
            barcodeScanningStats.completed
        }/${barcodeScanningStats.completed + barcodeScanningStats.failed})

Usages:
Sent messages to Food Helper - ${sentMessagesToFoodHelper}

Reviews:
Scanned Food - ${scannedFoodReviewsStats.totalReviews} reviews (avg: ${scannedFoodReviewsStats.averageStars}⭐)
Barcoded Food - ${barcodedFoodReviewsStats.totalReviews} reviews (avg: ${barcodedFoodReviewsStats.averageStars}⭐)
        `.trim();

        TgApi.sendMessage(Number(config.TG_STATISTICS.CHAT_ID), message);
    } catch (error) {
        elevateError(error);
    }
};
