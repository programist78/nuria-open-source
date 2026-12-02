import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="gender" />
      <Stack.Screen name="goal" />
      <Stack.Screen name="goal-encouragement" />
      {/* <Stack.Screen name="maintain-priority" /> */}
      <Stack.Screen name="workouts" />
      <Stack.Screen name="long-term-results" />
      <Stack.Screen name="height-weight" />
      <Stack.Screen name="birthdate" />
      <Stack.Screen name="desired-weight" />
      <Stack.Screen name="realistic-target" />
      <Stack.Screen name="goal-speed" />
      <Stack.Screen name="comparison" />
      <Stack.Screen name="obstacle" />
      <Stack.Screen name="diet" />
      <Stack.Screen name="accomplishment" />
      <Stack.Screen name="trust" />
      <Stack.Screen name="rating" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="apple-health" />
      {/* Unused for now, kept in repo for later reactivation:
      <Stack.Screen name="calories-back" />
      <Stack.Screen name="rollover" />
      */}
      <Stack.Screen name="all-done" />
      <Stack.Screen name="generating" />
      <Stack.Screen name="congratulations" />
      <Stack.Screen name="save-progress" />
      <Stack.Screen name="commitment" />
      <Stack.Screen name="paywall" />
      {/* Unused for now, kept in repo for later reactivation:
      <Stack.Screen name="referral" />
      <Stack.Screen name="referral-code" />
      */}
    </Stack>
  );
}
