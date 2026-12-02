import { timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { config } from '../../constants/config/env';
import SubscriptionModel from '../../models/SubscriptionModel';
import UserModel from '../../models/UserModel';
import subscriptionService from '../../services/SubscriptionService';
import affiliateService from '../../services/AffiliateService';

export const revenuecatWebhook = async (req: Request, res: Response) => {
    const expected = config.REVENUECAT_WEBHOOK_AUTHORIZATION;
    if (!expected) {
        return res.sendStatus(503);
    }
    const suppliedValue = Buffer.from(req.get('authorization') ?? '');
    const expectedValue = Buffer.from(expected);
    if (suppliedValue.length !== expectedValue.length || !timingSafeEqual(suppliedValue, expectedValue)) {
        return res.sendStatus(401);
    }

    try {
        // express.raw middleware provides Buffer in req.body
        const rawBody: Buffer = req.body;
        const payload = JSON.parse(rawBody.toString('utf8')) as any;

        const event = payload?.event ?? payload; // support both { event: {...} } and flat payload
        if (!event) {
            return res.status(400).send('Invalid payload');
        }

        // Supported event types
        const supportedEventTypes = [
            'INITIAL_PURCHASE',
            'RENEWAL',
            'PRODUCT_CHANGE',
            'CANCELLATION',
            'BILLING_ISSUE',
            'UNCANCELLATION',
            'NON_RENEWING_PURCHASE',
            'SUBSCRIPTION_PAUSED',
            'EXPIRATION',
        ];

        if (!supportedEventTypes.includes(event.type)) {
            return res.status(200).send('Ignored: unsupported event type');
        }

        // Idempotency: skip if this event already processed
        // Check if we've already processed this specific event
        const existingEvent = await SubscriptionModel.findOne({ eventId: event.id });
        if (existingEvent) {
            return res.status(200).send('Already processed');
        }

        const toDate = (ms?: number | string) => {
            if (ms === undefined || ms === null) return undefined;
            const num = typeof ms === 'string' ? Number(ms) : ms;
            if (!num || Number.isNaN(num)) return undefined;
            return new Date(num);
        };

        const eventTimestamp = toDate(event.event_timestamp_ms) ?? new Date();
        const purchasedAt = toDate(event.purchased_at_ms) ?? new Date();
        const expirationAt = toDate(event.expiration_at_ms);

        // Determine if subscription is active based on event type and expiration
        const determineIsActive = (eventType: string, expiration: Date | undefined): boolean => {
            const now = Date.now();
            const isExpired = expiration ? expiration.getTime() <= now : false;

            switch (eventType) {
                case 'INITIAL_PURCHASE':
                case 'RENEWAL':
                case 'PRODUCT_CHANGE':
                case 'UNCANCELLATION':
                    return !isExpired;
                case 'CANCELLATION':
                    // Subscription is still active until expiration
                    return !isExpired;
                case 'BILLING_ISSUE':
                    // Billing issue may make subscription inactive
                    return !isExpired;
                case 'NON_RENEWING_PURCHASE':
                    // One-time purchase, not a subscription
                    return false;
                case 'SUBSCRIPTION_PAUSED':
                    // Subscription is paused
                    return false;
                case 'EXPIRATION':
                    // Subscription has expired
                    return false;
                default:
                    return !isExpired;
            }
        };

        const isActive = determineIsActive(event.type, expirationAt);

        const dataForSubscription = {
            eventId: String(event.id),
            appUserId: String(event.app_user_id),
            originalAppUserId: event.original_app_user_id
                ? String(event.original_app_user_id)
                : undefined,
            productId: String(event.product_id),
            entitlementId: event.entitlement_id
                ? String(event.entitlement_id)
                : undefined,
            entitlementIds: Array.isArray(event.entitlement_ids)
                ? event.entitlement_ids.map((v: any) => String(v))
                : undefined,
            store: String(event.store),
            environment: String(event.environment),
            periodType: String(event.period_type),
            transactionId: event.transaction_id
                ? String(event.transaction_id)
                : undefined,
            originalTransactionId: event.original_transaction_id
                ? String(event.original_transaction_id)
                : undefined,
            eventType: String(event.type),
            eventTimestamp,
            purchasedAt,
            expirationAt,
            isActive,
            currency: event.currency ? String(event.currency) : 'USD',
            price:
                typeof event.price === 'number'
                    ? event.price
                    : Number(event.price ?? 0),
            countryCode: event.country_code ? String(event.country_code) : 'US',
            presentedOfferingId: event.presented_offering_id
                ? String(event.presented_offering_id)
                : undefined,
            offerCode: event.offer_code ? String(event.offer_code) : undefined,
            isFamilyShare: Boolean(event.is_family_share),
        };

        // Update or create single subscription record for user
        // Keep eventId to track the last processed event
        // Update existing subscription or create new one
        await subscriptionService.updateSubscriptionByAppUserId(
            String(event.app_user_id),
            dataForSubscription
        );

        // Determine user subscription status based on event type
        const determineUserSubscriptionStatus = (eventType: string, isActive: boolean) => {
            switch (eventType) {
                case 'INITIAL_PURCHASE':
                case 'RENEWAL':
                case 'PRODUCT_CHANGE':
                case 'UNCANCELLATION':
                    return { hasSubscription: true, isManualSubscription: false };
                case 'CANCELLATION':
                    // Subscription is still active until expiration
                    return { hasSubscription: isActive, isManualSubscription: false };
                case 'BILLING_ISSUE':
                    // Billing issue - subscription may be inactive
                    return { hasSubscription: isActive, isManualSubscription: false };
                case 'NON_RENEWING_PURCHASE':
                    // One-time purchase, not a subscription
                    return { hasSubscription: false, isManualSubscription: false };
                case 'SUBSCRIPTION_PAUSED':
                    // Subscription is paused
                    return { hasSubscription: false, isManualSubscription: false };
                case 'EXPIRATION':
                    // Subscription has expired
                    return { hasSubscription: false, isManualSubscription: false };
                default:
                    return { hasSubscription: isActive, isManualSubscription: false };
            }
        };

        const userStatus = determineUserSubscriptionStatus(event.type, isActive);

        try {
            await UserModel.findByIdAndUpdate(event.app_user_id, userStatus);
        } catch {}

        // Process affiliate commission for paid conversions only
        // Skip trial periods (INITIAL_PURCHASE with periodType: TRIAL)
        const isPaidConversion =
            event.type === 'RENEWAL' ||
            (event.type === 'INITIAL_PURCHASE' && event.period_type !== 'TRIAL');

        if (isPaidConversion) {
            try {
                await affiliateService.processAffiliateCommission(
                    String(event.app_user_id),
                    String(event.product_id)
                );
            } catch (error) {
                console.error('Error processing affiliate commission:', error);
                // Don't fail the webhook if affiliate commission fails
            }
        }

        return res.status(200).send('OK');
    } catch (err: any) {
        console.log(`❌ Error message: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }
};
