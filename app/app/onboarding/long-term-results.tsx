import { router } from "expo-router";
import { StyleSheet, View, Image } from "react-native";
import Text from "@/components/Text";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function LongTermResultsScreen() {
  const progress = useOnboardingStore((state) => state.progress);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingHeightWeight);
  });

  return (
    <OnboardingLayout
      title={t("mealionCreatesLongTerm")}
      // progress={progress}
      footer={<Button title={t("continue")} onPress={handleContinue} />}
    >
      <View style={styles.chartContainer}>
        <Image
          source={require("@/assets/images/long-term-results-gain.png")}
          style={styles.chartImage}
          resizeMode="contain"
        />
        <View style={styles.statBox}>
          <Text style={styles.statText}>{t("maintainWeightLoss")}</Text>
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  chartContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },
  chartImage: {
    width: "100%",
    height: 200,
  },
  statBox: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 22,
    padding: 20,
    marginTop: 24,
    width: "100%",
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  statText: {
    fontSize: 15,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
    lineHeight: 22,
  },
});
