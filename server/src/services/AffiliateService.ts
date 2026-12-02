import AffiliateModel from '../models/AffiliateModel';
import authService from './AuthService';
import { elevateError } from '../errors/elevateError';
import { IAffiliate } from '../types/IAffiliate';
import {
    RegisterAffiliateInput,
    LoginAffiliateInput,
    AffiliateAuthResponse,
    ChangeAffiliateCodeInput,
} from '../generated/graphql';
import { createPasswordHash, comparePasswordHash } from '../utils';
import {
    getCommissionForProduct,
    SIX_MONTHS_MS,
} from '../constants/affiliate/commissions';

class AffiliateService {
    private model: typeof AffiliateModel = AffiliateModel;

    async getAffiliateByEmail(email: string): Promise<IAffiliate | null> {
        return await this.model.findOne({ email });
    }

    async getAffiliateByToken(token: string): Promise<AffiliateAuthResponse> {
        try {
            const affiliateId = authService.getUserIdFromToken(token);
            const affiliate = await this.model.findById(affiliateId);
            if (!affiliate) {
                throw new Error('Affiliate not found');
            }

            return this.toAffiliateAuthResponse(affiliate);
        } catch (err) {
            elevateError(err);
            throw err;
        }
    }

    async registerAffiliate(
        input: RegisterAffiliateInput
    ): Promise<AffiliateAuthResponse> {
        try {
            const existingAffiliate = await this.getAffiliateByEmail(
                input.email
            );
            if (existingAffiliate) {
                throw new Error('Affiliate with this email already exists');
            }

            const passwordHash = await createPasswordHash(input.password);

            const numberOfExistingAffiliates =
                await this.model.countDocuments();
            const referralCode = `NUR${numberOfExistingAffiliates + 1}`;

            const newAffiliate = await this.model.create({
                firstName: input.firstName,
                lastName: input.lastName,
                email: input.email,
                passwordHash,
                referralCode,
            });

            return this.toAffiliateAuthResponse(newAffiliate);
        } catch (error) {
            elevateError(error);
            throw error;
        }
    }

    async loginAffiliate(
        input: LoginAffiliateInput
    ): Promise<AffiliateAuthResponse> {
        try {
            const affiliate = await this.getAffiliateByEmail(input.email);
            if (!affiliate) {
                throw new Error('Invalid email or password');
            }

            const isPasswordValid = await comparePasswordHash(
                input.password,
                affiliate.passwordHash
            );
            if (!isPasswordValid) {
                throw new Error('Invalid email or password');
            }

            return this.toAffiliateAuthResponse(affiliate);
        } catch (error) {
            elevateError(error);
            throw error;
        }
    }

    async changeAffiliateCode(
        input: ChangeAffiliateCodeInput,
        userId: string
    ): Promise<boolean> {
        try {
            const existingAffiliate = await this.model.findOne({
                referralCode: input.referralCode,
            });
            if (existingAffiliate) {
                throw new Error(
                    'Affiliate with this referral code already exists'
                );
            }

            const affiliate = await this.model.findByIdAndUpdate(userId, {
                $set: { referralCode: input.referralCode },
            });

            if (!affiliate) {
                throw new Error('Affiliate not found');
            }

            return true;
        } catch (error) {
            elevateError(error);
            throw error;
        }
    }

    async checkAffiliateCode(referralCode: string): Promise<void> {
        try {
            const affiliate = await this.model.findOne({ referralCode });
            if (!affiliate) {
                throw new Error('This refferal code is not exist');
            }
        } catch (error) {
            elevateError(error);
            throw error;
        }
    }

    async addReferralUserId(referralCode: string, userId: string) {
        try {
            await this.model.updateOne(
                { referralCode },
                { $addToSet: { referralUserIds: userId } }
            );
        } catch (error) {
            elevateError(error);
            throw error;
        }
    }

    /**
     * Process affiliate commission for a user payment
     * Commission is only paid within 6 months from first conversion
     * Commission amount is fixed based on product type
     */
    async processAffiliateCommission(
        userId: string,
        productId: string
    ): Promise<void> {
        try {
            // Get commission for this product
            const commission = getCommissionForProduct(productId);

            if (commission === 0) {
                console.log(
                    `⚠️ No commission configured for product: ${productId}`
                );
                return;
            }

            // Find affiliate by referral user
            const affiliate = await this.model.findOne({
                referralUserIds: userId,
            });

            if (!affiliate) {
                return; // User not referred by anyone
            }

            // Check if user already has a conversion
            const existingConversion = affiliate.conversions?.find(
                (c) => c.userId.toString() === userId
            );

            const now = new Date();

            if (!existingConversion) {
                // First conversion - add to conversions array and pay commission
                await this.model.updateOne(
                    { _id: affiliate._id },
                    {
                        $push: {
                            conversions: {
                                userId,
                                firstConversionDate: now,
                            },
                        },
                        $inc: {
                            totalEarnings: commission,
                            balance: commission,
                        },
                    }
                );

                console.log(
                    `✅ First conversion for user ${userId}, product: ${productId}, commission: $${commission.toFixed(2)}`
                );
            } else {
                // Check if within 6 months window
                const firstConversionDate = new Date(
                    existingConversion.firstConversionDate
                );
                const timeSinceFirstConversion =
                    now.getTime() - firstConversionDate.getTime();

                if (timeSinceFirstConversion <= SIX_MONTHS_MS) {
                    // Within 6 months - pay commission
                    await this.model.updateOne(
                        { _id: affiliate._id },
                        {
                            $inc: {
                                totalEarnings: commission,
                                balance: commission,
                            },
                        }
                    );

                    const daysRemaining = Math.ceil(
                        (SIX_MONTHS_MS - timeSinceFirstConversion) /
                            (24 * 60 * 60 * 1000)
                    );
                    console.log(
                        `✅ Conversion within 6 months for user ${userId}, product: ${productId}, commission: $${commission.toFixed(2)}, days remaining: ${daysRemaining}`
                    );
                } else {
                    // Outside 6 months window - no commission
                    console.log(
                        `⏰ Conversion outside 6 months window for user ${userId}, no commission paid`
                    );
                }
            }
        } catch (error) {
            console.error('Error processing affiliate commission:', error);
            elevateError(error);
            throw error;
        }
    }

    /**
     * Get affiliate by referral code
     */
    async getAffiliateByReferralCode(
        referralCode: string
    ): Promise<IAffiliate | null> {
        try {
            return await this.model.findOne({ referralCode });
        } catch (error) {
            elevateError(error);
            throw error;
        }
    }

    private toAffiliateAuthResponse(
        affiliate: IAffiliate
    ): AffiliateAuthResponse {
        const token = authService.generateToken(affiliate._id.toString());

        return {
            affiliate: {
                id: affiliate._id.toString(),
                firstName: affiliate.firstName,
                lastName: affiliate.lastName,
                email: affiliate.email,
                referralCode: affiliate.referralCode,
                referralUserIds: affiliate.referralUserIds,
                conversions: affiliate.conversions?.map((conversion) => ({
                    userId: conversion.userId.toString(),
                    firstConversionDate: conversion.firstConversionDate.toISOString(),
                })) || [],
                totalEarnings: affiliate.totalEarnings,
                balance: affiliate.balance,
            },
            token,
        };
    }
}

const affiliateService = new AffiliateService();
export default affiliateService;
