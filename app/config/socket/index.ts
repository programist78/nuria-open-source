import { backendUrl } from "@/config/backend";
import { type Socket, io } from "socket.io-client";

type ResultIdStatus = {
  resultId: string;
  status: "COMPLETED" | "FAILED" | "ERROR" | "IN_PROGRESS";
};

export interface ChangeScannedFoodIngredientsInput {
  token: string;
  scannedFoodId: string;
  newIngredients: IngredientInput[];
}

export interface ChangeBarcodedFoodIngredientsInput {
  token: string;
  barcodedFoodId: string;
  newIngredients: IngredientInput[];
}

interface IngredientInput {
  calories: number;
  title: string;
  portion: string;
}

interface ResponseEventsType {
  createScannedFood: (data: ResultIdStatus) => void;
  fixScannedFood: (data: ResultIdStatus) => void;
  createBarcodedFood: (data: ResultIdStatus) => void;
  fixBarcodedFood: (data: ResultIdStatus) => void;
  changeScannedFoodIngredients: (data: ResultIdStatus) => void;
  changeBarcodedFoodIngredients: (data: ResultIdStatus) => void;
}

interface SendingEventsType {
  createScannedFood: (data: {
    token: string;
    imageUrl?: string;
    createdAt: string;
    language: string;
    foodDescription?: string;
    userComment?: string;
  }) => void;
  fixScannedFood: (data: {
    token: string;
    scannedFoodId: string;
    comment: string;
  }) => void;
  createBarcodedFood: (data: {
    token: string;
    imageUrl: string;
    createdAt: string;
    barcode: string;
    language: string;
    userComment?: string;
  }) => void;
  fixBarcodedFood: (data: {
    token: string;
    barcodedFoodId: string;
    comment: string;
  }) => void;

  changeScannedFoodIngredients: (
    data: ChangeScannedFoodIngredientsInput
  ) => void;

  changeBarcodedFoodIngredients: (
    data: ChangeBarcodedFoodIngredientsInput
  ) => void;
}

export const socket: Socket<ResponseEventsType, SendingEventsType> = io(
  process.env.EXPO_PUBLIC_WS_BACKEND_URL || backendUrl,
  {
    autoConnect: false,
    withCredentials: true,
    // Retry connection settings
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000,
  }
);

/**
 * Ensures socket is connected before emitting an event
 * @param maxRetries - Maximum number of connection attempts
 * @param retryDelay - Delay between connection attempts in ms
 * @returns Promise that resolves when connected
 */
export const ensureSocketConnection = async (
  maxRetries: number = 5,
  retryDelay: number = 1000
): Promise<boolean> => {
  // If already connected, return immediately
  if (socket.connected) {
    return true;
  }

  // Try to connect
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      if (!socket.connected) {
        socket.connect();
      }

      // Wait for connection with timeout
      const connected = await new Promise<boolean>((resolve) => {
        if (socket.connected) {
          resolve(true);
          return;
        }

        const timeout = setTimeout(() => {
          socket.off("connect", onConnect);
          socket.off("connect_error", onError);
          resolve(false);
        }, retryDelay);

        const onConnect = () => {
          clearTimeout(timeout);
          socket.off("connect", onConnect);
          socket.off("connect_error", onError);
          resolve(true);
        };

        const onError = () => {
          clearTimeout(timeout);
          socket.off("connect", onConnect);
          socket.off("connect_error", onError);
          resolve(false);
        };

        socket.once("connect", onConnect);
        socket.once("connect_error", onError);
      });

      if (connected) {
        console.log(`Socket connected successfully on attempt ${attempt}`);
        return true;
      }

      if (attempt < maxRetries) {
        console.log(
          `Connection attempt ${attempt} failed, retrying in ${retryDelay}ms...`
        );
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      }
    } catch (error) {
      console.error(`Connection attempt ${attempt} error:`, error);
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      }
    }
  }

  console.error("Failed to connect socket after all retry attempts");
  return false;
};

/**
 * Emits a socket event with automatic connection check and retry logic
 * @param event - The event name to emit
 * @param data - The data to send with the event
 * @param options - Optional configuration for retry behavior
 * @returns Promise that resolves when the event is successfully emitted
 */
export const emitWithRetry = async <K extends keyof SendingEventsType>(
  event: K,
  data: Parameters<SendingEventsType[K]>[0],
  options: {
    maxRetries?: number;
    retryDelay?: number;
    connectionRetries?: number;
  } = {}
): Promise<boolean> => {
  const { maxRetries = 3, retryDelay = 1000, connectionRetries = 5 } = options;

  // First, ensure socket is connected
  const connected = await ensureSocketConnection(connectionRetries, retryDelay);

  if (!connected) {
    console.error(`Failed to connect socket for event: ${String(event)}`);
    return false;
  }

  // Try to emit the event with retries
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Double-check connection before each emit attempt
      if (!socket.connected) {
        console.log("Socket disconnected, attempting to reconnect...");
        const reconnected = await ensureSocketConnection(
          connectionRetries,
          retryDelay
        );
        if (!reconnected) {
          throw new Error("Socket connection lost");
        }
      }

      // Emit the event
      // Type assertion needed because socket.emit expects spread args but we pass single object
      (socket.emit as any)(event, data);
      console.log(`Event '${String(event)}' emitted successfully`);
      return true;
    } catch (error) {
      console.error(
        `Emit attempt ${attempt} for '${String(event)}' failed:`,
        error
      );

      if (attempt < maxRetries) {
        console.log(`Retrying emit in ${retryDelay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      }
    }
  }

  console.error(
    `Failed to emit event '${String(event)}' after ${maxRetries} attempts`
  );
  return false;
};

export type { ResultIdStatus, ResponseEventsType, SendingEventsType };
