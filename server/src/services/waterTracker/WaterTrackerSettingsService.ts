import { ChangeWaterTrackerSettingsInput } from '../../generated/graphql';
import WaterTrackerSettingsModel from '../../models/waterTracker/WaterTrackerSettingsModel';

class WaterTrackerSettingsService {
    private readonly model: typeof WaterTrackerSettingsModel = WaterTrackerSettingsModel;

    async getWaterTrackerSettings(userId: string) {
        try {
            const waterTrackerSettings = await this.model.findOne({ userId });
            if (!waterTrackerSettings) {
                return await this.createWaterTrackerSettings(userId);
            }
            return waterTrackerSettings;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async changeWaterTrackerSettings(
        input: ChangeWaterTrackerSettingsInput,
        userId: string
    ) {
        try {
            const waterTrackerSettings = await this.model.findOneAndUpdate(
                { userId },
                { $set: input }
            );
            if (!waterTrackerSettings) {
                return await this.createWaterTrackerSettings(userId);
            }
            return waterTrackerSettings;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    private async createWaterTrackerSettings(userId: string) {
        try {
            return await this.model.create({ userId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const waterTrackerSettingsService = new WaterTrackerSettingsService();
export default waterTrackerSettingsService;
