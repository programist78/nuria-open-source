import { create } from "zustand";
import { HomeStatisticByDayType } from "@/api/getHomeStatisticByDay";

export type Product = "activity" | "barcoded" | "scanned";

interface HomeDataStore {
  homeDataCache: Map<string, HomeStatisticByDayType>;

  deleteProductModal: { isOpen: boolean; productType: Product | null };

  addProductModal: boolean;
  showWeightModal: boolean;
  showInstructions: boolean;
  showRatingModal: boolean;
  showFoodComment: boolean;

  selectedDayIndex: number;

  setHomeData: (dateKey: string, data: HomeStatisticByDayType) => void;
  getHomeData: (dateKey: string) => HomeStatisticByDayType | undefined;
  clearHomeData: () => void;

  setAddProductModal: (isOpen: boolean) => void;
  setShowWeightModal: (isOpen: boolean) => void;
  setSelectedDayIndex: (index: number) => void;
  // setShowInstructions: (showInstructions: boolean) => void;
}

export const useHomeDataStore = create<HomeDataStore>((set, get) => ({
  homeDataCache: new Map(),
  deleteProductModal: {
    isOpen: false,
    productType: null,
  },
  addProductModal: false,
  showWeightModal: false,
  showInstructions: false,
  showRatingModal: false,
  showFoodComment: false,

  selectedDayIndex: 14,

  setHomeData: (dateKey, data) =>
    set((state) => {
      const newCache = new Map(state.homeDataCache);
      newCache.set(dateKey, data);
      return { homeDataCache: newCache };
    }),

  getHomeData: (dateKey) => {
    return get().homeDataCache.get(dateKey);
  },

  clearHomeData: () => set({ homeDataCache: new Map() }),
  setAddProductModal: (isOpen) => set({ addProductModal: isOpen }),
  setShowWeightModal: (isOpen) => set({ showWeightModal: isOpen }),
  setSelectedDayIndex: (index) => set({ selectedDayIndex: index }),
  // setShowInstructions: (isOpen) => set({ showInstructions: isOpen }),
}));

export const toggleDeleteProductModal = ({
  isOpen,
  productType,
}: {
  isOpen: boolean;
  productType: Product | null;
}) =>
  useHomeDataStore.setState({ deleteProductModal: { isOpen, productType } });

export const toggleShowInstructions = (isOpen: boolean) => {
  useHomeDataStore.setState({
    showInstructions: isOpen,
  });
};

export const toggleShowRatingModal = (isOpen: boolean) => {
  useHomeDataStore.setState({
    showRatingModal: isOpen,
  });
};

export const toggleShowFoodComment = (isOpen: boolean) => {
  useHomeDataStore.setState({
    showFoodComment: isOpen,
  });
};
