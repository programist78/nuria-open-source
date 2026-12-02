import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Button from "@/components/Button";
import Text from "@/components/Text";
import OnboardingLayout from "@/components/OnboardingLayout";
import MascotHero from "@/components/onboarding/MascotHero";
import { ROUTES } from "@/const/routes";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { t } from "@/const/translations";

export default function GoalEncouragementScreen() {
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingWorkouts);
  });

  return (
    <OnboardingLayout
      footer={<Button title={t("goalEncouragementCta")} onPress={handleContinue} />}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{t("goalEncouragementTitle")}</Text>
        <Text style={styles.subtitle}>{t("goalEncouragementSubtitle")}</Text>

        <MascotHero
          variant="encourage"
          artworkSource={require("@/assets/images/goal_encourangement_2.jpg")}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    lineHeight: 42,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 17,
    fontWeight: "500",
    lineHeight: 26,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    paddingHorizontal: 10,
  },
});
