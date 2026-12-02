import { Stack } from "expo-router";
import { t } from "@/const/translations";

export default function HomeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerBackTitle: t("back"),
        animation: "slide_from_right",
        gestureEnabled: true,
        gestureDirection: "horizontal",
        fullScreenGestureEnabled: true,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen
        name="activity-details"
        options={{
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="barcoded-details"
        options={{
          presentation: "card",
        }}
      />
      <Stack.Screen
        name="scan-result"
        options={{
          presentation: "card",
        }}
      />
    </Stack>
  );
}
