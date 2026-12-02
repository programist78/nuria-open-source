import {
    DayStatistic,
    GetHomeStatisticByDayInput,
    GetStatisticsByDateRangeInput,
} from '../generated/graphql';
import scannedFoodService from './ScannedFoodService';
import barcodedFoodService from './BarcodedFoodService';
import registeredActivityService from './RegisteredActivityService';
import dailyRecommendationsService from './DailyRecommendationsService';
import { getStartEndUtcDates } from '../utils/date/getStartEndUtcDates';
import { toFloat } from '../utils';

interface DailyNormAndLeft {
    dailyNorm: number;
    left: number;
}

class HomeStatisticService {
    async getHomeStatisticByDay(
        input: GetHomeStatisticByDayInput,
        userId: string
    ) {
        try {
            const { offsetMin, dateDay } = input;

            // Calculate start and end of the day in user's timezone
            // dateDay comes as a date string, e.g. "2025-11-04"
            // We need to interpret it as midnight in user's timezone, then convert to UTC
            const { startOfDayUTC, endOfDayUTC } = getStartEndUtcDates(
                dateDay,
                offsetMin
            );

            // Get data for the specified day
            const [
                scannedFoods,
                barcodedFoods,
                registeredActivities,
                dailyRecommendations,
            ] = await Promise.all([
                scannedFoodService.getScannedFoodsByDateRange(
                    userId,
                    startOfDayUTC,
                    endOfDayUTC
                ),
                barcodedFoodService.getBarcodedFoodsByDateRange(
                    userId,
                    startOfDayUTC,
                    endOfDayUTC
                ),
                registeredActivityService.getRegisteredActivitiesByDateRange(
                    userId,
                    startOfDayUTC,
                    endOfDayUTC
                ),
                dailyRecommendationsService.getDailyRecommendations(userId),
            ]);

            // Calculate totals from scannedFoods
            const scannedTotals = {
                calories: scannedFoods.reduce(
                    (sum, food) => sum + (food.calories || 0),
                    0
                ),
                protein: scannedFoods.reduce(
                    (sum, food) => sum + (food.proteinG || 0),
                    0
                ),
                carbs: scannedFoods.reduce(
                    (sum, food) => sum + (food.carbsG || 0),
                    0
                ),
                fats: scannedFoods.reduce(
                    (sum, food) => sum + (food.fatsG || 0),
                    0
                ),
                fiber: scannedFoods.reduce(
                    (sum, food) => sum + (food.fiberG || 0),
                    0
                ),
                sugar: scannedFoods.reduce(
                    (sum, food) => sum + (food.sugarG || 0),
                    0
                ),
                sodium: scannedFoods.reduce(
                    (sum, food) => sum + (food.sodiumMg || 0),
                    0
                ),
            };

            // Calculate totals from barcodedFoods
            const barcodedTotals = {
                calories: barcodedFoods.reduce(
                    (sum, food) => sum + (food.calories || 0),
                    0
                ),
                protein: barcodedFoods.reduce(
                    (sum, food) => sum + (food.proteinG || 0),
                    0
                ),
                carbs: barcodedFoods.reduce(
                    (sum, food) => sum + (food.carbsG || 0),
                    0
                ),
                fats: barcodedFoods.reduce(
                    (sum, food) => sum + (food.fatsG || 0),
                    0
                ),
                fiber: barcodedFoods.reduce(
                    (sum, food) => sum + (food.fiberG || 0),
                    0
                ),
                sugar: barcodedFoods.reduce(
                    (sum, food) => sum + (food.sugarG || 0),
                    0
                ),
                sodium: barcodedFoods.reduce(
                    (sum, food) => sum + (food.sodiumMg || 0),
                    0
                ),
            };

            // Calculate totals from registeredActivities (calories burned)
            const activitiesTotalCalories = registeredActivities.reduce(
                (sum, activity) => sum + (activity.calories || 0),
                0
            );

            // Calculate health score
            const scannedHealthScores = scannedFoods
                .filter(
                    (food) =>
                        food.healthScore !== undefined &&
                        food.healthScore !== null
                )
                .map((food) => food.healthScore!);

            const barcodedHealthScores = barcodedFoods
                .filter(
                    (food) =>
                        food.healthScore !== undefined &&
                        food.healthScore !== null
                )
                .map((food) => food.healthScore!);

            const allHealthScores = [
                ...scannedHealthScores,
                ...barcodedHealthScores,
            ];
            const healthScore =
                allHealthScores.length > 0
                    ? toFloat(
                          allHealthScores.reduce(
                              (sum, score) => sum + score,
                              0
                          ) / allHealthScores.length
                      )
                    : 0;

            // Calculate left values
            const calculateLeft = (
                dailyNorm: number,
                consumed: number
            ): DailyNormAndLeft => {
                const left = toFloat(Math.max(0, dailyNorm - consumed));
                return { dailyNorm, left };
            };

            const calories = calculateLeft(
                dailyRecommendations.calories + activitiesTotalCalories || 0,
                (scannedTotals.calories +
                    barcodedTotals.calories)
            );

            const protein = calculateLeft(
                dailyRecommendations.protein || 0,
                scannedTotals.protein + barcodedTotals.protein
            );

            const carbs = calculateLeft(
                dailyRecommendations.carbs || 0,
                scannedTotals.carbs + barcodedTotals.carbs
            );

            const fats = calculateLeft(
                dailyRecommendations.fats || 0,
                scannedTotals.fats + barcodedTotals.fats
            );

            const fiber = calculateLeft(
                dailyRecommendations.fiber || 0,
                scannedTotals.fiber + barcodedTotals.fiber
            );

            const sugar = calculateLeft(
                dailyRecommendations.sugar || 0,
                scannedTotals.sugar + barcodedTotals.sugar
            );

            const sodium = calculateLeft(
                dailyRecommendations.sodium || 0,
                scannedTotals.sodium + barcodedTotals.sodium
            );

            return {
                calories,
                protein,
                carbs,
                fats,
                fiber,
                sugar,
                sodium,
                healthScore,
                scannedFoods,
                barcodedFoods,
                registeredActivities,
            };
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getStatisticsByDateRange(
        input: GetStatisticsByDateRangeInput,
        userId: string
    ) {
        try {
            const { offsetMin, startDate, endDate } = input;

            // Convert dates to UTC
            const offsetMs = offsetMin * 60 * 1000;
            const startDateUTC = new Date(
                new Date(startDate).getTime() - offsetMs
            );
            const endDateUTC = new Date(
                new Date(endDate).getTime() - offsetMs + 86399999
            ); // Add 23:59:59.999

            // Get all data for the date range
            const [
                scannedFoods,
                barcodedFoods,
                registeredActivities,
                dailyRecommendations,
            ] = await Promise.all([
                scannedFoodService.getScannedFoodsByDateRange(
                    userId,
                    startDateUTC,
                    endDateUTC
                ),
                barcodedFoodService.getBarcodedFoodsByDateRange(
                    userId,
                    startDateUTC,
                    endDateUTC
                ),
                registeredActivityService.getRegisteredActivitiesByDateRange(
                    userId,
                    startDateUTC,
                    endDateUTC
                ),
                dailyRecommendationsService.getDailyRecommendations(userId),
            ]);

            // Calculate total calories for the entire period
            const totalScannedCalories = scannedFoods.reduce(
                (sum, food) => sum + (food.calories || 0),
                0
            );
            const totalBarcodedCalories = barcodedFoods.reduce(
                (sum, food) => sum + (food.calories || 0),
                0
            );
            const totalActivitiesCalories = registeredActivities.reduce(
                (sum, activity) => sum + (activity.calories || 0),
                0
            );

            // Calculate total calories consumed minus burned
            const totalConsumedCalories =
                totalScannedCalories +
                totalBarcodedCalories -
                totalActivitiesCalories;

            // Calculate days count in range
            const start = new Date(startDate);
            const end = new Date(endDate);
            const daysCount =
                Math.ceil(
                    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
                ) + 1;

            // Total daily norm for the period
            const totalDailyNorm =
                (dailyRecommendations.calories || 0) * daysCount;

            const calculateLeft = (
                dailyNorm: number,
                consumed: number
            ): DailyNormAndLeft => {
                const left = Math.max(0, dailyNorm - consumed);
                return { dailyNorm, left };
            };

            // Create days array with statistics for each day
            const days: DayStatistic[] = [];

            for (let i = 0; i < daysCount; i++) {
                const currentDate = new Date(start);
                currentDate.setDate(start.getDate() + i);

                // Calculate start and end of current day in UTC
                const dayStart = new Date(currentDate);
                dayStart.setUTCHours(0, 0, 0, 0);
                const dayStartUTC = new Date(dayStart.getTime() - offsetMs);

                const dayEnd = new Date(currentDate);
                dayEnd.setUTCHours(23, 59, 59, 999);
                const dayEndUTC = new Date(dayEnd.getTime() - offsetMs);

                // Filter foods and activities for this specific day
                const dayScannedFoods = scannedFoods.filter((food) => {
                    const foodDate = new Date(food.createdAt);
                    return foodDate >= dayStartUTC && foodDate <= dayEndUTC;
                });

                const dayBarcodedFoods = barcodedFoods.filter((food) => {
                    const foodDate = new Date(food.createdAt);
                    return foodDate >= dayStartUTC && foodDate <= dayEndUTC;
                });

                const dayActivities = registeredActivities.filter(
                    (activity) => {
                        const activityDate = new Date(activity.createdAt);
                        return (
                            activityDate >= dayStartUTC &&
                            activityDate <= dayEndUTC
                        );
                    }
                );

                // Calculate totals for this day
                const dayScannedCalories = dayScannedFoods.reduce(
                    (sum, food) => sum + (food.calories || 0),
                    0
                );
                const dayBarcodedCalories = dayBarcodedFoods.reduce(
                    (sum, food) => sum + (food.calories || 0),
                    0
                );
                const dayActivitiesCalories = dayActivities.reduce(
                    (sum, activity) => sum + (activity.calories || 0),
                    0
                );

                const dayScannedProtein = dayScannedFoods.reduce(
                    (sum, food) => sum + (food.proteinG || 0),
                    0
                );
                const dayBarcodedProtein = dayBarcodedFoods.reduce(
                    (sum, food) => sum + (food.proteinG || 0),
                    0
                );

                const dayScannedCarbs = dayScannedFoods.reduce(
                    (sum, food) => sum + (food.carbsG || 0),
                    0
                );
                const dayBarcodedCarbs = dayBarcodedFoods.reduce(
                    (sum, food) => sum + (food.carbsG || 0),
                    0
                );

                const dayScannedFats = dayScannedFoods.reduce(
                    (sum, food) => sum + (food.fatsG || 0),
                    0
                );
                const dayBarcodedFats = dayBarcodedFoods.reduce(
                    (sum, food) => sum + (food.fatsG || 0),
                    0
                );

                days.push({
                    date: currentDate,
                    calories:
                        dayScannedCalories +
                        dayBarcodedCalories -
                        dayActivitiesCalories,
                    protein: dayScannedProtein + dayBarcodedProtein,
                    carbs: dayScannedCarbs + dayBarcodedCarbs,
                    fats: dayScannedFats + dayBarcodedFats,
                });
            }

            return {
                calories: calculateLeft(totalDailyNorm, totalConsumedCalories),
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
