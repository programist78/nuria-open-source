import OnboardingCompletionModel from '../models/OnboardingCompletionModel';
import { v4 as uuidv4 } from 'uuid';

const ONBOARDING_COMPLETION_FINAL_STEP = 109;

class OnboardingCompletionService {
    private readonly model: typeof OnboardingCompletionModel = OnboardingCompletionModel;

    async changeOnboardingCompletion(uniqueId: string, step: number) {
        try {
            const onboardingCompletion = await this.model.findOneAndUpdate({ uniqueId }, { $set: { step } }, { new: true });
            if (!onboardingCompletion) {
                return await this.createOnboardingCompletion();
            }

            return onboardingCompletion;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async createOnboardingCompletion() {
        try {
            const uniqueId = uuidv4();
            const existingOnboardingCompletion = await this.model.findOne({ uniqueId });
            if (existingOnboardingCompletion) {
                return await this.model.create({ uniqueId: `${uniqueId}-${Date.now()}` });
            }

            return await this.model.create({ uniqueId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getWeeklyCompletionStats(days: number = 7) {
        try {
            const dateFrom = new Date();
            dateFrom.setDate(dateFrom.getDate() - days);

            const [startedCount, completedCount, topDropOffSteps] =
                await Promise.all([
                    this.model.countDocuments({ createdAt: { $gte: dateFrom } }),
                    this.model.countDocuments({
                        createdAt: { $gte: dateFrom },
                        step: ONBOARDING_COMPLETION_FINAL_STEP,
                    }),
                    this.model.aggregate<{
                        _id: number;
                        usersCount: number;
                    }>([
                        {
                            $match: {
                                createdAt: { $gte: dateFrom },
                                step: { $ne: ONBOARDING_COMPLETION_FINAL_STEP },
                            },
                        },
                        {
                            $group: {
                                _id: '$step',
                                usersCount: { $sum: 1 },
                            },
                        },
                        { $sort: { usersCount: -1, _id: 1 } },
                        { $limit: 3 },
                    ]),
                ]);

            return {
                startedCount,
                completedCount,
                completionRate:
                    startedCount > 0
                        ? (completedCount / startedCount) * 100
                        : 0,
                topDropOffSteps: topDropOffSteps.map((stepInfo) => ({
                    step: stepInfo._id,
                    usersCount: stepInfo.usersCount,
                    percentOfStarted:
                        startedCount > 0
                            ? (stepInfo.usersCount / startedCount) * 100
                            : 0,
                })),
            };
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const onboardingCompletionService = new OnboardingCompletionService();
export default onboardingCompletionService;
