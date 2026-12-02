import affiliateService from '../../services/AffiliateService';
import { elevateError } from '../../errors/elevateError';
import {
    RegisterAffiliateInput,
    LoginAffiliateInput,
    ChangeAffiliateCodeInput,
} from '../../generated/graphql';
import { TgApi } from '../../managers/tg/TgApi';
import { config } from '../../constants/config/env';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';

const affiliateMutationResolver = {
    Mutation: {
        registerAffiliate: async (
            _: unknown,
            { input }: { input: RegisterAffiliateInput }
        ) => {
            try {
                TgApi.sendMessage(
                    Number(config.TG_STATISTICS.CHAT_ID),
                    `New affiliate registered: ${input.email}
                    First Name: ${input.firstName}
                    Last Name: ${input.lastName}
                    `
                );
                return await affiliateService.registerAffiliate(input);
            } catch (err) {
                elevateError(err);
            }
        },

        loginAffiliate: async (
            _: unknown,
            { input }: { input: LoginAffiliateInput }
        ) => {
            try {
                return await affiliateService.loginAffiliate(input);
            } catch (err) {
                elevateError(err);
            }
        },

        changeAffiliateCode: withAuth(
            async (
                _: unknown,
                { input }: { input: ChangeAffiliateCodeInput },
                context: Context
            ) => {
                try {
                    return await affiliateService.changeAffiliateCode(
                        input,
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),

        checkAffiliateCode: async (
            _: unknown,
            { referralCode }: { referralCode: string }
        ) => {
            try {
                await affiliateService.checkAffiliateCode(referralCode);

                return true;
            } catch (err) {
                elevateError(err);
            }
        },
    },
};

export default affiliateMutationResolver;
