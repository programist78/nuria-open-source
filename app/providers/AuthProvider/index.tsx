import { type FC, type PropsWithChildren } from "react";
import { useRouter } from "expo-router";
import { useUserStore } from "@/store/useUserStore";
import { useUserInfoStore } from "@/store/useUserInfoStore";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";
import getInitialRedirectUrl from "@/libs/getInitialRedirectUrl";
import { useEffect, useRef } from "react";
import { useNotificationStore } from "@/store/useNotificationStore";

const AuthProvider: FC<PropsWithChildren> = ({ children }) => {
  const { replace } = useRouter();
  const isLoading = useUserStore((state) => state.isLoading);
  const userData = useUserStore((state) => state.user);
  const userInfo = useUserInfoStore((state) => state.userInfo);
  const isRevenueCatInitialized = useRevenueCatStore(
    (state) => state.isInitialized
  );
  const isOnboardingInProgress = useUserStore(
    (state) => state.isOnboardingInProgress
  );
  const isRegistingInProgress = useUserStore(
    (state) => state.isRegistingInProgress
  );

  const lastNotificationData = useNotificationStore(
    (state) => state.lastNotificationData
  );
  useEffectAfterMount(() => {
    // Wait for RevenueCat to initialize if user is logged in
    const shouldWaitForRevenueCat =
      Boolean(userData) && !isRevenueCatInitialized;

    if (
      !isLoading &&
      !shouldWaitForRevenueCat &&
      !isOnboardingInProgress &&
      !isRegistingInProgress &&
      !lastNotificationData
    ) {
      const redirectUrl = getInitialRedirectUrl({ userData, userInfo });
      console.log("🔄 AuthProvider redirecting to:", redirectUrl);
      replace(redirectUrl);
    }
  }, [replace, isLoading, userData, userInfo, isRevenueCatInitialized]);

  return children;
};

export const useEffectAfterMount = (
  effect: () => void | (() => void),
  deps: any[]
) => {
  const firstMount = useRef(true);

  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false;
      return;
    }

    return effect();
  }, deps);
};

export default AuthProvider;
