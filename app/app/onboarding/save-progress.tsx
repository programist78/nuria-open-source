import { isLocalDemoLoginEnabled } from "@/config/backend";
import { router } from "expo-router";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  View,
  Image,
  Linking,
} from "react-native";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";
import { useUserStore, setIsOnboardingInProgress } from "@/store/useUserStore";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import {
  useRevenueCatStore,
  setSubscriptions,
  setRevenueUser,
} from "@/store/useRevenueCatStore";
import { useState, useEffect } from "react";
import * as AppleAuthentication from "expo-apple-authentication";
import * as WebBrowser from "expo-web-browser";
import { saveUserInfoMutation } from "@/api/saveUserInfo";
import { mapOnboardingDataToUserInfo } from "@/utils/onboardingMapper";
import { ROUTES } from "@/const/routes";
import { saveDailyRecommendationsMutation } from "@/api/saveDailyRecommendations";
import { useRecommendationsStore } from "@/store/useRecommendationsStore";
import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import Icon from "@/components/Icon";
import { t } from "@/const/translations";
import Purchases from "react-native-purchases";
import { AuthMethod } from "@/api/authThrowThirdParty";
import { useNotificationStore } from "@/store/useNotificationStore";
import { handleSignUp } from "@/utils/authHelpers";
import { changeUserInfoMutation } from "@/api/changeUserInfo";
import { trackTikTokRegistration } from "@/services/tiktok";
import { trackAppsFlyerRegistration } from "@/services/appsflyer";

