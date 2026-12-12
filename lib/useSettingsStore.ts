import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

export type AnnouncementColor = "black" | "orange" | "red";

interface SettingsState {
  announcementText: string;
  isAnnouncementVisible: boolean;
  announcementBgColor: AnnouncementColor;
  setAnnouncementText: (text: string) => void;
  setAnnouncementVisible: (visible: boolean) => void;
  setAnnouncementBgColor: (color: AnnouncementColor) => void;
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      announcementText:
        "LIMITED DROP '26 IS LIVE — USE CODE SHARK10 FOR 10% OFF • FREE SHIPPING OVER ₹1,999",
      isAnnouncementVisible: true,
      announcementBgColor: "black",

      setAnnouncementText: (text) => set({ announcementText: text }),
      setAnnouncementVisible: (visible) =>
        set({ isAnnouncementVisible: visible }),
      setAnnouncementBgColor: (color) => set({ announcementBgColor: color }),
    }),
    {
      name: "shark-edge-settings-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage,
      ),
      skipHydration: true,
    },
  ),
);
