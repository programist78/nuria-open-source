import { prompts } from '../constants/aIntelligence/prompts';
import { config } from '../constants/config/env';
import { AddBarcodedFoodReviewInput, ChangeBarcodedFoodInput, IngredientInput, ScanningStatus } from '../generated/graphql';
import { TgApi } from '../managers/tg/TgApi';
import BarcodedFoodModel from '../models/BarcodedFoodModel';
import chatGPTService from './ai/ChatGPTService';
import barcodeDataService from './BarcodeDataService';

class BarcodedFoodService {
    private readonly model: typeof BarcodedFoodModel = BarcodedFoodModel;

    async getCountWithSkip(skip: number): Promise<number> {
        try {
            return await this.model.countDocuments().skip(skip);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getBarcodedFood(barcodedFoodId: string, userId: string) {
        try {
            const barcodedFood = await this.model.findOne({
                _id: barcodedFoodId,
                userId,
            });
            if (!barcodedFood) {
                throw new Error(
                    'Sorry, barcoded food not found, please contact support'
                );
            }
            return barcodedFood;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async createBarcodedFood(
        userId: string,
        imageUrl: string,
        barcode: string,
        createdAt: Date,
        language: string = 'English',
        userComment?: string
    ): Promise<{ status: ScanningStatus; id: string }> {
        try {
            const barcodedFood = await this.model.create({
                userId,
                imageUrl,
                status: ScanningStatus.InProgress,
                createdAt,
                userComment,
            });

            const barCodeData = await barcodeDataService.getBarcodeDataByCode(
                barcode,
            );

            if (barCodeData.isError || !barCodeData.data) {
                const status = ScanningStatus.Failed;
                barcodedFood.status = status;
                barcodedFood.scanningError = barCodeData.error;
                barcodedFood.barcode = barcode;
                await barcodedFood.save();
                return {
                    status,
                    id: barcodedFood._id.toString(),
                };
            } else {
                const status = ScanningStatus.Completed;
                const prompt = prompts.scanBarcode(
                    barCodeData.data,
                    language,
                    userComment,
                );
                const response = await chatGPTService.analyzeFood(
                    prompt,
                    imageUrl ? [imageUrl] : undefined
                );

                if (response.scanningError) {
                    const status = ScanningStatus.Failed;
                    barcodedFood.status = status;
                    barcodedFood.scanningError = response.scanningError;
                    await barcodedFood.save();

                    return { status, id: barcodedFood._id.toString() };
                }

                await this.model.findOneAndUpdate(
                    { _id: barcodedFood._id },
                    {
                        $set: {
                            title: response.title,
                            grams: response.grams,
                            calories: response.calories,
                            proteinG: response.proteinG,
                            carbsG: response.carbsG,
                            fatsG: response.fatsG,
                            fiberG: response.fiberG,
                            sugarG: response.sugarG,
                            sodiumMg: response.sodiumMg,
                            healthScore: response.healthScore,
                            ingredients: response.ingredients,
                            status,
                            barcode
                        },
                    },
                    { new: true }
                );
                return {
                    status,
                    id: barcodedFood._id.toString(),
                };
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async fixBarcodedFood(
        userId: string,
        barcodedFoodId: string,
        comment: string
    ): Promise<{ status: ScanningStatus; id: string }> {
        try {
            const barcodedFood = await this.getBarcodedFood(
                barcodedFoodId,
                userId
            );
            barcodedFood.status = ScanningStatus.InProgress;
            await barcodedFood.save();

            const prompt = prompts.fixBarcodedFood(barcodedFood, comment);

            const response = await chatGPTService.analyzeFood(prompt);

            if (response.scanningError) {
                const status = ScanningStatus.Failed;
                barcodedFood.status = status;
                await barcodedFood.save();
                return { status, id: barcodedFood._id.toString() };
            } else {
                const status = ScanningStatus.Completed;
                await this.model.findOneAndUpdate(
                    { _id: barcodedFood._id },
                    { $set: { ...response, status } }
                );
                return { status, id: barcodedFood._id.toString() };
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async addBarcodedFoodReview(input: AddBarcodedFoodReviewInput, userId: string) {
        try {
            const barcodedFood = await this.getBarcodedFood(input.barcodedFoodId, userId);
            barcodedFood.review = {
                ...input.review,
                addedAt: new Date(),
            };
            await barcodedFood.save();

            if (input.review.feedback) {
                await TgApi.sendMessage(Number(config.TG_STATISTICS.CHAT_ID), `New review for barcoded food

BarcodedFood Title: ${barcodedFood.title}
BarcodedFood Id: ${barcodedFood._id}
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

    async changeBarcodedFoodIngredients(
        userId: string,
        barcodedFoodId: string,
        newIngredients: IngredientInput[]
    ): Promise<{ status: ScanningStatus; id: string }> {
        try {
            const barcodedFood = await this.getBarcodedFood(
                barcodedFoodId,
                userId
            );
            barcodedFood.status = ScanningStatus.InProgress;
            await barcodedFood.save();

            const previousIngredients = barcodedFood.ingredients || [];

            const prompt = prompts.changeBarcodedFoodIngredients(barcodedFood, previousIngredients, newIngredients);

            const response = await chatGPTService.analyzeFood(prompt);

            if (response.scanningError) {
                const status = ScanningStatus.Failed;
                barcodedFood.status = status;
                await barcodedFood.save();
                return { status, id: barcodedFood._id.toString() };
            } else {
                const status = ScanningStatus.Completed;
                await this.model.findOneAndUpdate(
                    { _id: barcodedFood._id },
                    { $set: { ...response, ingredients: newIngredients, status } }
                );
                return { status, id: barcodedFood._id.toString() };
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async changeBarcodedFood(input: ChangeBarcodedFoodInput, userId: string) {
        try {
            const barcodedFood = await this.model.findOneAndUpdate(
                { _id: input.barcodedFoodId, userId },
                { $set: input }
            );
            if (!barcodedFood) {
                throw new Error(
                    'Sorry, barcoded food not found, please contact support'
                );
            }
            return barcodedFood;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async deleteBarcodedFood(barcodedFoodId: string, userId: string) {
        try {
            const barcodedFood = await this.model.findOneAndDelete({
                _id: barcodedFoodId,
                userId,
            });
            if (!barcodedFood) {
                throw new Error(
                    'Sorry, barcoded food not found, please contact support'
                );
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getBarcodedFoodsByDateRange(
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

    async getSuccessRateLastNDays(
        daysAgo: number
    ): Promise<{ successRate: number; completed: number; failed: number }> {
        try {
            const dateStart = new Date();
            dateStart.setTime(dateStart.getTime() - daysAgo * 24 * 60 * 60 * 1000);

            const query: any = {
                createdAt: { $gte: dateStart },
                status: { $in: [ScanningStatus.Completed, ScanningStatus.Failed] },
            };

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

const barcodedFoodService = new BarcodedFoodService();
export default barcodedFoodService;
