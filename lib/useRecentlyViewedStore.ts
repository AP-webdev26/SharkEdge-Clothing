import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

interface RecentlyViewedState {
  viewedIds: number[];
  addViewedProduct: (id: number) => void;
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      viewedIds: [],

      addViewedProduct: (id) =>
        set((state) => {
          if (state.viewedIds[0] === id) return state;
          const next = [
            id,
            ...state.viewedIds.filter((itemId) => itemId !== id),
          ].slice(0, 6);
          return { viewedIds: next };
        }),
    }),
    {
      name: "shark-edge-recently-viewed-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage,
      ),
      skipHydration: true,
    },
  ),
);
