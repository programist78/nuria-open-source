import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  StyleSheet,
  View,
  Pressable,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState, useMemo } from "react";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";
import { ROUTES } from "@/const/routes";
import { PLAN } from "@/const/plan";
import { t } from "@/const/translations";
import { X, Check, Sparkles } from "lucide-react-native";
import { useUserStore } from "@/store/useUserStore";
import { trackTikTokStartTrial } from "@/services/tiktok";
import { trackAppsFlyerStartTrial } from "@/services/appsflyer";
import { PAYWALL_THEME } from "@/constants/paywallTheme";

export default function OneTimeOfferScreen() {
  const insets = useSafeAreaInsets();
  const [isLoading, setIsLoading] = useState(false);
  const packages = useRevenueCatStore((state) => state.packages);
  const purchasePackage = useRevenueCatStore((state) => state.purchasePackage);
  const logout = useUserStore((state) => state.logout);

  const { from } = useLocalSearchParams<{ from?: string }>();

  // Get yearly package
  const yearlyPackage = useMemo(
    () => packages.find((p) => p.identifier === PLAN.ANNUAL_OFFER),
    [packages]
  );

  const yearlyPackageWithoutSale = useMemo(
    () => packages.find((p) => p.identifier === PLAN.ANNUAL_TRIAL),
    [packages]
  );

  // Calculate prices
  // Old price - regular annual plan price
  const oldPrice = yearlyPackageWithoutSale?.product.price
    ? `${yearlyPackageWithoutSale.product.priceString}`
    : "$10.00";

  // New price - discounted annual plan divided by 12
  const newPricePerMonth = yearlyPackage?.product.price
    ? (yearlyPackage.product.price / 12).toFixed(2)
    : "2.99";

  const newPricePerYear = yearlyPackage?.product.priceString || "$34.99";

  const currencyCode = yearlyPackage?.product.currencyCode || "USD";
  // Get currency symbol - default to currency code if symbol not available
  const getCurrencySymbol = (code: string) => {
    const symbols: Record<string, string> = {
      USD: "$",
      EUR: "€",
      GBP: "£",
      JPY: "¥",
    };
    return symbols[code] || code;
  };
  const currencySymbol = getCurrencySymbol(currencyCode);

  const yearlyPrice = yearlyPackage?.product.priceString || "$34.99";

  console.log("from", from);

  const handleClose = async () => {
    // When closing one-time offer, redirect to paywall
    // router.push(ROUTES.onboardingPaywall);

    if (from === "home") {
      await logout();
      router.push(ROUTES.getStarted as any);
    } else if (from === "sign-in") {
      await logout();
      router.push(ROUTES.signIn);
    } else {
      // Otherwise, navigate to congratulations (onboarding flow)
      router.push("/onboarding/paywall?from=onboarding&skipDiscountPrompt=1");
    }
  };

  const handleStartFreeTrial = async () => {
    //     const planType = selectedPlan === 'yearly'
    //       ? (freeTrialEnabled ? 'ANNUAL_DISCOUNTED_TRIAL' : 'ANNUAL_OFFER')
    //       : 'MONTHLY_TRIAL';

    await purchasePackage(
      "ANNUAL_OFFER" as keyof typeof PLAN,
      setIsLoading,
      null,
      async () => {
        await Promise.allSettled([
          trackTikTokStartTrial("one_time_offer"),
          trackAppsFlyerStartTrial("one_time_offer"),
        ]);
        // On success - wait a bit to ensure data is synced
        await new Promise((resolve) => setTimeout(resolve, 500));
        // Redirect to home
        router.replace(ROUTES.home as any);
      }
    );
    // If purchase fails or is cancelled, user stays on this page
  };
  return (
    <View style={styles.container}>
      <View style={styles.backgroundGlowTop} />
      <View style={styles.backgroundGlowRight} />
      <View style={styles.backgroundGlowBottom} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 250 },
        ]}
      >
        <View style={styles.topBar}>
          <View style={styles.headerBadge}>
            <Sparkles size={14} color={PAYWALL_THEME.accentStrong} />
            <Text style={styles.headerBadgeText}>{t("lowestPriceEver")}</Text>
          </View>

          <Pressable onPress={handleClose} style={styles.closeButton}>
            <X width={22} height={22} color={PAYWALL_THEME.text} />
          </Pressable>
        </View>

        <View style={styles.heroSection}>
          <Text style={styles.title}>{t("yourOneTimeOffer")}</Text>
          <Text style={styles.disclaimer}>{t("oneTimeOfferDisclaimer")}</Text>
        </View>

        <View style={styles.offerCardWrapper}>
          <LinearGradient
            colors={[
              PAYWALL_THEME.accentSoftest,
              "#FFF9F7",
              PAYWALL_THEME.surfaceSoft,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.offerCard}
          >
            <View style={styles.offerGlowLeft} />
            <View style={styles.offerGlowRight} />
            <View style={styles.offerSparkleTopLeft}>
              <Sparkles size={18} color={PAYWALL_THEME.accentStrong} />
            </View>
            <View style={styles.offerSparkleBottomRight}>
              <Sparkles size={18} color={PAYWALL_THEME.accentStrong} />
            </View>

            <View style={styles.offerChip}>
              <Text style={styles.offerChipText}>{t("forever")}</Text>
            </View>

            <View style={styles.offerCenter}>
              <Text style={styles.badgeText}>{t("fiftyPercentOff")}</Text>
              <Text style={styles.badgeSubtext}>{t("whatAreYouWaitingFor")}</Text>
            </View>

            <View style={styles.priceContainer}>
              <Text style={styles.oldPrice}>{oldPrice}</Text>
              <Text style={styles.newPrice}>{newPricePerYear}</Text>
            </View>
{/* 
            <View style={styles.microProofChip}>
              <Text style={styles.microProofText}>{t("lessThanCoffee")}</Text>
            </View> */}

            {/* <View style={styles.benefitsRow}>
              <View style={styles.benefitPill}>
                <Text style={styles.benefitPillText}>{t("freeTrialEnabled")}</Text>
              </View>
              <View style={styles.benefitPill}>
                <Text style={styles.benefitPillText}>{t("lowestPriceEver")}</Text>
              </View>
            </View> */}
          </LinearGradient>
        </View>
      </ScrollView>

      <View
        style={[styles.bottomContainer, { paddingBottom: insets.bottom + 10 }]}
      >
        <Pressable style={styles.planOption}>
          <View style={styles.trialBanner}>
            <Text style={styles.trialBannerText}>{t("threeDayFreeTrial")}</Text>
          </View>

          <View style={styles.planOptionContent}>
            <View style={styles.planOptionLeft}>
              <Text style={styles.planOptionTitle}>{t("yearlyPlan")}</Text>
              <Text style={styles.planOptionSubtext}>
                {currencySymbol}
                {newPricePerMonth} {t("perMonth")}
              </Text>
            </View>
            <Text style={styles.planOptionPrice}>{yearlyPrice}</Text>
          </View>
        </Pressable>

        <Pressable
          onPress={handleStartFreeTrial}
          style={({ pressed }) => [
            styles.startButton,
            pressed && styles.pressed,
            isLoading && styles.startButtonDisabled,
          ]}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={PAYWALL_THEME.darkButtonText} />
          ) : (
            <Text style={styles.startButtonText}>{t("startFreeTrial")}</Text>
          )}
        </Pressable>

        {/* Footer */}
        <View style={styles.footer}>
          <Check size={18} color={PAYWALL_THEME.text} />
          <Text style={styles.footerText}>
            {t("noCommitmentCancelAnytime")}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PAYWALL_THEME.background,
  },
  backgroundGlowTop: {
    position: "absolute",
    top: -96,
    left: -44,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: "rgba(255, 216, 221, 0.46)",
  },
  backgroundGlowRight: {
    position: "absolute",
    top: 200,
    right: -76,
    width: 230,
    height: 230,
    borderRadius: 999,
    backgroundColor: "rgba(255, 240, 243, 0.92)",
  },
  backgroundGlowBottom: {
    position: "absolute",
    bottom: 120,
    left: -40,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(255, 216, 221, 0.24)",
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  bottomContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingTop: 18,
    backgroundColor: PAYWALL_THEME.surfaceElevated,
    borderTopWidth: 1,
    borderTopColor: PAYWALL_THEME.border,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 34,
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: PAYWALL_THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: PAYWALL_THEME.border,
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: "800",
    color: PAYWALL_THEME.accentStrong,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PAYWALL_THEME.surfaceElevated,
    borderWidth: 1,
    borderColor: PAYWALL_THEME.border,
  },
  heroSection: {
    marginBottom: 30,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: PAYWALL_THEME.text,
    textAlign: "center",
    lineHeight: 42,
    marginBottom: 14,
  },
  offerCardWrapper: {
    marginBottom: 28,
  },
  offerCard: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: PAYWALL_THEME.border,
    shadowColor: PAYWALL_THEME.shadow,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
  offerGlowLeft: {
    position: "absolute",
    top: 26,
    left: -18,
    width: 140,
    height: 140,
    borderRadius: 999,
    backgroundColor: "rgba(255, 216, 221, 0.30)",
  },
  offerGlowRight: {
    position: "absolute",
    bottom: 24,
    right: -18,
    width: 130,
    height: 130,
    borderRadius: 999,
    backgroundColor: "rgba(255, 240, 243, 0.92)",
  },
  offerSparkleTopLeft: {
    position: "absolute",
    top: 72,
    left: 20,
    opacity: 0.55,
  },
  offerSparkleBottomRight: {
    position: "absolute",
    right: 20,
    bottom: 82,
    opacity: 0.55,
  },
  offerChip: {
    alignSelf: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: PAYWALL_THEME.accentStrong,
    marginBottom: 22,
  },
  offerChipText: {
    fontSize: 11,
    fontWeight: "800",
    color: PAYWALL_THEME.darkButtonText,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  offerCenter: {
    alignItems: "center",
    marginBottom: 18,
  },
  badgeText: {
    fontSize: 46,
    fontWeight: "800",
    color: PAYWALL_THEME.text,
    letterSpacing: -1,
    marginBottom: 8,
    textAlign: "center",
  },
  badgeSubtext: {
    fontSize: 15,
    fontWeight: "600",
    color: PAYWALL_THEME.textMuted,
    textAlign: "center",
  },
  priceContainer: {
    alignItems: "baseline",
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginBottom: 18,
  },
  oldPrice: {
    fontSize: 22,
    color: PAYWALL_THEME.textMuted,
    fontWeight: "700",
    textDecorationLine: "line-through",
  },
  newPrice: {
    fontSize: 34,
    fontWeight: "800",
    color: PAYWALL_THEME.text,
  },
  disclaimer: {
    fontSize: 15,
    color: PAYWALL_THEME.textMuted,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  microProofChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderWidth: 1,
    borderColor: "rgba(34, 29, 23, 0.08)",
    marginBottom: 18,
  },
  microProofText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#5A534B",
  },
  benefitsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  benefitPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(47, 42, 35, 0.06)",
  },
  benefitPillText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4A433D",
  },
  trialToggleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  trialLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: PAYWALL_THEME.text,
  },
  trialBanner: {
    backgroundColor: PAYWALL_THEME.accentStrong,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    alignItems: "center",
    marginBottom: 0,
  },
  trialBannerText: {
    fontSize: 12,
    fontWeight: "700",
    color: PAYWALL_THEME.darkButtonText,
    letterSpacing: 1.1,
  },
  planOption: {
    backgroundColor: PAYWALL_THEME.surface,
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: PAYWALL_THEME.borderStrong,
    shadowColor: PAYWALL_THEME.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  planOptionContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: PAYWALL_THEME.surfaceElevated,
    padding: 18,
  },
  planOptionLeft: {
    flex: 1,
  },
  planOptionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: PAYWALL_THEME.text,
    marginBottom: 6,
  },
  planOptionSubtext: {
    fontSize: 14,
    color: PAYWALL_THEME.textMuted,
    fontWeight: "500",
  },
  planOptionPrice: {
    fontSize: 22,
    fontWeight: "800",
    color: PAYWALL_THEME.text,
  },
  startButton: {
    minHeight: 58,
    backgroundColor: PAYWALL_THEME.accent,
    borderRadius: 29,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: PAYWALL_THEME.accentStrong,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 8,
  },
  startButtonDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.8,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: PAYWALL_THEME.darkButtonText,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  checkmark: {
    fontSize: 18,
    color: PAYWALL_THEME.text,
    fontWeight: "600",
  },
  footerText: {
    fontSize: 13,
    fontWeight: "600",
    color: PAYWALL_THEME.textMuted,
  },
});
