import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import {
    ChangeUserInfoInput,
    SaveUserInfoInput,
    UnitSystem,
    UnitType,
} from '../../generated/graphql';
import userInfoService from '../../services/UserInfoService';
import weightDynamicService from '../../services/WeightDynamicService';
import waterTrackerSettingsService from '../../services/waterTracker/WaterTrackerSettingsService';

const userInfoMutationResolver = {
    Mutation: {
        saveUserInfo: withAuth(
            async (
                _: unknown,
                { input }: { input: SaveUserInfoInput },
                context: Context
            ) => {
                try {
                    await userInfoService.saveUserInfo(input, context.userId);
                    if (input.weightInKg) {
                        await weightDynamicService.addWeightUpdate(
                            { weightKg: input.weightInKg },
                            context.userId
                        );
                    }
                    if (input.unitSystem) {
                        await waterTrackerSettingsService.changeWaterTrackerSettings(
                            {
                                unitType:
                                    input.unitSystem === UnitSystem.Metric
                                        ? UnitType.Milliliter
                                        : UnitType.FluidOunce,
                            },
                            context.userId
                        );
                    }
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),

        changeUserInfo: withAuth(
            async (
                _: unknown,
                { input }: { input: ChangeUserInfoInput },
                context: Context
            ) => {
                try {
                    await userInfoService.changeUserInfo(input, context.userId);
                    if (input.weightInKg) {
                        await weightDynamicService.addWeightUpdate(
                            { weightKg: input.weightInKg },
                            context.userId
                        );
                    }
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default userInfoMutationResolver;
