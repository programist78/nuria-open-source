import { getUserByTokenQuery } from "@/api/getUserByToken";
import { i18n } from "@/const/translations";
import localeService from "@/services/locales";
import {
  setPackages,
  setRevenueUser,
  setSubscriptions,
  useRevenueCatStore,
} from "@/store/useRevenueCatStore";
import {
  setUserData,
  setUserToken,
  toggleUserDataLoading,
  useUserStore,
} from "@/store/useUserStore";
import { Platform } from "react-native";
import Purchases, { LOG_LEVEL } from "react-native-purchases";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { getUserInfoQuery } from "@/api/getUserInfo";
import { setUserInfo } from "@/store/useUserInfoStore";

// Helper to check if user has manual subscription
const hasManualSubscription = () => {
  const user = useUserStore.getState().user;
  return user?.isManualSubscription === true;
};

const getUserByToken = async () => {
  try {
    const { data, error } = await getUserByTokenQuery();

    if (error || !data) {
      console.log("❌ getUserByToken() - GraphQL errors:", error);
      throw new Error(`GraphQL errors: ${error}`);
    }

    await setUserToken(data.getUserByToken.token);
    setUserData(data.getUserByToken.user);
  } catch (error) {
    await setUserToken(null);
    setUserData(null);
  }
};

const getUserInfo = async () => {
  try {
    const { data, error } = await getUserInfoQuery();

    if (error || !data) {
      console.log("❌ getUserInfo() - GraphQL errors:", error);
      throw new Error(`GraphQL errors: ${error}`);
    }

    const userInfo = data.getUserInfo;
    setUserInfo(userInfo);

    // Check if user has referralCode and set hasDiscount accordingly
    const hasReferralCode = Boolean(userInfo?.referralCode);
    const currentHasDiscount = useRevenueCatStore.getState().hasDiscount;

    if (hasReferralCode !== currentHasDiscount) {
      console.log(
        `🎫 Setting hasDiscount to ${hasReferralCode} based on referralCode:`,
        userInfo?.referralCode
      );
      useRevenueCatStore.getState().setHasDiscount(hasReferralCode);
    }
  } catch (error) {
    console.error(error);
  }
};

const initLocale = async () => {
  try {
    await localeService.initializeLocale();
  } catch (error) {
    console.error("Failed to initialize locale:", error);
    i18n.locale = "en";
  }
};

const initRevenueCat = async () => {
  try {
    const apiKey = Platform.select({
      android: process.env.EXPO_PUBLIC_REVENUE_GOOGLE_API_KEY,
      ios: process.env.EXPO_PUBLIC_REVENUE_APPLE_API_KEY,
    });
    if (!apiKey?.trim()) return;

    Purchases.configure({ apiKey });
    Purchases.setLogLevel(LOG_LEVEL.DEBUG);

    // Get initial customer info immediately after configuration
    const customerInfo = await Purchases.getCustomerInfo();
    const revenueUser = useRevenueCatStore.getState().user;

    const hasPro = Boolean(customerInfo?.entitlements.active["Pro"]);

    setRevenueUser({
      cookies: revenueUser.cookies,
      items: [],
      pro: hasPro,
    });

    console.log("🔑 Initial customer info", customerInfo.entitlements.active);

    // Check for manual subscription first
    if (hasManualSubscription()) {
      console.log("🔑 User has manual subscription, setting Pro");
      setSubscriptions(["Pro"]);
    } else if (Object.entries(customerInfo.entitlements.active).length > 0) {
      console.log("🔑 Setting subscriptions to Pro");
      setSubscriptions(["Pro"]);
    } else {
      setSubscriptions([]);
      console.log("🔑 No active subscriptions, clearing");
      if (__DEV__) {
        setSubscriptions(["Pro"]);
      }
    }

    Purchases.addCustomerInfoUpdateListener(async (info) => {
      const revenueUser = useRevenueCatStore.getState().user;

      setRevenueUser({
        cookies: revenueUser.cookies,
        items: [],
        pro: Boolean(info?.entitlements.active["Pro"]) || hasManualSubscription(),
      });

      console.log("🔑 Customer info updated", info.entitlements.active);

      // Check for manual subscription first
      if (hasManualSubscription()) {
        console.log("🔑 User has manual subscription, setting Pro");
        setSubscriptions(["Pro"]);
      } else if (Object.entries(info.entitlements.active).length > 0) {
        console.log("🔑 Setting subscriptions to Pro");
        setSubscriptions(["Pro"]);
      } else {
        setSubscriptions([]);
        console.log("🔑 No active subscriptions, clearing");
        if (__DEV__) {
          setSubscriptions(["Pro"]);
        }
      }
    });

    // Load packages based on hasDiscount
    setTimeout(async () => {
      const offerings = await Purchases.getOfferings();

      if (offerings.current) setPackages(offerings.current.availablePackages);
    }, 0);

    useRevenueCatStore.setState({ isInitialized: true });
  } catch (error: any) {
    console.error(error);
  }
};

const initGoogleSignIn = async () => {
  if (!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim()) return;
  GoogleSignin.configure({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });
};

const loadAppData = async () => {
  console.log("🚀 loadAppData() - Starting app initialization...");

  try {
    await getUserByToken();
    if (useUserStore.getState().user) await getUserInfo();
    await initLocale();
    await initRevenueCat();
    await initGoogleSignIn();
    console.log("✅ loadAppData() - App initialization completed");
  } finally {
    toggleUserDataLoading(false);
    console.log("🔄 loadAppData() - Loading state set to false");
  }
};

export default loadAppData;
