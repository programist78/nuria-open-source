import { Redirect } from "expo-router";
import { useUserStore } from "@/store/useUserStore";
import getInitialRedirectUrl from "@/libs/getInitialRedirectUrl";
import { useEffect } from "react";
import loadAppData from "@/libs/loadAppData";
import { useUserInfoStore } from "@/store/useUserInfoStore";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import * as Notifications from "expo-notifications";

export default () => {
  const isLoadingUser = useUserStore((state) => state.isLoading);
  const isLoadingUserInfo = useUserInfoStore((state) => state.isLoading);
  const isOnboardingInProgress = useUserStore(
    (state) => state.isOnboardingInProgress
  );
  const isRevenueCatInitialized = useRevenueCatStore(
    (state) => state.isInitialized
  );
  const user = useUserStore((state) => state.user);
  const userInfo = useUserInfoStore((state) => state.userInfo);
  const lastNotificationData = useNotificationStore(
    (state) => state.lastNotificationData
  );
  const redirectUrl = getInitialRedirectUrl({ userData: user, userInfo });
  // const logout = useUserStore((state) => state.logout);

  // Check synchronously if app was opened via notification (before NotificationProvider sets lastNotificationData)
  const notificationResponse = Notifications.getLastNotificationResponse();
  // Check if notificationResponse has actual data
  const hasNotificationResponse =
    notificationResponse?.notification?.request?.content?.data
      ?.notificationType != null;
  // Check if lastNotificationData has actual data (not just empty object)
  const hasNotificationData = lastNotificationData?.notificationType != null;
  const hasNotification = hasNotificationResponse || hasNotificationData;

  console.log("hasNotification", {
    hasNotification,
    hasNotificationResponse,
    hasNotificationData,
    notificationResponse:
      notificationResponse?.notification?.request?.content?.data,
    lastNotificationData,
    user
  });

  useEffect(() => {
    loadAppData();
  }, []);

  // Wait for all data to be loaded, including RevenueCat initialization for authenticated users
  const shouldWaitForRevenueCat = Boolean(user) && !isRevenueCatInitialized;
  if (
    isLoadingUser ||
    isLoadingUserInfo ||
    isOnboardingInProgress ||
    shouldWaitForRevenueCat
  ) {
    return null;
  }

  // If app was opened via notification, don't redirect here - let useNotificationActions handle it
  // We check both notificationResponse (synchronous) and lastNotificationData (from store) to catch both cases
  if (hasNotification && user && !shouldWaitForRevenueCat) {
    console.log("🔔 App opened via notification, skipping initial redirect");
    return null;
  }

  console.log("🚀 Redirecting to:", redirectUrl);
  return <Redirect href={redirectUrl} />;
};
