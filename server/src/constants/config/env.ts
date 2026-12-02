export const config = {
    isProductionMode: process.env.PRODUCTION_MODE === 'true',
    isLocalDemoEnabled:
        process.env.ENABLE_LOCAL_DEMO_LOGIN === 'true' &&
        process.env.PRODUCTION_MODE !== 'true' &&
        process.env.NODE_ENV !== 'production',

    isCorsEnabled: process.env.CORS_ENABLED === 'true',

    PRODUCTION_PORTS: [
        process.env.DEVELOPMENT_FRONTEND_URL!,
        process.env.PRODUCTION_FRONTEND_URL!,
    ],

    TG_STATISTICS: {
        CHAT_ID: process.env.TG_CHAT_ID_STATISTICS!,
        ERROR_CHAT_ID: process.env.TG_CHAT_ID_ERROR!,
        TOKEN: process.env.TG_TOKEN_STATISTICS!,
        ENABLED: process.env.TG_ENABLED === 'true' && Boolean(process.env.TG_TOKEN_STATISTICS),
    },

    MONGO_URI: process.env.MONGO_URI!,

    APPLE_CLIENT_ID: process.env.APPLE_CLIENT_ID?.trim(),
    GOOGLE_CLIENT_IDS: (process.env.GOOGLE_CLIENT_IDS ?? '')
        .split(',')
        .map((clientId) => clientId.trim())
        .filter(Boolean),
    REVENUECAT_WEBHOOK_AUTHORIZATION: process.env.REVENUECAT_WEBHOOK_AUTHORIZATION?.trim(),

    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY!,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY!,
    AWS_REGION: process.env.AWS_REGION!,
    AWS_BUCKET_NAME: process.env.AWS_BUCKET_NAME!,

    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_FOOD_ANALYSIS_MODEL: process.env.OPENAI_FOOD_ANALYSIS_MODEL?.trim() || 'gpt-6.1-sol',

    BARCODE_LOOKUP_API_KEY: process.env.BARCODE_LOOKUP_API_KEY!,
    GO_UPC_API_KEY: process.env.GO_UPC_API_KEY!,

    MAILTRAP_API_TOKEN: process.env.MAILTRAP_API_TOKEN!,
    MAILTRAP_FROM_EMAIL: process.env.MAILTRAP_FROM_EMAIL,
    MAILTRAP_REPLY_TO_EMAIL: process.env.MAILTRAP_REPLY_TO_EMAIL,
};
