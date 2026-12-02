import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { EVENT_NAMES } from '../../constants/socketIO/eventNames';
import { socketContext } from './socketContext';
import { config } from '../../constants/config/env';
import authService from '../../services/AuthService';
import {
    FirstUsedFeature,
    IngredientInput,
    ScanningStatus,
} from '../../generated/graphql';
import scannedFoodService from '../../services/ScannedFoodService';
import barcodedFoodService from '../../services/BarcodedFoodService';
import dailyLimitationsService from '../../services/DailyLimitationsService';
import { CreateScannedFoodInput } from '../../types/sockets/CreateScannedFoodInput';
import notificationsManager from '../../managers/tg/notifications/NotificationsManager';
import { NotificationType } from '../../generated/graphql';
import { userService } from '../../services';

export const setupSocketIOServer = (httpServer: HttpServer): void => {
    try {
        const io = new SocketIOServer(httpServer, {
            cors: {
                origin: config.isProductionMode ? config.PRODUCTION_PORTS : '*',
            },
        });

        socketContext.setIo(io);

        io.on(EVENT_NAMES.connection, (socket: Socket) => {
            socket.on(
                EVENT_NAMES.createScannedFood,
                async (body: CreateScannedFoodInput) => {
                    try {
                        const userId = authService.getUserIdFromToken(
                            body.token
                        );
                        await dailyLimitationsService.incrementDailyLimitations(
                            userId,
                            'usedScanner'
                        );
                        const result =
                            await scannedFoodService.createScannedFood({
                                ...body,
                                userId,
                            });
                        await userService.setFirstUsedFeature(
                            userId,
                            FirstUsedFeature.CaloriesTracking
                        );

                        if (result) {
                            if (result.status === ScanningStatus.Completed) {
                                await notificationsManager.sendNotificationByUserId(
                                    NotificationType.FoodScanned,
                                    { scannedFoodId: result.id },
                                    userId
                                );
                            }
                            socket.emit(EVENT_NAMES.createScannedFood, {
                                resultId: result.id,
                                status: result.status,
                            });
                        }
                    } catch (error) {
                        console.error('Error in createScannedFood:', error);
                        socket.emit(EVENT_NAMES.createScannedFood, {
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Unknown error',
                            status: ScanningStatus.Failed,
                        });
                    }
                }
            );
            socket.on(
                EVENT_NAMES.fixScannedFood,
                async ({ token, scannedFoodId, comment }) => {
                    try {
                        const userId = authService.getUserIdFromToken(token);
                        await dailyLimitationsService.incrementDailyLimitations(
                            userId,
                            'usedFixScanner'
                        );
                        const result = await scannedFoodService.fixScannedFood(
                            userId,
                            scannedFoodId,
                            comment
                        );

                        if (result) {
                            socket.emit(EVENT_NAMES.fixScannedFood, {
                                resultId: result.id,
                                status: result.status,
                            });
                        }
                    } catch (error) {
                        console.error('Error in fixScannedFood:', error);
                        socket.emit(EVENT_NAMES.fixScannedFood, {
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Unknown error',
                            status: ScanningStatus.Failed,
                        });
                    }
                }
            );
            socket.on(
                EVENT_NAMES.changeScannedFoodIngredients,
                async ({
                    token,
                    scannedFoodId,
                    newIngredients,
                }: {
                    token: string;
                    scannedFoodId: string;
                    newIngredients: IngredientInput[];
                }) => {
                    try {
                        const userId = authService.getUserIdFromToken(token);
                        const result =
                            await scannedFoodService.changeScannedFoodIngredients(
                                userId,
                                scannedFoodId,
                                newIngredients
                            );

                        if (result) {
                            socket.emit(
                                EVENT_NAMES.changeScannedFoodIngredients,
                                {
                                    resultId: result.id,
                                    status: result.status,
                                }
                            );
                        }
                    } catch (error) {
                        console.error(
                            'Error in changeScannedFoodIngredients:',
                            error
                        );
                        socket.emit(EVENT_NAMES.changeScannedFoodIngredients, {
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Unknown error',
                            status: ScanningStatus.Failed,
                        });
                    }
                }
            );

            socket.on(
                EVENT_NAMES.createBarcodedFood,
                async ({ token, imageUrl, barcode, createdAt, language, userComment }) => {
                    try {
                        const userId = authService.getUserIdFromToken(token);
                        await dailyLimitationsService.incrementDailyLimitations(
                            userId,
                            'usedScanner'
                        );
                        const result =
                            await barcodedFoodService.createBarcodedFood(
                                userId,
                                imageUrl,
                                barcode,
                                createdAt,
                                language,
                                userComment
                            );

                        await userService.setFirstUsedFeature(
                            userId,
                            FirstUsedFeature.CaloriesTracking
                        );

                        if (result) {
                            if (result.status === ScanningStatus.Completed) {
                                await notificationsManager.sendNotificationByUserId(
                                    NotificationType.BarcodeScanned,
                                    { barcodedFoodId: result.id },
                                    userId
                                );
                            }
                            socket.emit(EVENT_NAMES.createBarcodedFood, {
                                resultId: result.id,
                                status: result.status,
                            });
                        }
                    } catch (error) {
                        console.error('Error in createBarcodedFood:', error);
                        socket.emit(EVENT_NAMES.createBarcodedFood, {
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Unknown error',
                            status: ScanningStatus.Failed,
                        });
                    }
                }
            );

            socket.on(
                EVENT_NAMES.fixBarcodedFood,
                async ({ token, barcodedFoodId, comment }) => {
                    try {
                        const userId = authService.getUserIdFromToken(token);
                        await dailyLimitationsService.incrementDailyLimitations(
                            userId,
                            'usedFixScanner'
                        );
                        const result =
                            await barcodedFoodService.fixBarcodedFood(
                                userId,
                                barcodedFoodId,
                                comment
                            );

                        if (result) {
                            socket.emit(EVENT_NAMES.fixBarcodedFood, {
                                resultId: result.id,
                                status: result.status,
                            });
                        }
                    } catch (error) {
                        console.error('Error in fixBarcodedFood:', error);
                        socket.emit(EVENT_NAMES.fixBarcodedFood, {
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Unknown error',
                            status: ScanningStatus.Failed,
                        });
                    }
                }
            );

            socket.on(
                EVENT_NAMES.changeBarcodedFoodIngredients,
                async ({
                    token,
                    barcodedFoodId,
                    newIngredients,
                }: {
                    token: string;
                    barcodedFoodId: string;
                    newIngredients: IngredientInput[];
                }) => {
                    try {
                        const userId = authService.getUserIdFromToken(token);
                        await dailyLimitationsService.incrementDailyLimitations(
                            userId,
                            'usedFixScanner'
                        );
                        const result =
                            await barcodedFoodService.changeBarcodedFoodIngredients(
                                userId,
                                barcodedFoodId,
                                newIngredients
                            );

                        if (result) {
                            socket.emit(
                                EVENT_NAMES.changeBarcodedFoodIngredients,
                                {
                                    resultId: result.id,
                                    status: result.status,
                                }
                            );
                        }
                    } catch (error) {
                        console.error(
                            'Error in changeBarcodedFoodIngredients:',
                            error
                        );
                        socket.emit(EVENT_NAMES.changeBarcodedFoodIngredients, {
                            error:
                                error instanceof Error
                                    ? error.message
                                    : 'Unknown error',
                            status: ScanningStatus.Failed,
                        });
                    }
                }
            );
        });
    } catch (error) {
        console.error(error);
    }
};
