import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import OptionCard from "@/components/OptionCard";
import { Gender } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";

export default function GenderScreen() {
  const data = useOnboardingStore((state) => state.data);
  const progress = useOnboardingStore((state) => state.progress);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleSelect = async (gender: Gender) => {
    await updateData({ gender });
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingGoal);
  });

  return (
    <OnboardingLayout
      title={t("chooseYourGender")}
      subtitle={t("thisWillBeUsedToCalibrate")}
      // progress={progress}
      showBack={true}
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          disabled={!data.gender}
        />
      }
    >
      <View style={styles.options}>
        <OptionCard
          title={t("male")}
          selected={data.gender === "male"}
          onPress={() => handleSelect("male")}
          index={0}
        />
        <OptionCard
          title={t("female")}
          selected={data.gender === "female"}
          onPress={() => handleSelect("female")}
          index={1}
        />
        <OptionCard
          title={t("other")}
          selected={data.gender === "other"}
          onPress={() => handleSelect("other")}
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
