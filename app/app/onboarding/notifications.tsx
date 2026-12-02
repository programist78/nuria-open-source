import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "@/components/Button";
import { t } from "@/const/translations";
import { ROUTES } from "@/const/routes";
import OnboardingLayout from "@/components/OnboardingLayout";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useState } from "react";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import MascotHero from "@/components/onboarding/MascotHero";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const nextStep = useOnboardingStore((state) => state.nextStep);
  const requestPermission = useNotificationStore(
    (state) => state.requestPermission
  );

  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = useNavigationGuard(async () => {
    try {
      setIsLoading(true);

      await requestPermission();
      nextStep();
      router.push(ROUTES.onboardingAllDone);
      setIsLoading(false);
    } catch (error) {
      console.error("Error setting up notifications:", error);
      setIsLoading(false);
    }
  });

  return (
    <OnboardingLayout
      // progress={progress}
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          disabled={isLoading}
          loading={isLoading}
        />
      }
    >
      <View style={[styles.container]}>
        <View style={styles.content}>
          <MascotHero
            variant="support"
            artworkSource={require("@/assets/images/notifications.png")}
          />
          <Text style={styles.title}>{t("reachGoalsWithNotifications")}</Text>
          <Text style={styles.subtitle}>{t("getReminders")}</Text>
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ONBOARDING_THEME.background,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  content: {
    width: "100%",
    paddingHorizontal: 24,
    alignItems: "center",
    gap: 18,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 18,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
});
