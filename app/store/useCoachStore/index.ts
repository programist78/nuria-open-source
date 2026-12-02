import { create } from "zustand";

interface CoachState {
  isSideSheetVisible: boolean;
}

export const useCoachStore = create<CoachState>((set, get) => ({
  isSideSheetVisible: false,
}));

export const toggleSideSheet = (isSideSheetVisible: boolean) => {
  useCoachStore.setState({ isSideSheetVisible });
};
