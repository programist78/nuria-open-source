import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import OnboardingLayout from "@/components/OnboardingLayout";
import Button from "@/components/Button";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import MascotHero from "@/components/onboarding/MascotHero";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";
import { t } from "@/const/translations";

export default function AllDoneScreen() {
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingGenerating);
  });

  return (
    <OnboardingLayout
      footer={<Button title={t("allDoneCta")} onPress={handleContinue} />}
    >
      <View style={styles.content}>
        <View style={styles.badgeContainer}>
          <View style={styles.checkBadge}>
            <Text style={styles.checkIcon}>✓</Text>
          </View>
          <Text style={styles.allDoneText}>{t("allDoneBadge")}</Text>
        </View>

        <Text style={styles.title}>{t("allDoneTitle")}</Text>
        <Text style={styles.subtitle}>{t("allDoneSubtitle")}</Text>

        <MascotHero
          variant="celebrate"
          artworkSource={require("@/assets/images/all-done.jpg")}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: ONBOARDING_THEME.success,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  checkIcon: {
    fontSize: 16,
    fontWeight: "700",
    color: ONBOARDING_THEME.darkButtonText,
  },
  allDoneText: {
    fontSize: 18,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
    lineHeight: 42,
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 25,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
  },
});
