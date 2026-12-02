import {
    ChangeWaterTrackerRecordInput,
    GetTodayWaterTrackerRecordInput,
} from '../../generated/graphql';
import WaterTrackerRecordModel from '../../models/waterTracker/WaterTrackerRecordModel';
import { getStartEndUtcDates } from '../../utils/date/getStartEndUtcDates';

class WaterTrackerRecordService {
    private readonly model: typeof WaterTrackerRecordModel = WaterTrackerRecordModel;

    async getTodayWaterTrackerRecord(
        input: GetTodayWaterTrackerRecordInput,
        userId: string
    ) {
        try {
            const { startOfDayUTC, endOfDayUTC } = getStartEndUtcDates(
                new Date().toString(),
                input.offsetMin
            );

            const todayWaterTrackerRecord = await this.model.findOne({
                userId,
                createdAt: {
                    $gte: startOfDayUTC,
                    $lt: endOfDayUTC,
                },
            });
            if (!todayWaterTrackerRecord) {
                return await this.createWaterTrackerRecord(userId);
            }
            return todayWaterTrackerRecord;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async changeWaterTrackerRecord(
        input: ChangeWaterTrackerRecordInput,
        userId: string
    ) {
        try {
            const todayWaterTrackerRecord = await this.model.findOneAndUpdate(
                { _id: input.waterTrackerRecordId, userId },
                { $set: input }
            );
            if (!todayWaterTrackerRecord) {
                await this.createWaterTrackerRecord(userId);
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    private async createWaterTrackerRecord(userId: string) {
        try {
            return await this.model.create({
                userId,
            });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const waterTrackerRecordService = new WaterTrackerRecordService();
export default waterTrackerRecordService;
