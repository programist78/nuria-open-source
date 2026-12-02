import { router } from "expo-router";
import * as StoreReview from "expo-store-review";
import { StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import OnboardingLayout from "@/components/OnboardingLayout";
import Button from "@/components/Button";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { useRef, useState } from "react";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function RatingScreen() {
  const isAskedForReviewRef = useRef(false);
  const [isReviewLoading, setIsReviewLoading] = useState(false);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleContinue = useNavigationGuard(async () => {
    if (!isAskedForReviewRef.current) {
      isAskedForReviewRef.current = true;
      setIsReviewLoading(true);

      try {
        await askForReview();
      } finally {
        setIsReviewLoading(false);
      }
      return;
    }

    nextStep();
    router.push(ROUTES.onboardingNotifications);
  });

  const askForReview = async () => {
    const isAvailable = await StoreReview.isAvailableAsync();

    if (isAvailable) {
      await StoreReview.requestReview();
    } else {
      console.log("Store review not available on this device");
    }
  };

  return (
    <OnboardingLayout
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          loading={isReviewLoading}
          disabled={isReviewLoading}
        />
      }
    >
      <View style={styles.content}>
        <Text style={styles.title}>{t("giveUsRating")}</Text>

        <View style={styles.heroCard}>
          <View style={styles.heroGlowLeft} />
          <View style={styles.heroGlowRight} />

          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeStar}>★</Text>
            <Text style={styles.heroBadgeText}>{t("appRatings")}</Text>
          </View>

          <Text style={styles.ratingHelper}>{t("mealionMadeForYou")}</Text>
        </View>

      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: 18,
    paddingTop: 18,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    lineHeight: 40,
    textAlign: "center",
  },
  heroCard: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 28,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    alignItems: "center",
    overflow: "hidden",
  },
  heroGlowLeft: {
    position: "absolute",
    top: -10,
    left: -24,
    width: 140,
    height: 140,
    borderRadius: 999,
    backgroundColor: "rgba(255, 216, 221, 0.38)",
  },
  heroGlowRight: {
    position: "absolute",
    bottom: -16,
    right: -18,
    width: 120,
    height: 120,
    borderRadius: 999,
    backgroundColor: "rgba(255, 240, 243, 0.92)",
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: ONBOARDING_THEME.glow,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    marginBottom: 18,
  },
  heroBadgeStar: {
    fontSize: 15,
    color: ONBOARDING_THEME.accentStrong,
  },
  heroBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
  ratingHelper: {
    fontSize: 16,
    fontWeight: "600",
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 260,
  },
});
