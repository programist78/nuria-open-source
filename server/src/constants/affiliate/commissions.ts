/**
 * Fixed commission rates for different subscription types
 * Commission is paid for 6 months from first conversion
 */

export const AFFILIATE_COMMISSIONS: Record<string, number> = {
    // Monthly trials - $3
    'monthly_trial': 3,
    'monthly_trial:monthly-trial': 3,
    'nuria_monthly_discounted': 3,
    'nuria_monthly_discounted:nuria-monthly-discounted': 3,

    // Annual offers - $21
    'annual_offer': 21,
    'annual_offer:annual-offer': 21,
    'annual_trial': 21,
    'annual_trial:annual-trial': 21,
    'nuria_annual_discounted': 21,
    'nuria_annual_discounted:nuria-annual-discounted': 21,
};

/**
 * Get commission amount for a specific product
 * @param productId - Product ID from subscription
 * @returns Commission amount in dollars, or 0 if product not found
 */
export const getCommissionForProduct = (productId: string): number => {
    return AFFILIATE_COMMISSIONS[productId] || 0;
};

/**
 * 6 months in milliseconds
 */
export const SIX_MONTHS_MS = 6 * 30 * 24 * 60 * 60 * 1000;
