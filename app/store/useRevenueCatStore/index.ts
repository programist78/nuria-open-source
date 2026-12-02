import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Dispatch, SetStateAction } from "react";
import Purchases, {
  PurchasesPackage,
  CustomerInfo,
} from "react-native-purchases";
import type { RevenueUserType } from "@/types/shared";
import { PLAN } from "@/const/plan";


interface RevenueCatStore {
  user: RevenueUserType;
  packages: Array<PurchasesPackage>;
  subscriptions: Array<string>;
  isInitialized: boolean;
  hasDiscount: boolean;
  // setIsReady: (isReady: boolean) => void
  setHasDiscount: (hasDiscount: boolean) => void;
  purchasePackage: (
    packType: keyof typeof PLAN,
    setIsLoading: Dispatch<SetStateAction<boolean>>,
    back: any,
    onSuccess?: () => void
  ) => Promise<void>;
  restorePermissions: () => Promise<CustomerInfo>;
}

export const useRevenueCatStore = create<RevenueCatStore>()((set, get) => ({
  user: { cookies: 0, items: [], pro: false },
  packages: [],
  subscriptions: [],
  isInitialized: false,
  hasDiscount: false,
  setHasDiscount: (hasDiscount) => {
    set({ hasDiscount });
  },
  setIsInitialized: (isInitialized: boolean) => set({ isInitialized }),
  purchasePackage: async (packType, setIsLoading, back: any, onSuccess) => {
    const pack = get().packages.find((p) => p.identifier === PLAN[packType]);
    // console.log('pack', pack)
    // console.log('packages', get().packages)

    // if (onSuccess) onSuccess()

    if (!pack) return;

    try {
      setIsLoading(true);
      console.log("purchasePackage", pack);

      await Purchases.purchasePackage(pack);
      const currentUser = get().user;

      if (pack.identifier === PLAN.ANNUAL_TRIAL || pack.identifier === PLAN.YEARLY_DISCOUNTED || pack.identifier === PLAN.ANNUAL_OFFER) {
        set({ user: { ...currentUser, cookies: currentUser.cookies + 5 } });
      }

      if (pack.identifier === PLAN.MONTHLY_TRIAL || pack.identifier === PLAN.MONTHLY_DISCOUNTED) {
        set({ user: { ...currentUser, cookies: currentUser.cookies + 1 } });
      }

      if (onSuccess) onSuccess();
      // back()
    } catch (e: any) {
      if (!e.userCancelled) console.error(e);
    } finally {
      setIsLoading(false);
    }
  },
  restorePermissions: async () => {
    return await Purchases.restorePurchases();
  },
}));

export const setRevenueUser = (user: RevenueUserType) =>
  useRevenueCatStore.setState({ user });
export const setPackages = (packages: Array<PurchasesPackage>) =>
  useRevenueCatStore.setState({ packages });
export const setSubscriptions = (subscriptions: Array<string>) =>
  useRevenueCatStore.setState({ subscriptions });
