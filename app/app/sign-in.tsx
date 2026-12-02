import { isLocalDemoLoginEnabled } from "@/config/backend";
import { router } from "expo-router";
import { X } from "lucide-react-native";
import {
  Pressable,
  StyleSheet,
  View,
  Image,
  Linking,
  Platform,
  Alert,
} from "react-native";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import { setIsRegistingInProgress, useUserStore } from "@/store/useUserStore";
import { useState } from "react";
import * as AppleAuthentication from "expo-apple-authentication";
import Icon from "@/components/Icon";
import { t } from "@/const/translations";
import { ROUTES } from "@/const/routes";
import {
  useRevenueCatStore,
  setSubscriptions,
  setRevenueUser,
} from "@/store/useRevenueCatStore";
import Purchases from "react-native-purchases";
import { handleSignIn } from "@/utils/authHelpers";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const authThrowThirdParty = useUserStore(
    (state) => state.authThrowThirdParty
  );

  const checkSubscriptionAndRedirect = async (
    isOnboardingCompleted: boolean,
    hasManualSubscription: boolean = false
  ) => {
    try {
      // If user has manual subscription, skip RevenueCat check
      if (hasManualSubscription) {
        console.log("🔑 User has manual subscription");
        setSubscriptions(["Pro"]);
        if (isOnboardingCompleted) {
          router.push("/home");
        } else {
          Alert.alert(
            t("error"),
            t("accountNotRegistered")
          );
        }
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
        setSubscriptions(["Pro"]);
        if (isOnboardingCompleted) {
          router.push("/home");
        } else {
          Alert.alert(
            t("error"),
            t("accountNotRegistered")
          );
        }
      } else {
        setSubscriptions([]);
        if (isOnboardingCompleted) {
          router.push("/onboarding/paywall?from=sign-in" as any);
        } else {
          Alert.alert(
            t("error"),
            t("accountNotRegistered")
          );
        }
      }
    } catch (error) {
      console.error("Error checking subscription:", error);
      // On error, redirect to paywall to be safe
      router.push("/onboarding/paywall?from=sign-in" as any);
    } finally {
      setIsRegistingInProgress(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsRegistingInProgress(true);
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();

      if (isSuccessResponse(response)) {
        if (!response.data?.idToken) {
          throw new Error("Failed to get google token");
        }
        await handleSignIn({
          token: response.data?.idToken,
          authMethod: "GOOGLE",
          setLoading: setIsGoogleLoading,
          authThrowThirdParty,
          onSuccess: async (authResponse) => {
            await checkSubscriptionAndRedirect(
              authResponse.authThrowThirdParty.isOnboardingCompleted,
              authResponse.authThrowThirdParty.user.isManualSubscription === true
            );
          },
        });
      } else {
        setIsRegistingInProgress(false);
      }
    } catch (error: any) {
      console.error(error);
      setIsRegistingInProgress(false);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      setIsRegistingInProgress(true);
      setIsAppleLoading(true);

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      });

      if (!credential.identityToken) {
        throw new Error("Failed to get apple token");
      }

      await handleSignIn({
        token: credential.identityToken,
        authMethod: "APPLE",
        setLoading: setIsAppleLoading,
        authThrowThirdParty,
        onSuccess: async (authResponse) => {
          await checkSubscriptionAndRedirect(
            authResponse.authThrowThirdParty.isOnboardingCompleted,
            authResponse.authThrowThirdParty.user.isManualSubscription === true
          );
        },
      });
    } catch (error: any) {
      console.error(error);
      setIsRegistingInProgress(false);
    } finally {
      setIsAppleLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setIsRegistingInProgress(true);
    try {
      const response = await authThrowThirdParty({ input: { authMethod: "GOOGLE" } }, setIsDemoLoading);
      if (!response?.authThrowThirdParty?.user) {
        Alert.alert(t("error"), "Start the local backend with demo sign-in enabled.");
        return;
      }
      await checkSubscriptionAndRedirect(
        response.authThrowThirdParty.isOnboardingCompleted,
        response.authThrowThirdParty.user.isManualSubscription === true
      );
    } finally {
      setIsRegistingInProgress(false);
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
      <View style={styles.safeArea}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.closeButton}>
            <X size={24} color={ONBOARDING_THEME.text} strokeWidth={2} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <Image
            source={require("@/assets/images/save-progress.png")}
            style={styles.mascot}
            resizeMode="contain"
          />
          <Text style={styles.title}>{t("signInToMealion")}</Text>
          <Text style={styles.subtitle}>{t("continueYourJourney")}</Text>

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
                  pressed && styles.pressed,
                ]}
              >
                <Icon name="appleCompany" size={20} />
                <Text style={styles.socialButtonText}>
                  {t("continueWithApple")}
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
              <Text style={styles.socialButtonText}>
                {t("continueWithGoogle")}
              </Text>
            </Pressable>
          </View>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ONBOARDING_THEME.background,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
    alignItems: "flex-end",
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ONBOARDING_THEME.surface,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    alignItems: "center",
    justifyContent: "center",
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
  pressed: {
    opacity: 0.7,
  },
  socialButtonText: {
    fontSize: 17,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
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
