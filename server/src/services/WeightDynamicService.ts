import { AddWeightUpdateInput } from '../generated/graphql';
import WeightDynamicModel from '../models/WeightDynamicModel';
import UserInfoModel from '../models/UserInfoModel';
import userInfoService from './UserInfoService';
import { IWeightDynamic } from '../types/IWeightDynamic';

class WeightDynamicService {
    private model: typeof WeightDynamicModel = WeightDynamicModel;

    async getWeightDynamic(userId: string) {
        try {
            const weightDynamic = await this.model.findOne({ userId });
            if (!weightDynamic) {
                return await this.createWeightDynamic(userId);
            }
            return weightDynamic;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async addWeightUpdate(input: AddWeightUpdateInput, userId: string) {
        try {
            const { weightKg } = input;

            await this.getWeightDynamic(userId);

            const weightDynamic = await this.model.findOneAndUpdate(
                { userId },
                {
                    $set: { currentWeightKg: weightKg },
                    $push: {
                        weightStatistic: {
                            date: new Date(),
                            weightKg,
                        },
                    },
                },
                { new: true }
            );

            if (!weightDynamic) {
                throw new Error('Weight dynamic not found');
            }

            await userInfoService.changeUserInfo(
                { weightInKg: Math.round(weightKg) },
                userId
            );

            return true;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async deleteWeightDynamic(userId: string) {
        try {
            await this.model.deleteOne({ userId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    private async createWeightDynamic(userId: string): Promise<IWeightDynamic> {
        try {
            const userInfo = await userInfoService.getUserInfoWithCheck(userId);

            if (!userInfo) {
                throw new Error(
                    'User info not found. Please complete your profile first.'
                );
            }

            return await this.model.findOneAndUpdate(
                { userId },
                {
                    $set: {
                        startedWithWeightKg: userInfo.weightInKg,
                        goalWeightKg: userInfo.goalWeightInKg || userInfo.weightInKg,
                        currentWeightKg: userInfo.weightInKg,
                        weightStatistic: [
                            {
                                date: new Date(),
                                weightKg: userInfo.weightInKg,
                            },
                        ],
                    },
                },
                { new: true, upsert: true }
            );
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}

const weightDynamicService = new WeightDynamicService();
export default weightDynamicService;
