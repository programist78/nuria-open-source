import { FilterQuery } from 'mongoose';
import { elevateError } from '../errors/elevateError';
import {
    ChangeDailyNotificationsInput,
    ChangeNotificationInput,
    NotificationType,
} from '../generated/graphql';
import NotificationsModel from '../models/NotificationsModel';
import { INotification } from '../types';

class NotificationsService {
    private model: typeof NotificationsModel = NotificationsModel;

    async getActiveNotificationsWithFilter(
        filter: FilterQuery<INotification>
    ): Promise<INotification[]> {
        try {
            return await this.model.find({ isActive: true, ...filter });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getNotification(userId: string) {
        try {
            const notification = await this.model.findOne({ userId });
            if (!notification) {
                return await this.initializeNotification(userId);
            }
            return notification;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async initializeNotification(userId: string) {
        try {
            return await this.model.create({ userId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async changeNotification(input: ChangeNotificationInput, userId: string) {
        try {
            await this.setUnActiveSameNotifications(input?.token);
            return await this.model.findOneAndUpdate(
                { userId },
                {
                    ...input,
                    isActive: true,
                },
                {
                    new: true,
                    upsert: true,
                }
            );
        } catch (error) {
            elevateError(error);
        }
    }

    async changeDailyNotifications(
        input: ChangeDailyNotificationsInput,
        userId: string
    ) {
        try {
            const notificationWithTime =
                input.notificationWithTime
                    ?.filter(
                        (
                            item
                        ): item is NonNullable<
                            NonNullable<
                                ChangeDailyNotificationsInput['notificationWithTime']
                            >[number]
                        > => item != null
                    )
                    .map((item) => ({
                        type: item.type,
                        time: item.time,
                        lastSentAt: null,
                    }))

            return await this.model.findOneAndUpdate(
                { userId },
                {
                    isActive: true,
                    dailyNotifications: {
                        isActive: input.isActive,
                        notificationWithTime,
                    },
                },
                {
                    new: true,
                    upsert: true,
                }
            );
        } catch (error) {
            elevateError(error);
        }
    }

    private async setUnActiveSameNotifications(token?: string | null) {
        try {
            if (token) {
                await this.model.updateMany(
                    { token, isActive: true },
                    { isActive: false }
                );
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const notificationsService = new NotificationsService();
export default notificationsService;
