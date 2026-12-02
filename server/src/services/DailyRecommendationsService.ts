import {
    ChangeDailyRecommendationsInput,
    GetAppropriateDailyRecommendationsInput,
    SaveDailyRecommendationsInput,
} from '../generated/graphql';
import DailyRecommendationsModel from '../models/DailyRecommendationsModel';

class DailyRecommendationsService {
    private model: typeof DailyRecommendationsModel = DailyRecommendationsModel;

    async getDailyRecommendations(userId: string) {
        try {
            console.log('userId', userId);
            const dailyRecommendations = await this.model.findOne({ userId });
            if (!dailyRecommendations) {
                throw new Error(
                    'Sorry, daily recommendations not found, please contact support'
                );
            }
            return dailyRecommendations;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async saveDailyRecommendations(
        input: SaveDailyRecommendationsInput,
        userId: string
    ) {
        try {
            await this.model.updateOne(
                { userId },
                { $set: input },
                { upsert: true }
            );
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async changeDailyRecommendations(
        input: ChangeDailyRecommendationsInput,
        userId: string
    ) {
        try {
            const dailyRecommendations = await this.model.findOneAndUpdate(
                { userId },
                { $set: input }
            );
            if (!dailyRecommendations) {
                throw new Error(
                    'Sorry, daily recommendations not found, please contact support'
                );
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async deleteDailyRecommendations(userId: string) {
        try {
            await this.model.deleteOne({ userId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const dailyRecommendationsService = new DailyRecommendationsService();
export default dailyRecommendationsService;
