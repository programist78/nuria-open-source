import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LocaleProvider } from "@/contexts/LocaleContext";
import { ApolloProvider } from "@apollo/client/react";
import apolloClient from "@/config/apollo";
import treeBuilder from "@/utils/treeBuilder";
import { t } from "@/const/translations";
import { Platform, View } from "react-native";
import AuthProvider from "@/providers/AuthProvider";
import NotificationProvider from "@/providers/NotificationProvider";
import { useNotificationActions } from "@/hooks/useNotificationActions";
import { useDeepLinks } from "@/hooks/useDeepLinks";
import {
  getTrackingPermissionsAsync,
  requestTrackingPermissionsAsync,
} from "expo-tracking-transparency";
import {
  initializeTikTokBusinessSdk,
  trackTikTokAppLaunch,
} from "@/services/tiktok";
import { initializeAppsFlyerSdk } from "@/services/appsflyer";

// SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: t("back") }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="get-started" options={{ headerShown: false }} />
      <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      {/* <Stack.Screen
        name="sign-in"
        options={{ presentation: "modal", headerShown: false }}
      /> */}
      <Stack.Screen
        name="onboarding"
        options={{ headerShown: false, animation: "fade" }}
      />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

const ProvidersTree = treeBuilder([
  [ApolloProvider, { client: apolloClient }],
  [AuthProvider],
  [LocaleProvider],
  [ThemeProvider],
  // [NotificationProvider],
  [GestureHandlerRootView, { style: { flex: 1 } }],
]);

export default function RootLayout() {
  return (
    <View style={{ flex: 1 }}>
      <ProvidersTree>
        <NotificationProvider />
        <MarketingSdkHandler />
        <NotificationHandler />
        <DeepLinkHandler />
        <RootLayoutNav />
      </ProvidersTree>
    </View>
  );
}

const NotificationHandler = () => {
  useNotificationActions();
  return null;
};

const DeepLinkHandler = () => {
  useDeepLinks();
  return null;
};

const MarketingSdkHandler = () => {
  useEffect(() => {
    const setupTracking = async () => {
      const hasAppsFlyerConfig = Boolean(process.env.EXPO_PUBLIC_APPSFLYER_DEV_KEY);
      const hasTikTokConfig = Boolean(
        process.env.EXPO_PUBLIC_TIKTOK_APP_ID && process.env.EXPO_PUBLIC_TIKTOK_ACCESS_TOKEN
      );
      if (!hasAppsFlyerConfig && !hasTikTokConfig) return;

      let isTrackingGranted = Platform.OS !== "ios";

      if (Platform.OS === "ios") {
        const current = await getTrackingPermissionsAsync();
        isTrackingGranted = current.granted;

        if (current.status === "undetermined") {
          const updated = await requestTrackingPermissionsAsync();
          isTrackingGranted = updated.granted;
        }
      }

      await initializeAppsFlyerSdk();

      if (!isTrackingGranted) {
        return;
      }

      await initializeTikTokBusinessSdk();
      await trackTikTokAppLaunch();
    };

    setupTracking().catch(() => {
      // Ignore marketing SDK startup errors to avoid breaking app startup.
    });
  }, []);

  return null;
};
