import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import MascotHero from "@/components/onboarding/MascotHero";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function RealisticTargetScreen() {
  const data = useOnboardingStore((state) => state.data);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const isGain = data.goal === "gain";
  const isMetric = data.unitSystem === "metric";

  const calculateWeightDifference = () => {
    if (!data.weightKg || !data.goalWeightKg) return { value: 0, unit: "lbs" };

    const diffKg = Math.abs(data.goalWeightKg - data.weightKg);

    if (isMetric) {
      return { value: diffKg.toFixed(1), unit: "kg" };
    } else {
      const diffLbs = diffKg * 2.20462;
      return { value: diffLbs.toFixed(1), unit: "lbs" };
    }
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingGoalSpeed);
  });

  const weightDiff = calculateWeightDifference();

  return (
    <OnboardingLayout
      title=""
      footer={<Button title={t("continue")} onPress={handleContinue} />}
    >
      <View style={styles.content}>
        <MascotHero
          variant="encourage"
          artworkSource={require("@/assets/images/realistic-target.jpg")}
        />

        <Text style={styles.title}>
          <Text style={styles.highlightedText}>
            {isGain ? t("gaining") : t("losing")} {weightDiff.value}{" "}
            {weightDiff.unit}
          </Text>
          {" " + t("isRealisticTarget")}
        </Text>

        <Text style={styles.subtitle}>{t("realisticTargetStats")}</Text>

        {/* <View style={styles.factCard}>
          <Text style={styles.factTitle}>{t("realisticFactTitle")}</Text>
          <Text style={styles.factText}>{t("realisticFactText")}</Text>
        </View> */}
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    gap: 22,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
    lineHeight: 40,
  },
  highlightedText: {
    color: ONBOARDING_THEME.accentStrong,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "500",
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 320,
  },
  factCard: {
    width: "100%",
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  factTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    marginBottom: 8,
    textAlign: "center",
  },
  factText: {
    fontSize: 15,
    lineHeight: 23,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
  },
});
