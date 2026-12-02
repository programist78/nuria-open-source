import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function ComparisonScreen() {
  const data = useOnboardingStore((state) => state.data);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const isGain = data.goal === "gain";

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingObstacle);
  });

  return (
    <OnboardingLayout
      title={isGain ? t("gainDoubleMealion") : t("loseDoubleMealion")}
      footer={<Button title={t("continue")} onPress={handleContinue} />}
    >
      <View style={styles.content}>
        <View style={styles.comparisonContainer}>
          <View style={[styles.comparisonColumn, styles.comparisonColumnMuted]}>
            <Text style={styles.columnTitle}>{t("withoutMealion")}</Text>
            <Text style={styles.columnMeta}>{t("comparisonWithoutMeta")}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, styles.barFillMuted]} />
            </View>
            <Text style={styles.statText}>{t("comparisonWithoutStat")}</Text>
          </View>

          <View style={[styles.comparisonColumn, styles.comparisonColumnHighlight]}>
            <Text style={styles.columnTitle}>{t("withMealion")}</Text>
            <Text style={styles.columnMeta}>{t("comparisonWithMeta")}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, styles.barFillHighlight]} />
            </View>
            <Text style={[styles.statText, styles.statTextHighlight]}>
              {t("comparisonWithStat")}
            </Text>
          </View>
        </View>

        <Text style={styles.description}>{t("comparisonDescription")}</Text>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 18,
  },
  comparisonContainer: {
    gap: 16,
  },
  comparisonColumn: {
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
  },
  comparisonColumnMuted: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderColor: ONBOARDING_THEME.border,
  },
  comparisonColumnHighlight: {
    backgroundColor: ONBOARDING_THEME.accentSoftest,
    borderColor: ONBOARDING_THEME.accentSoft,
  },
  columnTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    marginBottom: 8,
  },
  columnMeta: {
    fontSize: 15,
    lineHeight: 22,
    color: ONBOARDING_THEME.textMuted,
    marginBottom: 18,
  },
  barTrack: {
    width: "100%",
    height: 14,
    borderRadius: 999,
    backgroundColor: "#F3E3E3",
    overflow: "hidden",
    marginBottom: 14,
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
  },
  barFillMuted: {
    width: "28%",
    backgroundColor: "#D8CDD2",
  },
  barFillHighlight: {
    width: "86%",
    backgroundColor: ONBOARDING_THEME.accent,
  },
  statText: {
    fontSize: 18,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
  },
  statTextHighlight: {
    color: ONBOARDING_THEME.accentStrong,
  },
  description: {
    fontSize: 16,
    fontWeight: "500",
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    lineHeight: 24,
  },
});
