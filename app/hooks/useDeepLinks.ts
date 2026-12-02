import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";
import { useUserStore } from "@/store/useUserStore";

export const useDeepLinks = () => {
  const router = useRouter();
  const isSignedIn = useUserStore((state) => Boolean(state.user));
  const isLoading = useUserStore((state) => state.isLoading);
  const isRevenueCatInitialized = useRevenueCatStore((state) => state.isInitialized);
  const canNavigate = isSignedIn && !isLoading && isRevenueCatInitialized;
  const handledInitialUrl = useRef(false);

  useEffect(() => {
    if (!canNavigate) return;

    let active = true;
    const handleUrl = (url: string) => {
      try {
        const { path, queryParams } = Linking.parse(url);
        if (path !== "scanner") return;

        router.push({
          pathname: "/(tabs)/scanner",
          params: { mode: queryParams?.mode === "barcode" ? "barcode" : "scan" },
        });
      } catch (error) {
        console.warn("Could not open scanner link", error);
      }
    };

    const subscription = Linking.addEventListener("url", ({ url }) => handleUrl(url));
    if (!handledInitialUrl.current) {
      void Linking.getInitialURL().then((url) => {
        if (!active) return;
        handledInitialUrl.current = true;
        if (url) handleUrl(url);
      }).catch((error: unknown) => {
        if (active) console.warn("Could not read the initial app link", error);
      });
    }

    return () => {
      active = false;
      subscription.remove();
    };
  }, [canNavigate, router]);
};
