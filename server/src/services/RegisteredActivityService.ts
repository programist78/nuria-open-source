import {
    ChangeRegisteredActivityInput,
    CreateRegisteredActivityInput,
} from '../generated/graphql';
import RegisteredActivityModel from '../models/RegisteredActivityModel';

class RegisteredActivityService {
    private readonly model: typeof RegisteredActivityModel = RegisteredActivityModel;

    async getRegisteredActivity(registeredActivityId: string, userId: string) {
        try {
            const registeredActivity = await this.model.findOne({
                _id: registeredActivityId,
                userId,
            });
            if (!registeredActivity) {
                throw new Error(
                    'Sorry, registered activity not found, please contact support'
                );
            }
            return registeredActivity;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async createRegisteredActivity(
        input: CreateRegisteredActivityInput,
        userId: string
    ) {
        try {
            return await this.model.create({ ...input, userId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async changeRegisteredActivity(
        input: ChangeRegisteredActivityInput,
        userId: string
    ) {
        try {
            const registeredActivity = await this.model.findOneAndUpdate(
                { _id: input.registeredActivityId, userId },
                { $set: input }
            );
            if (!registeredActivity) {
                throw new Error(
                    'Sorry, registered activity not found, please contact support'
                );
            }
            return registeredActivity;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getRegisteredActivitiesByDateRange(
        userId: string,
        startDate: Date,
        endDate: Date
    ) {
        try {
            return await this.model
                .find({
                    userId,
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

    async deleteRegisteredActivity(
        registeredActivityId: string,
        userId: string
    ) {
        try {
            const registeredActivity = await this.model.findOneAndDelete({
                _id: registeredActivityId,
                userId,
            });
            if (!registeredActivity) {
                throw new Error(
                    'Sorry, registered activity not found, please contact support'
                );
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const registeredActivityService = new RegisteredActivityService();
export default registeredActivityService;