export default function SaveProgressScreen() {
  const insets = useSafeAreaInsets();

  const authThrowThirdParty = useUserStore(
    (state) => state.authThrowThirdParty
  );
  const onboardingData = useOnboardingStore((state) => state.data);
  const recommendations = useRecommendationsStore(
    (state) => state.recommendations
  );
  const loadRecommendations = useRecommendationsStore(
    (state) => state.loadRecommendations
  );
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const hasDiscount = useRevenueCatStore((state) => state.hasDiscount);

  useEffect(() => {
    // Load recommendations from storage if not already loaded
    if (!recommendations) {
      loadRecommendations();
    }
  }, []);

  const checkSubscriptionAndRedirect = async () => {
    try {
      // Check for manual subscription first
      const hasManualSubscription = useUserStore.getState().user?.isManualSubscription === true;
      
      if (hasManualSubscription) {
        console.log("🔑 User has manual subscription");
        setSubscriptions(["Pro"]);
        router.replace(ROUTES.home as any);
        return;
      }

      // Get fresh customer info from RevenueCat
      const customerInfo = await Purchases.getCustomerInfo();
      const revenueUser = useRevenueCatStore.getState().user;

      const hasPro = Boolean(customerInfo?.entitlements.active["Pro"]);

      // Update store with fresh data
      setRevenueUser({
        cookies: revenueUser.cookies,
        items: [],
        pro: hasPro,
      });

      if (Object.entries(customerInfo.entitlements.active).length > 0) {
        console.log("🔑 User has active subscription");
        setSubscriptions(["Pro"]);
        router.replace(ROUTES.home as any);
      } else {
        setSubscriptions([]);
        console.log("🔑 No active subscription, redirecting to commitment");
        router.push(ROUTES.onboardingCommitment as any);
      }
    } catch (error) {
      console.error("Error checking subscription:", error);
      // On error, redirect to commitment to preserve the onboarding bridge
      router.push(ROUTES.onboardingCommitment as any);
    } finally {
      // Reset onboarding flag after completing
      setIsOnboardingInProgress(false);
    }
  };

  const saveOnboardingData = async () => {
    try {
      const userInfoInput = mapOnboardingDataToUserInfo(onboardingData);

      const userInfoResponse = await saveUserInfoMutation({
        input: userInfoInput,
      });

      // Send referral code if it exists
      if (hasDiscount && onboardingData.referralCode) {
        try {
          const referralResponse = await changeUserInfoMutation({
            input: {
              referralCode: onboardingData.referralCode,
            },
          });

          console.log(
            "referralResponse",
            referralResponse.data?.changeUserInfo
          );
        } catch (error) {
          console.error("Error sending referral code:", error);
          // Continue even if referral code fails
        }
      }

      const input = {
        calories: recommendations?.calories,
        carbs: recommendations?.carbs,
        protein: recommendations?.protein,
        fats: recommendations?.fats,
        healthScore: recommendations?.healthScore,
        fiber: recommendations?.fiber,
        sugar: recommendations?.sugar,
        sodium: recommendations?.sodium,
      };

      const recommendationsResponse = await saveDailyRecommendationsMutation({
        input,
      });
      console.log("recommendationsResponse", recommendationsResponse);

      const getPushToken = useNotificationStore.getState().getPushToken;
      const changeNotification =
        useNotificationStore.getState().changeNotification;

      try {
        const pushToken = await getPushToken();

        if (pushToken) {
          // Отправляем данные на бэкенд
          await changeNotification({
            token: pushToken,
            isActive: true,
            expirationTime: null,
            lastRequestedAt: new Date().toISOString(),
          });
        }
      } catch (notificationError) {
        console.error("Error saving notification token:", notificationError);
        // Continue even if notification save fails
      }

      console.log("Onboarding data saved successfully");

      // Wait a bit to ensure data is fully saved and RevenueCat synced
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Check subscription status and redirect
      await checkSubscriptionAndRedirect();
    } catch (error) {
      console.error("Error saving onboarding data:", error);
      Alert.alert(t("error"), t("failedToSaveData"));
      setIsOnboardingInProgress(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsOnboardingInProgress(true);
      await GoogleSignin.hasPlayServices();
      setIsGoogleLoading(true);
      const response = await GoogleSignin.signIn();

      if (isSuccessResponse(response)) {
        if (!response.data?.idToken) {
          throw new Error("Failed to get google token");
        }

        await handleSignUp({
          token: response.data?.idToken,
          authMethod: "GOOGLE",
          setLoading: setIsGoogleLoading,
          authThrowThirdParty,
          onSuccess: async () => {
            await Promise.allSettled([
              trackTikTokRegistration("google"),
              trackAppsFlyerRegistration("google"),
            ]);
            await saveOnboardingData();
          },
        });
      }
    } catch (error: any) {
      console.error(error);
      setIsOnboardingInProgress(false);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      setIsOnboardingInProgress(true);
      setIsAppleLoading(true);

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      });

      if (!credential.identityToken) {
        throw new Error("Failed to get apple token");
      }
      await handleSignUp({
        token: credential.identityToken,
        authMethod: "APPLE",
        setLoading: setIsAppleLoading,
        authThrowThirdParty,
        onSuccess: async () => {
          await Promise.allSettled([
            trackTikTokRegistration("apple"),
            trackAppsFlyerRegistration("apple"),
          ]);
          await saveOnboardingData();
        },
      });
    } catch (error: any) {
      console.error(error);
      setIsOnboardingInProgress(false);
    } finally {
      setIsAppleLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setIsOnboardingInProgress(true);
    try {
      const response = await authThrowThirdParty({ input: { authMethod: "GOOGLE" } }, setIsDemoLoading);
      if (!response?.authThrowThirdParty?.user) {
        Alert.alert(t("error"), "Start the local backend with demo sign-in enabled.");
        return;
      }
      await saveOnboardingData();
    } finally {
      setIsOnboardingInProgress(false);
    }
  };

  const handleTerms = () => {
    const url = process.env.EXPO_PUBLIC_TERMS_URL;
    if (url) Linking.openURL(url);
  };

  const handlePrivacy = () => {
    const url = process.env.EXPO_PUBLIC_PRIVACY_URL;
    if (url) Linking.openURL(url);
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.content}>
        <Image
          source={require("@/assets/images/save-progress.png")}
          style={styles.mascot}
          resizeMode="contain"
        />
        {/* <Text style={styles.mascot}>🐼</Text> */}
        <Text style={styles.title}>{t("saveYourProgress")}</Text>
        <Text style={styles.subtitle}>{t("signInToSave")}</Text>

        <View style={styles.buttonContainer}>
          {isLocalDemoLoginEnabled && (
            <Pressable onPress={handleDemoSignIn} disabled={isDemoLoading} style={styles.socialButton}>
              <Text style={styles.socialButtonText}>Continue with local demo</Text>
            </Pressable>
          )}
          {Platform.OS === "ios" && (
            <Pressable
              onPress={handleAppleSignIn}
              style={({ pressed }) => [
                styles.socialButton,
                // styles.appleButton,
                pressed && styles.pressed,
              ]}
            >
              <Icon name="appleCompany" size={20} />
              <Text style={[styles.socialButtonText]}>
                {t("signInWithApple")}
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={handleGoogleSignIn}
            style={({ pressed }) => [
              styles.socialButton,
              pressed && styles.pressed,
            ]}
          >
            <Icon name="google" size={20} />
            <Text style={styles.socialButtonText}>{t("signInWithGoogle")}</Text>
          </Pressable>
        </View>

        {/* Terms and Privacy Links */}
        <Text style={styles.termsText}>
          {t("byContinuingAgree")}{" "}
          <Text style={styles.termsLink} onPress={handleTerms}>
            {t("termsOfService")}
          </Text>{" "}
          and{" "}
          <Text style={styles.termsLink} onPress={handlePrivacy}>
            {t("privacyPolicy")}
          </Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ONBOARDING_THEME.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  mascot: {
    width: 220,
    height: 220,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 24,
  },
  buttonContainer: {
    width: "100%",
    gap: 12,
    marginBottom: 24,
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.borderStrong,
    gap: 12,
    shadowColor: ONBOARDING_THEME.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 2,
  },
  appleButton: {
    backgroundColor: ONBOARDING_THEME.darkButton,
    borderColor: ONBOARDING_THEME.darkButton,
  },
  pressed: {
    opacity: 0.7,
  },
  socialIcon: {
    width: 20,
    height: 20,
  },
  socialButtonText: {
    fontSize: 17,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
  },
  appleButtonText: {
    color: Colors.white,
  },
  termsText: {
    fontSize: 13,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  termsLink: {
    fontWeight: "600",
    textDecorationLine: "underline",
    color: ONBOARDING_THEME.text,
  },
});
