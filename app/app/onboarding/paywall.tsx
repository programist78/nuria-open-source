import { router, useLocalSearchParams } from "expo-router";
import {
  Pressable,
  StyleSheet,
  View,
  ScrollView,
  Linking,
  Image,
  ActivityIndicator,
  Animated,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useState, useMemo, useRef, useEffect } from "react";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";
import { useUserStore } from "@/store/useUserStore";
import { ROUTES } from "@/const/routes";
import { PLAN } from "@/const/plan";
import { t } from "@/const/translations";
import { Ionicons } from "@expo/vector-icons";
import PlanSelectionModal from "@/components/paywall/PlanSelectionModal";
import PlatformFeaturesSection from "@/components/paywall/PlatformFeaturesSection";
import PaywallHeader from "@/components/paywall/Header";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { trackTikTokStartTrial } from "@/services/tiktok";
import { trackAppsFlyerStartTrial } from "@/services/appsflyer";
import { PAYWALL_THEME } from "@/constants/paywallTheme";

export type PlanType = "yearly" | "monthly";

export default function PaywallScreen() {
  const insets = useSafeAreaInsets();
  const promoPulse = useRef(new Animated.Value(1)).current;
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanType>("monthly");
  const [isPlansModalVisible, setIsPlansModalVisible] = useState(false);
  const [isDiscountPromptVisible, setIsDiscountPromptVisible] = useState(false);
  const { from, skipDiscountPrompt } = useLocalSearchParams<{
    from?: string;
    skipDiscountPrompt?: string;
  }>();

  const data = useOnboardingStore((state) => state.data);
  const packages = useRevenueCatStore((state) => state.packages);
  const hasDiscount = useRevenueCatStore((state) => state.hasDiscount);
  const isInitialized = useRevenueCatStore((state) => state.isInitialized);
  const loadData = useOnboardingStore((state) => state.loadData);
  const logout = useUserStore((state) => state.logout);
  const purchasePackage = useRevenueCatStore((state) => state.purchasePackage);
  const restorePermissions = useRevenueCatStore(
    (state) => state.restorePermissions
  );
  console.log("packages", packages);
  // Get packages by type - use discounted plans if hasDiscount is true
  const yearlyPackage = useMemo(
    () =>
      packages.find((p) =>
        hasDiscount
          ? p.identifier === PLAN.YEARLY_DISCOUNTED
          : p.identifier === PLAN.ANNUAL_TRIAL
      ),
    [packages, hasDiscount]
  );

  const monthlyPackage = useMemo(
    () =>
      packages.find((p) =>
        hasDiscount
          ? p.identifier === PLAN.MONTHLY_DISCOUNTED
          : p.identifier === PLAN.MONTHLY_TRIAL
      ),
    [packages, hasDiscount]
  );
  console.log(
    "yearlyPackage?.product.priceString",
    yearlyPackage?.product.priceString
  );
  // Get prices
  const yearlyPrice = yearlyPackage?.product.priceString || "69,99 USD";
  const yearlyMonthlyPrice = yearlyPackage?.product.price
    ? `${(yearlyPackage.product.price / 12).toFixed(2)} ${
        yearlyPackage.product.currencyCode
      }`
    : "5.83 USD";
  const monthlyPrice = monthlyPackage?.product.priceString || "9.99 USD";

  const handleContinue = useNavigationGuard(async () => {
    // Use discounted plans if hasDiscount is true
    let planType: keyof typeof PLAN;
    if (selectedPlan === "yearly") {
      planType = hasDiscount ? "YEARLY_DISCOUNTED" : "ANNUAL_TRIAL";
    } else {
      planType = hasDiscount ? "MONTHLY_DISCOUNTED" : "MONTHLY_TRIAL";
    }
    console.log("planType", planType);

    await purchasePackage(planType, setIsLoading, null, async () => {
      await Promise.allSettled([
        trackTikTokStartTrial(`paywall_${selectedPlan}`),
        trackAppsFlyerStartTrial(`paywall_${selectedPlan}`),
      ]);
      // On success - wait a bit to ensure data is synced
      await new Promise((resolve) => setTimeout(resolve, 500));
      // Redirect to home
      router.replace(ROUTES.home as any);
    });
    // If purchase fails or is cancelled, user stays on this page
  });

  console.log("from", from);

  const handleClose = async () => {
    // If user came from home screen, logout and redirect to get-started
    router.push(`/onboarding/one-time-offer?from=${from}`);
    // if (from === "home") {
    //   await logout();
    //   router.push(ROUTES.getStarted as any);
    // } else if (from === "sign-in") {
    //   await logout();
    //   router.push(ROUTES.signIn);
    // } else {
    //   // Otherwise, navigate to congratulations (onboarding flow)
    //   router.push(ROUTES.onboardingOneTimeOffer);
    // }
  };


  const handleRestore = async () => {
    try {
      setIsLoading(true);
      const response = await restorePermissions();

      console.log(
        "response.activeSubscriptions.length",
        response.activeSubscriptions.length
      );

      if (response.activeSubscriptions.length === 0) {
        return;
      }
      // Wait a bit to ensure data is synced
      // Check if user now has subscription and redirect
      router.replace(ROUTES.home as any);
    } catch (error) {
      console.error("Restore failed:", error);
    } finally {
      setIsLoading(false);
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

  const handleOpenPlansModal = () => {
    setSelectedPlan(selectedPlan);
    setIsPlansModalVisible(true);
  };

  const handleClosePlansModal = () => {
    setIsPlansModalVisible(false);
  };

  const handleSelectPlanInModal = (plan: PlanType) => {
    setSelectedPlan(plan);
  };

  useEffect(() => {
    if (!data.goal) {
      loadData();
    }
  }, []);

  useEffect(() => {
    if (skipDiscountPrompt === "1") {
      setIsDiscountPromptVisible(false);
      return;
    }

    const timer = setTimeout(() => {
      setIsDiscountPromptVisible(true);
    }, 220);

    return () => clearTimeout(timer);
  }, [skipDiscountPrompt]);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(promoPulse, {
            toValue: 1.04,
            duration: 1100,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(promoPulse, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [promoPulse]);
  console.log("isInitialized", isInitialized);

  // Reload packages when component mounts if RevenueCat is initialized
  // This ensures we have the correct packages based on hasDiscount

  const handleCloseDiscountPrompt = () => {
    setIsDiscountPromptVisible(false);
  };

  const handleOpenDiscountOffer = () => {
    setIsDiscountPromptVisible(false);
    router.push(`/onboarding/one-time-offer?from=${from ?? "onboarding"}`);
  };

  return (
    <View style={styles.container}>
      <PaywallHeader handleClose={handleClose} handleRestore={handleRestore} />
      <Animated.View
        style={[
          styles.floatingOfferBubble,
          {
            top: insets.top + 50,
            transform: [{ scale: promoPulse }],
          },
        ]}
      >
        <Pressable
          onPress={() => router.push(ROUTES.onboardingOneTimeOffer)}
          hitSlop={8}
          style={styles.floatingOfferButton}
        >
          <View style={styles.floatingOfferIconWrap}>
            <Ionicons name="sparkles" size={14} color={Colors.white} />
          </View>
          <Text style={styles.floatingOfferText}>{t("springDiscountForYou")}</Text>
        </Pressable>
      </Animated.View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageContainer}>
          <Image
            source={require("@/assets/images/home-icon.png")}
            style={styles.heroImage}
            resizeMode="contain"
          />
          <LinearGradient
            colors={[
              "transparent",
              "rgba(255, 247, 242, 0.28)",
              PAYWALL_THEME.background,
            ]}
            locations={[0, 0.3, 0.7, 1]}
            style={styles.gradientOverlay}
          />
        </View>

        <View style={styles.titleContainer}>
          <Text style={styles.title}>
            {data.goal === "lose"
              ? t("loseWeigth")
              : data.goal === "gain"
              ? t("gainWeigth")
              : t("maintainWeigth")}
          </Text>
        </View>

        <PlatformFeaturesSection />
      </ScrollView>

      <View
        style={[styles.bottomSection, { paddingBottom: insets.bottom + 10 }]}
      >
        <View style={styles.pricingContainer}>
          {/* Main Price - Most Prominent */}
          {/* <View style={styles.mainPriceContainer}>
            <Text style={styles.mainPriceAmount}>
              {selectedPlan === "yearly" ? yearlyPrice : monthlyPrice}
            </Text>
            <Text style={styles.mainPricePeriod}>
              /{selectedPlan === "yearly" ? t("year") : t("month")}
            </Text>
          </View> */}

          <View style={styles.trialInfoContainer}>
            <Ionicons
              name="checkmark-circle"
              size={14}
              color={PAYWALL_THEME.successText}
            />
            <Text style={styles.trialInfoText}>
              {t("daysFree")}{" "}
              {selectedPlan === "yearly"
                ? `${yearlyPrice}/${t("year")}`
                : `${monthlyPrice}/${t("month")}`}
              . {t("cancelAnyTime")}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleContinue}
          style={({ pressed }) => [
            styles.continueButton,
            pressed && styles.pressed,
          ]}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text style={styles.continueButtonText}>{t("startBtn")}</Text>
          )}
        </Pressable>

        <Pressable
          onPress={handleOpenPlansModal}
          style={styles.viewAllPlansButton}
        >
          <Text style={styles.viewAllPlansText}>{t("viewPlans")}</Text>
        </Pressable>

        <Text style={styles.termsText}>
          {t("byContinuingAgree")}{" "}
          <Text style={styles.termsLink} onPress={handleTerms}>
            {t("termsOfService")}
          </Text>{" "}
          {t("and")}{" "}
          <Text style={styles.termsLink} onPress={handlePrivacy}>
            {t("privacyPolicy")}
          </Text>
        </Text>
      </View>

      {/* Plans Selection Modal */}
      <PlanSelectionModal
        isPlansModalVisible={isPlansModalVisible}
        yearlyPrice={yearlyPrice}
        monthlyPrice={monthlyPrice}
        isLoading={isLoading}
        handleClosePlansModal={handleClosePlansModal}
        selectedPlan={selectedPlan}
        handleSelectPlanInModal={handleSelectPlanInModal}
        setIsPlansModalVisible={setIsPlansModalVisible}
        handleContinue={handleContinue}
      />

      <Modal
        visible={isDiscountPromptVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseDiscountPrompt}
      >
        <View style={styles.discountPromptOverlay}>
          <Pressable
            style={styles.discountPromptBackdrop}
            onPress={handleCloseDiscountPrompt}
          />

          <View style={styles.discountPromptSheet}>
            <View style={styles.discountPromptHandle} />

            <View style={styles.discountPromptBadge}>
              <Ionicons
                name="sparkles"
                size={16}
                color={PAYWALL_THEME.accentStrong}
              />
              <Text style={styles.discountPromptBadgeText}>
                {t("springOfferUnlocked")}
              </Text>
            </View>

            <Text style={styles.discountPromptTitle}>
              {t("discountPromptTitle")}
            </Text>
            <Text style={styles.discountPromptSubtitle}>
              {t("discountPromptSubtitle")}
            </Text>

            <View style={styles.discountPromptPriceRow}>
              <Text style={styles.discountPromptOldPrice}>{yearlyPrice}</Text>
              <Text style={styles.discountPromptArrow}>→</Text>
              <Text style={styles.discountPromptNewPrice}>{t("fiftyPercentOff")}</Text>
            </View>

            <Pressable
              onPress={handleOpenDiscountOffer}
              style={({ pressed }) => [
                styles.discountPromptButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.discountPromptButtonText}>
                {t("claimSpringOffer")}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCloseDiscountPrompt}
              style={styles.discountPromptSecondary}
            >
              <Text style={styles.discountPromptSecondaryText}>
                {t("maybeLater")}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PAYWALL_THEME.background,
  },
  scrollContent: {
    paddingHorizontal: 0,
    paddingBottom: 20,
  },
  bottomSection: {
    backgroundColor: PAYWALL_THEME.background,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: PAYWALL_THEME.border,
  },
  imageContainer: {
    width: "100%",
    height: 220,
    overflow: "hidden",
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: 280,
    position: "absolute",
    top: -90, // Show bottom half of the image
    // left: 1
  },
  floatingOfferBubble: {
    position: "absolute",
    right: 20,
    zIndex: 11,
    borderRadius: 999,
    backgroundColor: PAYWALL_THEME.accentStrong,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.36)",
    shadowColor: PAYWALL_THEME.accentStrong,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 9,
  },
  floatingOfferButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  floatingOfferIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  floatingOfferText: {
    fontSize: 14,
    fontWeight: "800",
    color: Colors.white,
    letterSpacing: 0.2,
  },
  gradientOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 1,
  },
  brandingContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
    alignItems: "center",
  },
  brandingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  appName: {
    fontSize: 28,
    fontWeight: "700",
    color: PAYWALL_THEME.text,
  },
  plusBadge: {
    backgroundColor: PAYWALL_THEME.successText,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 5,
  },
  plusBadgeText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.white,
  },
  titleContainer: {
    // paddingHorizontal: 20,
    marginBottom: 32,
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: PAYWALL_THEME.text,
    textAlign: "center",
    lineHeight: 34,
  },
  pricingContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  // Main price - Most prominent element
  mainPriceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginBottom: 8,
  },
  mainPriceAmount: {
    fontSize: 20,
    fontWeight: "700",
    color: PAYWALL_THEME.text,
  },
  mainPricePeriod: {
    fontSize: 20,
    fontWeight: "600",
    color: PAYWALL_THEME.text,
    lineHeight: 24,
  },
  // Trial info - Subordinate element
  trialInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: PAYWALL_THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: PAYWALL_THEME.border,
  },
  trialInfoText: {
    fontSize: 14,
    color: PAYWALL_THEME.textMuted,
    lineHeight: 20,
    fontWeight: "500",
  },
  continueButton: {
    height: 56,
    backgroundColor: PAYWALL_THEME.accent,
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 12,
    shadowColor: PAYWALL_THEME.accentStrong,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 5,
  },
  pressed: {
    opacity: 0.8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
    textAlign: 'center'
  },
  viewAllPlansButton: {
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  viewAllPlansText: {
    fontSize: 16,
    color: PAYWALL_THEME.text,
    fontWeight: "600",
  },
  termsText: {
    fontSize: 12,
    color: PAYWALL_THEME.textMuted,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 20,
  },
  termsLink: {
    fontWeight: "600",
    textDecorationLine: "underline",
    color: PAYWALL_THEME.text,
  },
  discountPromptOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  discountPromptBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(34, 24, 33, 0.18)",
  },
  discountPromptSheet: {
    backgroundColor: PAYWALL_THEME.surfaceElevated,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderColor: PAYWALL_THEME.border,
    shadowColor: PAYWALL_THEME.shadow,
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 12,
  },
  discountPromptHandle: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: 999,
    backgroundColor: PAYWALL_THEME.borderStrong,
    marginBottom: 18,
  },
  discountPromptBadge: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: PAYWALL_THEME.accentSoftest,
    borderWidth: 1,
    borderColor: PAYWALL_THEME.border,
    marginBottom: 16,
  },
  discountPromptBadgeText: {
    fontSize: 13,
    fontWeight: "800",
    color: PAYWALL_THEME.accentStrong,
    letterSpacing: 0.2,
  },
  discountPromptTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    color: PAYWALL_THEME.text,
    textAlign: "center",
    marginBottom: 10,
  },
  discountPromptSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: PAYWALL_THEME.textMuted,
    textAlign: "center",
    marginBottom: 18,
  },
  discountPromptPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 22,
  },
  discountPromptOldPrice: {
    fontSize: 18,
    fontWeight: "600",
    color: PAYWALL_THEME.textMuted,
    textDecorationLine: "line-through",
  },
  discountPromptArrow: {
    fontSize: 18,
    fontWeight: "700",
    color: PAYWALL_THEME.textMuted,
  },
  discountPromptNewPrice: {
    fontSize: 18,
    fontWeight: "800",
    color: PAYWALL_THEME.accentStrong,
  },
  discountPromptButton: {
    height: 56,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PAYWALL_THEME.accent,
    marginBottom: 12,
    shadowColor: PAYWALL_THEME.accentStrong,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 5,
  },
  discountPromptButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
  discountPromptSecondary: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  discountPromptSecondaryText: {
    fontSize: 15,
    fontWeight: "600",
    color: PAYWALL_THEME.textMuted,
  },
});
