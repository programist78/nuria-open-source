import { ChangeUserInfoInput, SaveUserInfoInput } from '../generated/graphql';
import UserInfoModel from '../models/UserInfoModel';
import affiliateService from './AffiliateService';

class UserInfoService {
    private readonly model: typeof UserInfoModel = UserInfoModel;

    async getUserInfoWithCheck(userId: string) {
        try {
            const userInfo = await this.getUserInfo(userId);
            if (!userInfo) {
                throw new Error(
                    'Sorry, user info not found, please contact support'
                );
            }
            return userInfo;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getUserInfo(userId: string) {
        try {
            return await this.model.findOne({ userId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async checkIsOnboardingCompleted(userId: string): Promise<boolean> {
        try {
            const userInfo = await this.model.findOne({ userId });

            return !!userInfo;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async saveUserInfo(input: SaveUserInfoInput, userId: string) {
        try {
            if (input.referralCode) {
                await affiliateService.addReferralUserId(
                    input.referralCode,
                    userId
                );
            }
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

    async changeUserInfo(input: ChangeUserInfoInput, userId: string) {
        try {
            const userInfo = await this.model.findOneAndUpdate(
                { userId },
                { $set: input }
            );
            if (!userInfo) {
                throw new Error(
                    'Sorry, user info not found, please contact support'
                );
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async deleteUserInfo(userId: string) {
        try {
            await this.model.deleteOne({ userId });
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const userInfoService = new UserInfoService();
export default userInfoService;
