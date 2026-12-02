import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Camera, MessageCircle, Music2, Play, Search, ShoppingBag } from "lucide-react-native";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import OptionCard from "@/components/OptionCard";
import { ReferralSource } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";

export default function ReferralScreen() {
  const data = useOnboardingStore((state) => state.data);
  const progress = useOnboardingStore((state) => state.progress);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleSelect = async (referralSource: ReferralSource) => {
    await updateData({ referralSource, currentStep: 3 });
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingLongTermResults);
  });

  return (
    <OnboardingLayout
      title={t("whereHearAboutUs")}
      // progress={progress}
      footer={
        <Button
          title={t("continue")}
          onPress={handleContinue}
          disabled={!data.referralSource}
        />
      }
    >
      <View style={styles.options}>
        <OptionCard
          title={t("appStore")}
          customIcon={<ShoppingBag size={24} color={ONBOARDING_THEME.text} />}
          selected={data.referralSource === "app_store"}
          onPress={() => handleSelect("app_store")}
          index={0}
        />
        <OptionCard
          title={t("tiktok")}
          customIcon={<Music2 size={24} color={ONBOARDING_THEME.text} />}
          selected={data.referralSource === "tiktok"}
          onPress={() => handleSelect("tiktok")}
          index={1}
        />
        <OptionCard
          title={t("instagram")}
          customIcon={<Camera size={24} color={ONBOARDING_THEME.text} />}
          selected={data.referralSource === "instagram"}
          onPress={() => handleSelect("instagram")}
          index={2}
        />
        <OptionCard
          title={t("google")}
          customIcon={<Search size={24} color={ONBOARDING_THEME.text} />}
          selected={data.referralSource === "google"}
          onPress={() => handleSelect("google")}
          index={3}
        />
        <OptionCard
          title={t("youtube")}
          customIcon={<Play size={24} color={ONBOARDING_THEME.text} />}
          selected={data.referralSource === "youtube"}
          onPress={() => handleSelect("youtube")}
          index={4}
        />
        <OptionCard
          title={t("friendOrFamily")}
          iconUrl={require("@/assets/images/friends-family.png")}
          selected={data.referralSource === "friend"}
          onPress={() => handleSelect("friend")}
          index={5}
        />
        <OptionCard
          title="X"
          customIcon={<MessageCircle size={24} color={ONBOARDING_THEME.text} />}
          selected={data.referralSource === "x"}
          onPress={() => handleSelect("x")}
          index={6}
        />

        <OptionCard
          title={t("otherMedia")}
          iconUrl={require("@/assets/images/other.png")}
          selected={data.referralSource === "other"}
          onPress={() => handleSelect("other")}
          index={7}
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
