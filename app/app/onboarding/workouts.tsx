import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import OptionCard from "@/components/OptionCard";
import { WorkoutFrequency } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export const renderWorkoutIcon = (count: number) => {
  const dots = [];
  const size = 8;
  const spacing = 12;

  if (count === 1) {
    dots.push(
      <View
        key={0}
        style={[
          styles.dot,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      />
    );
  } else if (count === 3) {
    const positions = [
      { top: 0, left: spacing },
      { top: spacing, left: 0 },
      { top: spacing, left: spacing * 2 },
    ];
    positions.forEach((pos, i) => {
      dots.push(
        <View
          key={i}
          style={[
            styles.dot,
            { width: size, height: size, borderRadius: size / 2 },
            { position: "absolute", ...pos },
          ]}
        />
      );
    });
  } else if (count === 6) {
    const positions = [
      { top: 2, left: 0 },
      { top: 2, left: spacing },
      { top: 2, left: spacing * 2 },
      { top: spacing + 2, left: 0 },
      { top: spacing + 2, left: spacing },
      { top: spacing + 2, left: spacing * 2 },
    ];
    positions.forEach((pos, i) => {
      dots.push(
        <View
          key={i}
          style={[
            styles.dot,
            { width: size, height: size, borderRadius: size / 2 },
            { position: "absolute", ...pos },
          ]}
        />
      );
    });
  }

  return (
    <View style={styles.iconContainer}>
      <View style={styles.dotsContainer}>{dots}</View>
    </View>
  );
};

export default function WorkoutsScreen() {
  const data = useOnboardingStore((state) => state.data);
  const progress = useOnboardingStore((state) => state.progress);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleSelect = async (workoutFrequency: WorkoutFrequency) => {
    await updateData({ workoutFrequency });
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingLongTermResults);
  });

  return (
    <OnboardingLayout
      title={t("howManyWorkouts")}
      subtitle={t("thisWillBeUsedToCalibrate")}
      // progress={progress}
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          disabled={!data.workoutFrequency}
        />
      }
    >
      <View style={styles.options}>
        <OptionCard
          title="0–2"
          subtitle={t("workoutsNowAndThen")}
          customIcon={renderWorkoutIcon(1)}
          selected={data.workoutFrequency === "0-2"}
          onPress={() => handleSelect("0-2")}
          index={0}
        />
        <OptionCard
          title="3–5"
          subtitle={t("fewWorkoutsPerWeek")}
          customIcon={renderWorkoutIcon(3)}
          selected={data.workoutFrequency === "3-5"}
          onPress={() => handleSelect("3-5")}
          index={1}
        />
        <OptionCard
          title="6+"
          subtitle={t("dedicatedAthlete")}
          customIcon={renderWorkoutIcon(6)}
          selected={data.workoutFrequency === "6+"}
          onPress={() => handleSelect("6+")}
          index={2}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  options: {
    marginTop: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: ONBOARDING_THEME.backgroundAccent,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  dotsContainer: {
    width: 32,
    height: 24,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    backgroundColor: ONBOARDING_THEME.accentStrong,
  },
});
