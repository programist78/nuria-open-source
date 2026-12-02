import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import OptionCard from "@/components/OptionCard";
import { Obstacle } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import Icon from "@/components/Icon";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";

export default function ObstacleScreen() {
  const data = useOnboardingStore((state) => state.data);
  const progress = useOnboardingStore((state) => state.progress);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleSelect = async (obstacle: Obstacle) => {
    await updateData({ obstacle });
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingDiet);
  });

  return (
    <OnboardingLayout
      title={t("whatsStopping")}
      subtitle={t("thisWillBeUsedToCalibrate")}
      // progress={progress}
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          disabled={!data.obstacle}
        />
      }
    >
      <View style={styles.options}>
        <OptionCard
          title={t("lackOfConsistency")}
          icon="consistency"
          selected={data.obstacle === "consistency"}
          onPress={() => handleSelect("consistency")}
          index={0}
        />
        <OptionCard
          title={t("unhealthyEatingHabits")}
          icon="burger"
          selected={data.obstacle === "eating_habits"}
          onPress={() => handleSelect("eating_habits")}
          index={1}
        />
        <OptionCard
          title={t("lackOfSupport")}
          icon="support"
          selected={data.obstacle === "support"}
          onPress={() => handleSelect("support")}
          index={2}
        />
        <OptionCard
          title={t("busySchedule")}
          icon="schedule"
          selected={data.obstacle === "schedule"}
          onPress={() => handleSelect("schedule")}
          index={3}
        />
        <OptionCard
          title={t("lackOfMealInspiration")}
          icon="apple"
          selected={data.obstacle === "inspiration"}
          onPress={() => handleSelect("inspiration")}
          index={4}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  options: {
    marginTop: 16,
  },
});
