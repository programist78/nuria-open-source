import type {
    DayStatistic,
    GetHomeStatisticByDayInput,
    GetStatisticsByDateRangeInput,
} from '../generated/graphql';
import { toFloat } from '../utils';
import { getStartEndUtcDates } from '../utils/date/getStartEndUtcDates';
import {
    averageMealHealthScore,
    sumCalories,
    sumMealNutrition,
} from '../utils/nutrition/summarizeNutrition';
import barcodedFoodService from './BarcodedFoodService';
import dailyRecommendationsService from './DailyRecommendationsService';
import registeredActivityService from './RegisteredActivityService';
import scannedFoodService from './ScannedFoodService';

const DAY_MS = 24 * 60 * 60 * 1000;

function entriesInPeriod<T extends { createdAt: Date | string }>(
    entries: readonly T[],
    start: Date,
    end: Date
): T[] {
    return entries.filter(({ createdAt }) => {
        const date = new Date(createdAt);
        return date >= start && date <= end;
    });
}

function dailyNutrient(dailyNorm: number, consumed: number) {
    return { dailyNorm, left: toFloat(Math.max(0, dailyNorm - consumed)) };
}

class HomeStatisticService {
    private async loadPeriod(userId: string, start: Date, end: Date) {
        const [scannedFoods, barcodedFoods, registeredActivities, recommendations] =
            await Promise.all([
                scannedFoodService.getScannedFoodsByDateRange(userId, start, end),
                barcodedFoodService.getBarcodedFoodsByDateRange(userId, start, end),
                registeredActivityService.getRegisteredActivitiesByDateRange(userId, start, end),
                dailyRecommendationsService.getDailyRecommendations(userId),
            ]);

        return { scannedFoods, barcodedFoods, registeredActivities, recommendations };
    }

    async getHomeStatisticByDay(input: GetHomeStatisticByDayInput, userId: string) {
        try {
            const { dateDay, offsetMin } = input;
            const { startOfDayUTC, endOfDayUTC } = getStartEndUtcDates(dateDay, offsetMin);
            const { scannedFoods, barcodedFoods, registeredActivities, recommendations } =
                await this.loadPeriod(userId, startOfDayUTC, endOfDayUTC);

            const consumed = sumMealNutrition(scannedFoods, barcodedFoods);
            const caloriesBurned = sumCalories(registeredActivities);

            return {
                calories: dailyNutrient(
                    recommendations.calories + caloriesBurned || 0,
                    consumed.calories
                ),
                protein: dailyNutrient(recommendations.protein || 0, consumed.protein),
                carbs: dailyNutrient(recommendations.carbs || 0, consumed.carbs),
                fats: dailyNutrient(recommendations.fats || 0, consumed.fats),
                fiber: dailyNutrient(recommendations.fiber || 0, consumed.fiber),
                sugar: dailyNutrient(recommendations.sugar || 0, consumed.sugar),
                sodium: dailyNutrient(recommendations.sodium || 0, consumed.sodium),
                healthScore: toFloat(averageMealHealthScore(scannedFoods, barcodedFoods)),
                scannedFoods,
                barcodedFoods,
                registeredActivities,
            };
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getStatisticsByDateRange(input: GetStatisticsByDateRangeInput, userId: string) {
        try {
            const { offsetMin, startDate, endDate } = input;
            const offsetMs = offsetMin * 60 * 1000;
            const start = new Date(startDate);
            const end = new Date(endDate);
            const startDateUTC = new Date(start.getTime() - offsetMs);
            const endDateUTC = new Date(end.getTime() - offsetMs + (DAY_MS - 1));

            const { scannedFoods, barcodedFoods, registeredActivities, recommendations } =
                await this.loadPeriod(userId, startDateUTC, endDateUTC);

            const consumedCalories =
                sumCalories(scannedFoods) + sumCalories(barcodedFoods) -
                sumCalories(registeredActivities);
            const daysCount = Math.ceil((end.getTime() - start.getTime()) / DAY_MS) + 1;
            const dailyNorm = (recommendations.calories || 0) * daysCount;
            const days: DayStatistic[] = [];

            for (let day = 0; day < daysCount; day++) {
                const date = new Date(start);
                date.setDate(start.getDate() + day);
                const { startOfDayUTC, endOfDayUTC } = getStartEndUtcDates(date, offsetMin);

                const consumed = sumMealNutrition(
                    entriesInPeriod(scannedFoods, startOfDayUTC, endOfDayUTC),
                    entriesInPeriod(barcodedFoods, startOfDayUTC, endOfDayUTC)
                );
                const burned = sumCalories(
                    entriesInPeriod(registeredActivities, startOfDayUTC, endOfDayUTC)
                );

                days.push({
                    date,
                    calories: consumed.calories - burned,
                    protein: consumed.protein,
                    carbs: consumed.carbs,
                    fats: consumed.fats,
                });
            }

            return {
                calories: { dailyNorm, left: Math.max(0, dailyNorm - consumedCalories) },
                days,
            };
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}

const homeStatisticService = new HomeStatisticService();
export default homeStatisticService;
