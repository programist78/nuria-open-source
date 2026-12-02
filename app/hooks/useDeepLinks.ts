import { useEffect, useCallback } from "react";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";
import { useUserStore } from "@/store/useUserStore";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";

export const useDeepLinks = () => {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const isLoading = useUserStore((state) => state.isLoading);
  const isRevenueCatInitialized = useRevenueCatStore(
    (state) => state.isInitialized
  );

  const handleDeepLink = useCallback(
    (url: string) => {
      console.log("🔗 Deep link received:", url);

      // Проверяем, что пользователь авторизован и RevenueCat инициализирован
      if (!user || !isRevenueCatInitialized || isLoading) {
        console.log("⏳ Waiting for user/auth initialization...");
        return;
      }

      try {
        const parsedURL = Linking.parse(url);
        const { path, queryParams } = parsedURL;

        console.log("📱 Parsed deep link:", { path, queryParams });

        // Обработка различных deep links
        switch (path) {
          case "scanner":
            // Открываем сканер
            const mode = queryParams?.mode as string | undefined;
            // Всегда передаем параметр mode для правильного обновления режима
            router.push({
              pathname: "/(tabs)/scanner",
              params: { mode: mode === "barcode" ? "barcode" : "scan" },
            });
            break;

          default:
            console.log("❓ Unknown deep link path:", path);
        }
      } catch (error) {
        console.error("❌ Error handling deep link:", error);
      }
    },
    [user, isRevenueCatInitialized, router, isLoading]
  );

  useEffect(() => {
    if (!user || isLoading || !isRevenueCatInitialized) return;

    // Обработка deep links при открытии приложения
    const handleInitialURL = async () => {
      const initialURL = await Linking.getInitialURL();
      if (initialURL) {
        handleDeepLink(initialURL);
      }
    };

    // Обработка deep links когда приложение уже открыто
    const subscription = Linking.addEventListener("url", (event) => {
      handleDeepLink(event.url);
    });

    handleInitialURL();

    return () => {
      subscription.remove();
    };
  }, [handleDeepLink, user, isLoading, isRevenueCatInitialized]);
};
