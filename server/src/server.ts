import dotenv from 'dotenv';
dotenv.config();

import depthLimit from 'graphql-depth-limit';
import express from 'express';
import { ApolloServer } from '@apollo/server';
import cors from 'cors';
import bodyParser from 'body-parser';
import { connectMainDB } from './configuration/db';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { expressMiddleware } from '@apollo/server/express4';
import { createServer } from 'http';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { resolversArray } from './resolvers/_indexResolvers';
import { loadGraphQLFiles } from './utils';
import { config } from './constants/config/env';
import agenda from './jobs';
import { authService } from './services';
import SentryErrHandler from './errors/sentryErrHandler';
import { sendErrorToTg } from './utils';
import {
    ApolloServerPluginLandingPageLocalDefault,
    ApolloServerPluginLandingPageProductionDefault,
} from '@apollo/server/plugin/landingPage/default';
import { Context } from './types/Context';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import notificationsManager from './managers/tg/notifications/NotificationsManager';
import { setupSocketIOServer } from './utils/socketIO/setupSocketIOServer';
import imageRoutes from './routes/imageRoutes';
import { revenuecatWebhook } from './utils/revenuecat/revenuecatWebhook';
import { scheduleEmailCampaigns } from './jobs/scheduleEmailCampaigns';
import { scheduleEmailAnalytics } from './jobs/scheduleEmailAnalytics';
import { scheduleNotificationCampaigns } from './jobs/scheduleNotificationCampaigns';
import { scheduleNotificationAnalytics } from './jobs/scheduleNotificationAnalytics';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const HOST = config.isLocalDemoEnabled ? '127.0.0.1' : process.env.HOST || '0.0.0.0';

app.post(
    '/api/revenuecat/webhook',
    express.raw({ type: 'application/json' }),
    revenuecatWebhook
);

app.use(bodyParser.json());
app.use(cookieParser());

const httpServer = createServer(app);

const typeDefs = loadGraphQLFiles();

const schema = makeExecutableSchema({
    typeDefs,
    resolvers: {
        Query: { ...resolversArray.Query },
        Mutation: { ...resolversArray.Mutation },
    },
});

const corsOptions = {
    origin: config.isCorsEnabled ? config.PRODUCTION_PORTS : '*',
    credentials: true,
};

app.use(cors(corsOptions));

const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 хвилин
    max: 500, // обмеження запитів
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests from this IP, please try again later',
});

// const csrfProtection = csrf({ cookie: true });

app.use('/graphql', (req, res, next) => {
    if (config.isProductionMode) {
        // checkSuspiciousActivity(req);
    }
    next();
});

app.use('/graphql', limiter);

const server = new ApolloServer({
    schema,
    introspection: !config.isProductionMode, // Увімкнено тільки для development
    formatError: (error) => {
        const formattedError = SentryErrHandler.formatGraphQLError(error);
        return error;
    },
    plugins: [
        config.isProductionMode
            ? ApolloServerPluginLandingPageProductionDefault({
                  graphRef: 'my-graph-id@my-graph-variant',
                  footer: false,
              })
            : ApolloServerPluginLandingPageLocalDefault({ footer: false }),
        ApolloServerPluginDrainHttpServer({ httpServer }),
        {
            async requestDidStart() {
                return {
                    async didEncounterErrors(requestContext) {
                        const userId = (requestContext.contextValue as Context)?.userId;
                        for (const error of requestContext.errors) {
                            const formattedError = SentryErrHandler.formatGraphQLError(error);
                            sendErrorToTg(formattedError, userId);
                        }
                    },
                };
            },
        },
    ],
    validationRules: [depthLimit(8)],
});

async function startServer() {
    if (!process.env.MONGO_URI?.trim() || !process.env.JWT_SECRET?.trim()) {
        throw new Error('MONGO_URI and JWT_SECRET are required');
    }
    await server.start();

    await connectMainDB();

    notificationsManager.start();

    app.use(
        '/graphql',
        expressMiddleware(server, {
            context: async ({ req }) => {
                let userId = null;

                const token = req.headers.authorization
                    ? req.headers.authorization.split(' ')[1]
                    : '';

                if (token) {
                    userId = authService.getUserIdFromToken(token);
                }

                return {
                    token,
                    userId,
                };
            },
        }) as express.RequestHandler
    );

    app.use('/image', imageRoutes);

    if (config.isProductionMode) {
        await agenda.start();
        await agenda.every('0 18 * * 5', 'sendWeeklyStatistic');
        await agenda.every('0 18 * * *', 'sendDailyStatistic');
        // await agenda.every('0 18 * * 5', 'sendEmailMarketingStatistic'); // Friday 18:00
        // await agenda.every('0 18 * * 5', 'sendNotificationMarketingStatistic'); // Friday 18:00
        // await agenda.every('0 12 * * *', [
        //     'sendUpdateWeightReminders',
        //     'sendLogFoodReminders',
        // ]);
        // await agenda.every('10 minutes', 'sendDailyNotificationsWithTimezone');

        // Schedule email marketing campaigns
        // await scheduleEmailCampaigns();

        // Schedule notification marketing campaigns
        // await scheduleNotificationCampaigns();

        // Schedule email analytics tracking
        // await scheduleEmailAnalytics(agenda);

        // Schedule notification analytics tracking
        // await scheduleNotificationAnalytics(agenda);
    }

    setupSocketIOServer(httpServer);

    httpServer.listen(PORT, HOST);
}

startServer().then(() => {
    console.log(
        `For using Apollo Server click here: http://localhost:${PORT}/graphql`
    );
});
