import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function GoalSpeedScreen() {
  const data = useOnboardingStore((state) => state.data);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const isGain = data.goal === "gain";
  const isMetric = data.unitSystem === "metric";

  // Speed values in lbs per week
  const minSpeed = 0.2;
  const maxSpeed = 3.0;
  const sliderWidth = 300;
  const [speed, setSpeed] = useState<number>(1.0);

  const handleSliderChange = (value: number) => {
    setSpeed(value);
  };

  const handleContinue = useNavigationGuard(() => {
    // Convert speed to kg if needed for backend
    const speedInKg = speed * 0.453592;
    updateData({ speedPerWeek: speedInKg });
    nextStep();
    router.push(ROUTES.onboardingComparison);
  });

  const getDisplaySpeed = () => {
    if (isMetric) {
      return `${(speed * 0.453592).toFixed(1)} kg`;
    }
    return `${speed.toFixed(1)} lbs`;
  };

  return (
    <OnboardingLayout
      title={t("howFastReachGoal")}
      footer={<Button title={t("continue")} onPress={handleContinue} />}
    >
      <View style={styles.content}>
        <View style={styles.speedDisplay}>
          <Text style={styles.label}>
            {isGain ? t("gainWeightSpeed") : t("lossWeightSpeed")}
          </Text>
          <Text style={styles.speedValue}>{getDisplaySpeed()}</Text>
        </View>

        <View style={styles.sliderContainer}>
          <View style={styles.iconRow}>
            <Text style={styles.icon}>🦥</Text>
            <Text style={styles.icon}>🐢</Text>
            <Text style={styles.icon}>🐆</Text>
          </View>

          <View style={styles.sliderTrack}>
            <View
              style={[
                styles.sliderFill,
                {
                  width: `${
                    ((speed - minSpeed) / (maxSpeed - minSpeed)) * 100
                  }%`,
                },
              ]}
            />
            <View
              style={[
                styles.sliderThumb,
                {
                  left: `${
                    ((speed - minSpeed) / (maxSpeed - minSpeed)) * 100
                  }%`,
                },
              ]}
            />
          </View>

          {/* Invisible touch area for slider */}
          <View
            style={styles.touchArea}
            onTouchStart={(e) => {
              const locationX = e.nativeEvent.locationX;
              const width = sliderWidth;
              const percentage = locationX / width;
              const newSpeed = minSpeed + percentage * (maxSpeed - minSpeed);
              handleSliderChange(
                Math.max(minSpeed, Math.min(maxSpeed, newSpeed))
              );
            }}
            onTouchMove={(e) => {
              const locationX = e.nativeEvent.locationX;
              const width = sliderWidth;
              const percentage = locationX / width;
              const newSpeed = minSpeed + percentage * (maxSpeed - minSpeed);
              handleSliderChange(
                Math.max(minSpeed, Math.min(maxSpeed, newSpeed))
              );
            }}
          />

          <View style={styles.labelsRow}>
            <Text style={styles.sliderLabel}>
              {isMetric ? "0.1 kg" : "0.2 lbs"}
            </Text>
            <Text style={styles.sliderLabel}>
              {isMetric ? "0.7 kg" : "1.5 lbs"}
            </Text>
            <Text style={styles.sliderLabel}>
              {isMetric ? "1.4 kg" : "3.0 lbs"}
            </Text>
          </View>
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: 32,
  },
  speedDisplay: {
    alignItems: "center",
    marginBottom: 48,
  },
  label: {
    fontSize: 17,
    fontWeight: "400",
    color: ONBOARDING_THEME.textMuted,
    marginBottom: 12,
  },
  speedValue: {
    fontSize: 48,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
  sliderContainer: {
    marginBottom: 32,
  },
  iconRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    marginBottom: 24,
  },
  icon: {
    fontSize: 32,
  },
  sliderTrack: {
    height: 8,
    backgroundColor: ONBOARDING_THEME.border,
    borderRadius: 4,
    position: "relative",
    marginBottom: 12,
  },
  sliderFill: {
    height: "100%",
    backgroundColor: ONBOARDING_THEME.accentStrong,
    borderRadius: 4,
  },
  sliderThumb: {
    position: "absolute",
    top: -8,
    width: 24,
    height: 24,
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: ONBOARDING_THEME.accentStrong,
    marginLeft: -12,
    shadowColor: ONBOARDING_THEME.accentStrong,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  touchArea: {
    position: "absolute",
    top: 56,
    left: 0,
    right: 0,
    height: 40,
  },
  labelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: ONBOARDING_THEME.textMuted,
  },
});
