import { ROUTES } from "@/const/routes";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { router } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function OnboardingIndex() {
  const insets = useSafeAreaInsets();
  const loadOnboardingData = useOnboardingStore((state) => state.loadData);

  useEffect(() => {
    loadOnboardingData();
    router.replace(ROUTES.onboardingGender);
  }, []);

  return <View style={{ flex: 1, paddingTop: insets.top }} />;
}
