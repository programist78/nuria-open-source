import { create } from "zustand";

export type ProcessingItem = {
  id: string;
  type: "scanned" | "barcoded";
  imageUrl?: string;
  createdAt: string;
  status: "IN_PROGRESS";
};

interface ProcessingStore {
  processingItems: ProcessingItem[];
  addProcessingItem: (item: Omit<ProcessingItem, "status">) => void;
  removeProcessingItem: (id: string) => void;
  updateProcessingItemId: (oldId: string, newId: string) => void;
  removeAllTempItems: () => void;
  clearProcessingItems: () => void;
}

export const useProcessingStore = create<ProcessingStore>((set) => ({
  processingItems: [],

  addProcessingItem: (item) =>
    set((state) => {
      // Check if already exists
      if (state.processingItems.some((i) => i.id === item.id)) {
        return state;
      }
      return {
        processingItems: [
          ...state.processingItems,
          { ...item, status: "IN_PROGRESS" as const },
        ],
      };
    }),

  removeProcessingItem: (id) =>
    set((state) => ({
      processingItems: state.processingItems.filter((item) => item.id !== id),
    })),

  updateProcessingItemId: (oldId, newId) =>
    set((state) => ({
      processingItems: state.processingItems.map((item) =>
        item.id === oldId ? { ...item, id: newId } : item
      ),
    })),

  removeAllTempItems: () =>
    set((state) => ({
      processingItems: state.processingItems.filter(
        (item) => !item.id.startsWith("temp_")
      ),
    })),

  clearProcessingItems: () => set({ processingItems: [] }),
}));

