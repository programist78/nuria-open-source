import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import Text from "@/components/Text";
import OnboardingLayout from "@/components/OnboardingLayout";
import MascotHero from "@/components/onboarding/MascotHero";
import { t } from "@/const/translations";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";

const HOLD_DURATION_MS = 1200;

export default function CommitmentScreen() {
  const holdProgress = useRef(new Animated.Value(0)).current;
  const holdAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const completeFlow = useNavigationGuard(() => {
    router.push("/onboarding/paywall?from=onboarding" as any);
  });

  const startHold = () => {
    if (isCompleting) return;

    setIsHolding(true);
    holdAnimationRef.current?.stop();

    holdAnimationRef.current = Animated.timing(holdProgress, {
      toValue: 1,
      duration: HOLD_DURATION_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    holdAnimationRef.current.start(async ({ finished }) => {
      if (!finished) return;

      setIsCompleting(true);
      setIsHolding(false);

      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      completeFlow();
    });
  };

  const cancelHold = () => {
    if (isCompleting) return;

    holdAnimationRef.current?.stop();
    setIsHolding(false);

    Animated.timing(holdProgress, {
      toValue: 0,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  };

  const fillWidth = holdProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <OnboardingLayout
      showBack={false}
      showProgress={false}
      scrollEnabled={false}
      footer={
        <View style={styles.footerContent}>
          <Text style={styles.footerHint}>
            {isHolding ? t("commitmentHolding") : t("commitmentHint")}
          </Text>

          <Pressable
            onPressIn={startHold}
            onPressOut={cancelHold}
            disabled={isCompleting}
            style={({ pressed }) => [
              styles.holdButton,
              pressed && !isCompleting && styles.holdButtonPressed,
            ]}
          >
            <Animated.View style={[styles.holdFill, { width: fillWidth }]} />
            <View style={styles.holdContent}>
              <Ionicons
                name="paw"
                size={22}
                color={ONBOARDING_THEME.darkButtonText}
              />
              <Text style={styles.holdLabel}>{t("commitmentCta")}</Text>
            </View>
          </Pressable>
        </View>
      }
    >
      <View style={styles.content}>
        <MascotHero
          variant="commitment"
          compact
          artworkSource={require("@/assets/images/commitment.png")}
        />

        <View style={styles.copyBlock}>
          <Text style={styles.title}>{t("commitmentTitle")}</Text>
          <Text style={styles.subtitle}>{t("commitmentSubtitle")}</Text>
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 24,
  },
  copyBlock: {
    gap: 12,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
    color: ONBOARDING_THEME.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 25,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  footerContent: {
    gap: 12,
  },
  footerHint: {
    fontSize: 14,
    fontWeight: "600",
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
  },
  holdButton: {
    position: "relative",
    height: 58,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.accentSoft,
    backgroundColor: "rgba(255, 198, 209, 0.18)",
  },
  holdButtonPressed: {
    transform: [{ scale: 0.995 }],
  },
  holdFill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: ONBOARDING_THEME.accent,
  },
  holdContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  holdLabel: {
    fontSize: 17,
    fontWeight: "700",
    color: ONBOARDING_THEME.darkButtonText,
  },
});
