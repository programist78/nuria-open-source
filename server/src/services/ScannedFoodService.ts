import { prompts } from '../constants/aIntelligence/prompts';
import {
    AddScannedFoodReviewInput,
    ChangeScannedFoodInput,
    ChangeUserInfoInput,
    IngredientInput,
    SaveUserInfoInput,
    ScanningStatus,
} from '../generated/graphql';
import ScannedFoodModel from '../models/ScannedFoodModel';
import { CreateScannedFoodUserIdInput } from '../types/sockets/CreateScannedFoodInput';
import chatGPTService from './ai/ChatGPTService';
import { TgApi } from '../managers/tg/TgApi';
import { config } from '../constants/config/env';

class ScannedFoodService {
    private model: typeof ScannedFoodModel = ScannedFoodModel;

    async getScannedFood(scannedFoodId: string, userId: string) {
        try {
            const scannedFood = await this.model.findOne({
                _id: scannedFoodId,
                userId,
            });
            if (!scannedFood) {
                throw new Error(
                    'Sorry, scanned food not found, please contact support'
                );
            }
            return scannedFood;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async createScannedFood(
        body: CreateScannedFoodUserIdInput
    ): Promise<{ status: ScanningStatus; id: string }> {
        try {
            const scannedFood = await this.model.create({
                ...body,
                status: ScanningStatus.InProgress,
            });

            const prompt = prompts.scanFood(
                body.language,
                body.foodDescription,
                body.userComment
            );

            const response = await chatGPTService.analyzeFood(
                prompt,
                body.imageUrl ? [body.imageUrl] : undefined,
                'high'
            );

            if (response.scanningError) {
                const status = ScanningStatus.Failed;
                scannedFood.status = status;
                scannedFood.scanningError = response.scanningError;
                await scannedFood.save();
                return { status, id: scannedFood._id.toString() };
            } else {
                const status = ScanningStatus.Completed;
                await this.model.findOneAndUpdate(
                    { _id: scannedFood._id },
                    { $set: { ...response, status } }
                );
                return { status, id: scannedFood._id.toString() };
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async fixScannedFood(
        userId: string,
        scannedFoodId: string,
        comment: string
    ): Promise<{ status: ScanningStatus; id: string }> {
        try {
            const scannedFood = await this.getScannedFood(
                scannedFoodId,
                userId
            );
            scannedFood.status = ScanningStatus.InProgress;
            await scannedFood.save();

            const prompt = prompts.fixScannedFood(scannedFood, comment);

            const response = await chatGPTService.analyzeFood(
                prompt,
                scannedFood?.imageUrl ? [scannedFood.imageUrl] : undefined
            );

            if (response.scanningError) {
                const status = ScanningStatus.Failed;
                scannedFood.status = status;
                scannedFood.scanningError = response.scanningError;
                await scannedFood.save();
                return { status, id: scannedFood._id.toString() };
            } else {
                const status = ScanningStatus.Completed;
                await this.model.findOneAndUpdate(
                    { _id: scannedFood._id },
                    { $set: { ...response, status } }
                );
                return { status, id: scannedFood._id.toString() };
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async changeScannedFoodIngredients(
        userId: string,
        scannedFoodId: string,
        newIngredients: IngredientInput[]
    ): Promise<{ status: ScanningStatus; id: string }> {
        try {
            const scannedFood = await this.getScannedFood(
                scannedFoodId,
                userId
            );
            scannedFood.status = ScanningStatus.InProgress;
            await scannedFood.save();

            const previousIngredients = scannedFood.ingredients || [];

            const prompt = prompts.changeScannedFoodIngredients(
                scannedFood,
                previousIngredients,
                newIngredients
            );

            const response = await chatGPTService.analyzeFood(
                prompt,
                scannedFood.imageUrl ? [scannedFood.imageUrl] : undefined
            );

            if (response.scanningError) {
                const status = ScanningStatus.Failed;
                scannedFood.status = status;
                scannedFood.scanningError = response.scanningError;
                await scannedFood.save();
                return { status, id: scannedFood._id.toString() };
            } else {
                const status = ScanningStatus.Completed;
                await this.model.findOneAndUpdate(
                    { _id: scannedFood._id },
                    {
                        $set: {
                            ...response,
                            ingredients: newIngredients,
                            status,
                        },
                    }
                );
                return { status, id: scannedFood._id.toString() };
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async changeScannedFood(input: ChangeScannedFoodInput, userId: string) {
        try {
            await this.changeFieldsForPortions(input, userId);

            const scannedFood = await this.model.findOneAndUpdate(
                { _id: input.scannedFoodId, userId },
                { $set: input }
            );
            if (!scannedFood) {
                throw new Error(
                    'Sorry, scanned food not found, please contact support'
                );
            }
            return scannedFood;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getScannedFoodsByDateRange(
        userId: string,
        startDate: Date,
        endDate: Date
    ) {
        try {
            return await this.model
                .find({
                    userId,
                    status: ScanningStatus.Completed,
                    createdAt: {
                        $gte: startDate,
                        $lte: endDate,
                    },
                })
                .sort({ createdAt: 1 });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async deleteScannedFood(scannedFoodId: string, userId: string) {
        try {
            const scannedFood = await this.model.findOneAndDelete({
                _id: scannedFoodId,
                userId,
            });
            if (!scannedFood) {
                throw new Error(
                    'Sorry, scanned food not found, please contact support'
                );
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async addScannedFoodReview(input: AddScannedFoodReviewInput, userId: string) {
        try {
            const scannedFood = await this.getScannedFood(input.scannedFoodId, userId);
            scannedFood.review = {
                ...input.review,
                addedAt: new Date(),
            };
            await scannedFood.save();

            if (input.review.feedback) {
                await TgApi.sendMessage(Number(config.TG_STATISTICS.CHAT_ID), `New review for scanned food

ScannedFood Title: ${scannedFood.title}
ScannedFood Id: ${scannedFood._id}
UserId: ${userId}
Feedback: ${input.review.feedback}
Stars: ${input.review.stars}
                `);
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }


    async getSuccessRateLastNDays(
        daysAgo: number,
        scanType?: 'text' | 'image'
    ): Promise<{ successRate: number; completed: number; failed: number }> {
        try {
            const dateStart = new Date();
            dateStart.setTime(
                dateStart.getTime() - daysAgo * 24 * 60 * 60 * 1000
            );

            const query: any = {
                createdAt: { $gte: dateStart },
                status: {
                    $in: [ScanningStatus.Completed, ScanningStatus.Failed],
                },
            };

            if (scanType === 'text') {
                query.foodDescription = { $exists: true, $ne: null };
            } else if (scanType === 'image') {
                query.imageUrl = { $exists: true, $nin: [null, ''] };
            }

            const completed = await this.model.countDocuments({
                ...query,
                status: ScanningStatus.Completed,
            });

            const failed = await this.model.countDocuments({
                ...query,
                status: ScanningStatus.Failed,
            });

            const total = completed + failed;
            const successRate = total > 0 ? (completed / total) * 100 : 0;

            return { successRate, completed, failed };
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    private async changeFieldsForPortions(
        input: ChangeScannedFoodInput,
        userId: string
    ) {
        try {
            if (input.portions) {
                const scannedFood = await this.getScannedFood(
                    input.scannedFoodId,
                    userId
                );
                const previousPortions = scannedFood.portions;
                if (previousPortions && previousPortions !== input.portions) {
                    const onePortionCalories =
                        scannedFood.calories! / previousPortions;
                    input.calories = onePortionCalories * input.portions;

                    const onePortionGrams =
                        (scannedFood?.grams ?? 0) / previousPortions;
                    input.grams = onePortionGrams * input.portions;

                    const onePortionProteinG =
                        scannedFood.proteinG! / previousPortions;
                    input.proteinG = onePortionProteinG * input.portions;

                    const onePortionCarbsG =
                        scannedFood.carbsG! / previousPortions;
                    input.carbsG = onePortionCarbsG * input.portions;

                    const onePortionFatsG =
                        scannedFood.fatsG! / previousPortions;
                    input.fatsG = onePortionFatsG * input.portions;

                    const onePortionFiberG =
                        scannedFood.fiberG! / previousPortions;
                    input.fiberG = onePortionFiberG * input.portions;

                    const onePortionSugarG =
                        scannedFood.sugarG! / previousPortions;
                    input.sugarG = onePortionSugarG * input.portions;

                    const onePortionSodiumMg =
                        scannedFood.sodiumMg! / previousPortions;
                    input.sodiumMg = onePortionSodiumMg * input.portions;
                }
            }

            return input;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getReviewsStatsLastNDays(daysAgo: number) {
        try {
            const dateStart = new Date();
            dateStart.setDate(dateStart.getDate() - daysAgo);

            const reviewsWithStars = await this.model.find({
                'review.addedAt': { $gte: dateStart },
                'review.stars': { $exists: true, $ne: null },
            }).select('review');

            const totalReviews = reviewsWithStars.length;
            const totalStars = reviewsWithStars.reduce((sum, food) => {
                return sum + (food.review?.stars || 0);
            }, 0);

            const averageStars = totalReviews > 0 ? totalStars / totalReviews : 0;

            return {
                totalReviews,
                averageStars: parseFloat(averageStars.toFixed(2)),
            };
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const scannedFoodService = new ScannedFoodService();
export default scannedFoodService;
