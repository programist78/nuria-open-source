import { getUserInfoQuery, type UserInfoType } from "@/api/getUserInfo";
import type { Dispatch, SetStateAction } from "react";
import { create } from "zustand";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";

interface UseUserInfoStoreType {
  isLoading: boolean;
  userInfo: UserInfoType | null;
  getUserInfo: (setIsLoading?: Dispatch<SetStateAction<boolean>>) => Promise<void>;
}

export const useUserInfoStore = create<UseUserInfoStoreType>()((set) => ({
  isLoading: false,
  userInfo: null,
  getUserInfo: async (setIsLoading) => {
    setIsLoading?.(true);
    set({ isLoading: true });

    try {
      const { data, error } = await getUserInfoQuery();
      if (error) throw error;

      const userInfo = data?.getUserInfo ?? null;
      set({ userInfo });
      useRevenueCatStore.getState().setHasDiscount(Boolean(userInfo?.referralCode));
    } catch (error) {
      console.error("Error getting user info:", error);
    } finally {
      set({ isLoading: false });
      setIsLoading?.(false);
    }
  },
}));

export const toggleUserInfoLoading = (isLoading: boolean) =>
  useUserInfoStore.setState({ isLoading });

export const setUserInfo = (userInfo: UserInfoType | null) =>
  useUserInfoStore.setState({ userInfo });

export const clearUserInfo = () =>
  useUserInfoStore.setState({ userInfo: null });
