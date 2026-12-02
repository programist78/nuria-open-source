import { Platform } from "react-native";
import type {
  ConversionData,
  UnifiedDeepLinkData,
} from "react-native-appsflyer";

let isAppsFlyerInitialized = false;
let initializePromise: Promise<void> | null = null;
let listenersRegistered = false;

const IOS_ATT_TIMEOUT_SECONDS = 10;

const getAppsFlyerModule = async () => {
  if (Platform.OS !== "ios") {
    return null;
  }

  const module = await import("react-native-appsflyer");
  return module.default;
};

const getAppsFlyerConfig = () => {
  const devKey = process.env.EXPO_PUBLIC_APPSFLYER_DEV_KEY?.trim();
  const iosAppId = process.env.EXPO_PUBLIC_APPSFLYER_IOS_APP_ID?.trim();
  const debug = process.env.EXPO_PUBLIC_APPSFLYER_DEBUG === "true";

  return { devKey, iosAppId, debug };
};

const logConversionData = (payload: ConversionData) => {
  console.log("[AppsFlyer] Conversion data:", payload);
};

const logDeepLinkData = (payload: UnifiedDeepLinkData) => {
  console.log("[AppsFlyer] Deep link:", payload);
};

const registerAppsFlyerListeners = async () => {
  if (listenersRegistered) {
    return;
  }

  const appsFlyer = await getAppsFlyerModule();
  if (!appsFlyer) {
    return;
  }

  appsFlyer.onInstallConversionData(logConversionData);
  appsFlyer.onDeepLink(logDeepLinkData);
  listenersRegistered = true;
};

const canInitializeAppsFlyer = () => {
  if (Platform.OS !== "ios") {
    return false;
  }

  const { devKey, iosAppId } = getAppsFlyerConfig();

  if (!devKey) {
    console.warn("[AppsFlyer] Missing EXPO_PUBLIC_APPSFLYER_DEV_KEY");
    return false;
  }

  if (!iosAppId) {
    console.warn("[AppsFlyer] Missing EXPO_PUBLIC_APPSFLYER_IOS_APP_ID for iOS");
    return false;
  }

  return true;
};

export const isAppsFlyerSdkInitialized = () => isAppsFlyerInitialized;

export const initializeAppsFlyerSdk = async () => {
  if (!canInitializeAppsFlyer()) {
    return;
  }

  if (isAppsFlyerInitialized) {
    return;
  }

  if (initializePromise) {
    return initializePromise;
  }

  initializePromise = (async () => {
    await registerAppsFlyerListeners();

    const { devKey, iosAppId, debug } = getAppsFlyerConfig();
    const appsFlyer = await getAppsFlyerModule();

    if (!appsFlyer) {
      return;
    }

    const result = await appsFlyer.initSdk({
      devKey: devKey!,
      appId: iosAppId,
      isDebug: debug,
      onInstallConversionDataListener: true,
      onDeepLinkListener: false,
      timeToWaitForATTUserAuthorization: IOS_ATT_TIMEOUT_SECONDS,
    });

    isAppsFlyerInitialized = true;
    console.log("[AppsFlyer] Initialized:", result);
  })()
    .catch((error) => {
      console.warn("[AppsFlyer] Initialization failed:", error);
    })
    .finally(() => {
      initializePromise = null;
    });

  return initializePromise;
};

export const trackAppsFlyerEvent = async (
  eventName: string,
  eventValues: Record<string, string | number | boolean> = {}
) => {
  try {
    await initializeAppsFlyerSdk();

    if (!isAppsFlyerInitialized) {
      return;
    }

    const appsFlyer = await getAppsFlyerModule();
    if (!appsFlyer) {
      return;
    }

    const result = await appsFlyer.logEvent(eventName, eventValues);
    console.log(`[AppsFlyer] Event sent: ${eventName}`, result);
  } catch (error) {
    console.warn(`[AppsFlyer] Failed to track ${eventName}:`, error);
  }
};

export const trackAppsFlyerRegistration = async (
  method: "google" | "apple"
) => {
  await trackAppsFlyerEvent("af_complete_registration", {
    af_registration_method: method,
  });
};

export const trackAppsFlyerStartTrial = async (source: string) => {
  await trackAppsFlyerEvent("af_start_trial", {
    source,
  });
};
