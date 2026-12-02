import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Activity } from "lucide-react-native";
import Text from "@/components/Text";
import OnboardingLayout from "@/components/OnboardingLayout";
import Button from "@/components/Button";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function CaloriesBackScreen() {
  const progress = useOnboardingStore((state) => state.progress);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleYes = () => {
    nextStep();
    router.push(ROUTES.onboardingRollover);
  };

  const handleNo = () => {
    nextStep();
    router.push(ROUTES.onboardingRollover);
  };

  return (
    <OnboardingLayout
      footer={
        <View style={styles.buttonContainer}>
          <Button
            title={t("no")}
            variant="secondary"
            onPress={handleNo}
            fullWidth={false}
          />
          <Button title={t("yes")} onPress={handleYes} fullWidth={false} />
        </View>
      }
    >
      <View style={styles.content}>
        <Text style={styles.title}>{t("addCaloriesBack")}</Text>

        <View style={styles.imageCard}>
          <Activity size={140} color={ONBOARDING_THEME.accentStrong} strokeWidth={1.5} />
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
    lineHeight: 40,
    marginBottom: 32,
    textAlign: "center",
  },
  imageCard: {
    width: "100%",
    height: 280,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 28,
    backgroundColor: ONBOARDING_THEME.surface,
    overflow: "hidden",
    position: "relative" as const,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
});
