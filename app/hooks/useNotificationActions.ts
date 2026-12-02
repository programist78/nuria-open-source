import { useHomeDataStore } from "@/store/useHomeDataStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";
import { useUserStore } from "@/store/useUserStore";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";

export const useNotificationActions = () => {
  const user = useUserStore((state) => state.user);
  const router = useRouter();
  const lastNotificationData = useNotificationStore(
    (state) => state.lastNotificationData
  );

  const hasActiveSubscription = useRevenueCatStore(
    (state) => state.subscriptions.length > 0
  );
  const hasManualSubscription = useUserStore(
    (state) => state.user?.isManualSubscription === true
  );

  const hasSubscription = hasActiveSubscription || hasManualSubscription;
  console.log("hasSubscription", hasSubscription);
  const handledKeyRef = useRef<string | null>(null);

  const setAddProductModal = useHomeDataStore(
    (state) => state.setAddProductModal
  );
  const setShowWeightModal = useHomeDataStore(
    (state) => state.setShowWeightModal
  );

  console.log("lastNotificationData", lastNotificationData);

  useEffect(() => {
    if (!user) return;

    console.log("lastNotificationData", lastNotificationData);
    if (!lastNotificationData) {
      handledKeyRef.current = null;
      return;
    }

    const key = `${lastNotificationData.notificationType}:${
      lastNotificationData.scannedFoodId ??
      lastNotificationData.barcodedFoodId ??
      ""
    }`;

    if (handledKeyRef.current === key) return;
    handledKeyRef.current = key;

    switch (lastNotificationData.notificationType) {
      case "FOOD_SCANNED":
        if (lastNotificationData.scannedFoodId) {
          router.push({
            pathname: "/(tabs)/home/scan-result",
            params: {
              foodId: lastNotificationData.scannedFoodId,
              foodType: "scanned",
              fromNotification: "true",
            },
          });
        }
        break;
      case "BARCODE_SCANNED":
        if (lastNotificationData.barcodedFoodId) {
          router.push({
            pathname: "/(tabs)/home/barcoded-details",
            params: {
              foodId: lastNotificationData.barcodedFoodId,
              foodType: "barcoded",
              fromNotification: "true",
            },
          });
        }
        break;
      case "UPDATE_WEIGHT_REMINDER":
        router.push("/(tabs)/progress");
        setShowWeightModal(true);
        break;
      case "TRIAL_END_REMINDER":
        break;
      case "LOG_FOOD_REMINDER":
        router.push("/(tabs)/home");
        setAddProductModal(true);
        break;
      case "SUBSCRIPTION_DISCOUNT":
        if (!hasSubscription) {
          router.push("/onboarding/one-time-offer");
        }
        break;
      default:
        console.log("no action", lastNotificationData);
        break;
    }
  }, [
    lastNotificationData,
    router,
    setAddProductModal,
    setShowWeightModal,
    user,
  ]);
};
