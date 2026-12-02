import {
  GetUserInfoResponseType,
  getUserInfoQuery,
  UserInfoType,
} from "@/api/getUserInfo";
import { Dispatch, SetStateAction } from "react";
import { create } from "zustand";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";

interface UseUserInfoStoreType {
  isLoading: boolean;
  userInfo: UserInfoType | null;
  getUserInfo: (setIsLoading?: Dispatch<SetStateAction<boolean>>) => void;
}

export const useUserInfoStore = create<UseUserInfoStoreType>()((set, get) => ({
  isLoading: false,
  userInfo: null,
  getUserInfo: async (setIsLoading) => {
    if (setIsLoading) setIsLoading(true);
    toggleUserInfoLoading(true);

    try {
      const response = await getUserInfoQuery();
      console.log(
        "data from getUserInfoQuery",
        JSON.stringify(response, null, 2)
      );

      if (!response) {
        throw new Error("Failed to get user info");
      }

      const userInfo = response.data?.getUserInfo!;
      setUserInfo(userInfo);

      // Check if user has referralCode and set hasDiscount accordingly
      const hasReferralCode = Boolean(userInfo?.referralCode);
      const currentHasDiscount = useRevenueCatStore.getState().hasDiscount;

      if (hasReferralCode !== currentHasDiscount) {
        console.log(
          `🎫 Setting hasDiscount to ${hasReferralCode} based on referralCode:`,
          userInfo?.referralCode
        );
        useRevenueCatStore.getState().setHasDiscount(hasReferralCode);
      }
    } catch (error) {
      console.error("Error getting user info:", error);
    } finally {
      toggleUserInfoLoading(false);
      if (setIsLoading) setIsLoading(false);
    }
  },
}));

export const toggleUserInfoLoading = (isLoading: boolean) =>
  useUserInfoStore.setState({ isLoading });

export const setUserInfo = (userInfo: UserInfoType | null) =>
  useUserInfoStore.setState({ userInfo });

export const clearUserInfo = () =>
  useUserInfoStore.setState({ userInfo: null });
