import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import OnboardingLayout from "@/components/OnboardingLayout";
import Button from "@/components/Button";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import MascotHero from "@/components/onboarding/MascotHero";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";
import { t } from "@/const/translations";

export default function TrustScreen() {
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push("/onboarding/rating" as any);
  });

  return (
    <OnboardingLayout
      footer={<Button title={t("continue")} onPress={handleContinue} />}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{t("trustTitle")}</Text>
        <Text style={styles.subtitle}>{t("trustSubtitle")}</Text>

        <MascotHero
          variant="support"
          artworkSource={require("@/assets/images/trust.jpg")}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: 20,
  },
  title: {
    fontSize: 35,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
    lineHeight: 42,
  },
  subtitle: {
    fontSize: 17,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    lineHeight: 25,
  },
  privacyBox: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 24,
    padding: 22,
    alignItems: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  privacyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    marginBottom: 8,
    textAlign: "center",
  },
  privacyText: {
    fontSize: 15,
    color: ONBOARDING_THEME.textMuted,
    lineHeight: 22,
    textAlign: "center",
  },
});
