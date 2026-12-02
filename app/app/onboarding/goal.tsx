import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import OptionCard from "@/components/OptionCard";
import { Goal } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";

export default function GoalScreen() {
  const data = useOnboardingStore((state) => state.data);
  const progress = useOnboardingStore((state) => state.progress);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleSelect = async (goal: Goal) => {
    await updateData({ goal });
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();

    // if (data.goal === "lose" || data.goal === "gain") {
      router.push("/onboarding/goal-encouragement" as any);
    // } else {
    //   router.push("/onboarding/maintain-priority" as any);
    // }
  });

  return (
    <OnboardingLayout
      title={t("whatIsYourGoal")}
      subtitle={t("thisWillBeUsedToCalibrate")}
      // progress={progress}
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          disabled={!data.goal}
        />
      }
    >
      <View style={styles.options}>
        <OptionCard
          title={t("loseWeight")}
          selected={data.goal === "lose"}
          onPress={() => handleSelect("lose")}
          index={0}
        />
        <OptionCard
          title={t("maintain")}
          selected={data.goal === "maintain"}
          onPress={() => handleSelect("maintain")}
          index={1}
        />
        <OptionCard
          title={t("gainWeight")}
          selected={data.goal === "gain"}
          onPress={() => handleSelect("gain")}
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
});
