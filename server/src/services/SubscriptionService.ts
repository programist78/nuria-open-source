import SubscriptionModel from '../models/SubscriptionModel';
import { ISubscription } from '../types/ISubscription';
import { FilterQuery } from 'mongoose';

class SubscriptionService {
    private readonly model: typeof SubscriptionModel = SubscriptionModel;

    async getNumberSubscriptionsNDaysAgo(daysAgo: number) {
        try {
            const dateStart = new Date();
            dateStart.setTime(dateStart.getTime() - daysAgo * 24 * 60 * 60 * 1000);

            return await this.model.countDocuments({
                createdAt: {
                    $gte: dateStart,
                },
            });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getSubscriptionsWithFilter(filter: FilterQuery<ISubscription>): Promise<ISubscription[]> {
        try {
            return await this.model.find(filter);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getUserIdsWithSubscription(userIds: string[]): Promise<string[]> {
        try {
            if (userIds.length === 0) return [];

            const appUserIds = await this.model.distinct('appUserId', {
                appUserId: { $in: userIds },
            });

            return appUserIds.map((id: any) => id.toString());
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getSubscriptionByAppUserId(appUserId: string): Promise<ISubscription | null> {
        try {
            return await this.model.findOne({ appUserId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async createSubscription(input: any) {
        try {
            const subscription = await this.model.create(input);
            return subscription;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async updateSubscriptionByAppUserId(appUserId: string, updateData: any) {
        try {
            const subscription = await this.model.findOneAndUpdate(
                { appUserId },
                updateData,
                { new: true, upsert: true }
            );
            return subscription;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async findLatestSubscriptionByAppUserId(appUserId: string) {
        try {
            const subscription = await this.model
                .findOne({ appUserId })
                .sort({ eventTimestamp: -1 });
            return subscription;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getLatestSubscriptionsPerUserWithFilter(filter: FilterQuery<ISubscription>): Promise<ISubscription[]> {
        try {
            return await this.model.aggregate([
                { $match: filter },
                { $sort: { eventTimestamp: -1 } },
                {
                    $group: {
                        _id: '$appUserId',
                        doc: { $first: '$$ROOT' },
                    },
                },
                { $replaceRoot: { newRoot: '$doc' } },
            ]);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const subscriptionService = new SubscriptionService();
export default subscriptionService;
