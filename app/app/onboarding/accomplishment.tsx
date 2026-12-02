import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import OptionCard from "@/components/OptionCard";
import { Accomplishment } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import colors from "@/constants/colors";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";

export default function AccomplishmentScreen() {
  const data = useOnboardingStore((state) => state.data);
  const progress = useOnboardingStore((state) => state.progress);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleSelect = async (accomplishment: Accomplishment) => {
    await updateData({ accomplishment });
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingTrust);
  });

  return (
    <OnboardingLayout
      title={t("whatAccomplish")}
      subtitle={t("thisWillBeUsedToCalibrate")}
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          disabled={!data.accomplishment}
        />
      }
    >
      <View style={styles.options}>
        <OptionCard
          title={t("eatLiveHealthier")}
          icon="apple"
          iconColor={colors.primary}
          selected={data.accomplishment === "healthy_living"}
          onPress={() => handleSelect("healthy_living")}
          index={0}
        />
        <OptionCard
          title={t("boostEnergy")}
          icon="sun"
          iconColor={colors.primary}
          selected={data.accomplishment === "energy_mood"}
          onPress={() => handleSelect("energy_mood")}
          index={1}
        />
        <OptionCard
          title={t("stayMotivated")}
          icon="biceps"
          iconColor={colors.primary}
          selected={data.accomplishment === "motivation"}
          onPress={() => handleSelect("motivation")}
          index={2}
        />
        <OptionCard
          title={t("feelBetterAboutBody")}
          icon="meditation"
          iconColor={colors.primary}
          selected={data.accomplishment === "body_confidence"}
          onPress={() => handleSelect("body_confidence")}
          index={3}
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
