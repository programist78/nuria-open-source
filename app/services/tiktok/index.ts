import { Platform } from "react-native";
import Constants from "expo-constants";
import { getTrackingPermissionsAsync } from "expo-tracking-transparency";
import { TikTokBusiness, TikTokEventName } from "react-native-tiktok-business-sdk";

let isTikTokSdkInitialized = false;
let initializePromise: Promise<void> | null = null;

const defaultAppId = Platform.OS === "ios"
  ? Constants.expoConfig?.ios?.bundleIdentifier
  : Constants.expoConfig?.android?.package;

const getTikTokConfig = () => {
  const appId =
    process.env.EXPO_PUBLIC_TIKTOK_SDK_APP_ID?.trim() || defaultAppId;
  const ttAppId = process.env.EXPO_PUBLIC_TIKTOK_APP_ID?.trim();
  const accessToken = process.env.EXPO_PUBLIC_TIKTOK_ACCESS_TOKEN?.trim();
  const debug = process.env.EXPO_PUBLIC_TIKTOK_DEBUG === "true";

  return { appId, ttAppId, accessToken, debug };
};

const normalizeTikTokAppIds = (ttAppId: string): string | string[] => {
  if (!ttAppId.includes(",")) {
    return ttAppId;
  }

  return ttAppId
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
};

export const isTikTokInitialized = () => isTikTokSdkInitialized;

const hasTikTokTrackingConsent = async () => {
  if (Platform.OS !== "ios") {
    return true;
  }

  const permission = await getTrackingPermissionsAsync();
  return permission.granted;
};

export const initializeTikTokBusinessSdk = async () => {
  if (Platform.OS !== "ios" && Platform.OS !== "android") {
    return;
  }

  if (isTikTokSdkInitialized) {
    return;
  }

  if (initializePromise) {
    return initializePromise;
  }

  initializePromise = (async () => {
    const hasConsent = await hasTikTokTrackingConsent();
    if (!hasConsent) {
      console.log("[TikTok SDK] Skipping initialization until ATT permission is granted");
      return;
    }

    const { appId, ttAppId, accessToken, debug } = getTikTokConfig();

    if (!appId || !ttAppId || !accessToken) {
      console.warn(
        "[TikTok SDK] Missing EXPO_PUBLIC_TIKTOK_APP_ID or EXPO_PUBLIC_TIKTOK_ACCESS_TOKEN"
      );
      return;
    }

    const initResult = await TikTokBusiness.initializeSdk(
      appId,
      normalizeTikTokAppIds(ttAppId),
      accessToken,
      debug
    );

    isTikTokSdkInitialized = true;
    console.log("[TikTok SDK] Initialized:", initResult);
  })()
    .catch((error) => {
      console.warn("[TikTok SDK] Initialization failed:", error);
    })
    .finally(() => {
      initializePromise = null;
    });

  return initializePromise;
};

const trackStandardEvent = async (
  eventName: TikTokEventName,
  eventId: string,
  description: string
) => {
  try {
    const hasConsent = await hasTikTokTrackingConsent();
    if (!hasConsent) {
      return;
    }

    await initializeTikTokBusinessSdk();

    if (!isTikTokSdkInitialized) {
      return;
    }

    console.log(description);
    const trackResult = await TikTokBusiness.trackEvent(eventName, eventId, { description });
    console.log("trackResult", trackResult);
  } catch (error) {
    console.error(`[TikTok SDK] Failed to track ${eventName}:`, error);
  }
};

export const trackTikTokRegistration = async (method: "google" | "apple") => {
  await trackStandardEvent(
    TikTokEventName.REGISTRATION,
    `registration_${method}_${Date.now()}`,
    `Registration via ${method}`
  );
};

export const trackTikTokStartTrial = async (source: string) => {
  await trackStandardEvent(
    TikTokEventName.START_TRIAL,
    `start_trial_${source}_${Date.now()}`,
    `Trial started from ${source}`
  );
};

export const trackTikTokAppLaunch = async () => {
  await trackStandardEvent(
    TikTokEventName.LAUNCH_APP,
    `launch_app_${Date.now()}`,
    "Application opened"
  );
};
