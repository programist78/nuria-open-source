import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import OptionCard from "@/components/OptionCard";
import { Diet } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import colors from "@/constants/colors";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";

export default function DietScreen() {
  // const { data, updateData, progress } = useOnboarding();

  const data = useOnboardingStore((state) => state.data);
  const progress = useOnboardingStore((state) => state.progress);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleSelect = async (diet: Diet) => {
    await updateData({ diet });
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingAccomplishment);
  });

  return (
    <OnboardingLayout
      title={t("doYouFollowSpecificDiet")}
      // progress={progress}
      subtitle={t("thisWillBeUsedToCalibrate")}
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          disabled={!data.diet}
        />
      }
    >
      <View style={styles.options}>
        <OptionCard
          title={t("classic")}
          icon="protein"
          iconColor={colors.primary}
          selected={data.diet === "classic"}
          onPress={() => handleSelect("classic")}
          index={0}
        />
        <OptionCard
          title={t("pescatarian")}
          icon="fish"
          iconColor={colors.primary}
          selected={data.diet === "pescatarian"}
          onPress={() => handleSelect("pescatarian")}
          index={1}
        />
        <OptionCard
          title={t("vegetarian")}
          icon="apple"
          iconColor={colors.primary}
          selected={data.diet === "vegetarian"}
          onPress={() => handleSelect("vegetarian")}
          index={2}
        />
        <OptionCard
          title={t("vegan")}
          icon="leaf"
          iconColor={colors.primary}
          selected={data.diet === "vegan"}
          onPress={() => handleSelect("vegan")}
          index={3}
        />
        <OptionCard
          title={t("keto")}
          icon="drop"
          iconColor={colors.primary}
          selected={data.diet === "keto"}
          onPress={() => handleSelect("keto")}
          index={4}
        />
        <OptionCard
          title={t("lowCarb")}
          icon="carbs"
          iconColor={colors.primary}
          selected={data.diet === "low-carb"}
          onPress={() => handleSelect("low-carb")}
          index={5}
        />
        <OptionCard
          title={t("mediterranean")}
          icon="olive"
          iconColor={colors.primary}
          selected={data.diet === "mediterranean"}
          onPress={() => handleSelect("mediterranean")}
          index={6}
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
