"use client";

import { Megaphone } from "lucide-react";
import {
  useSettingsStore,
  type AnnouncementColor,
} from "@/lib/useSettingsStore";

const BG_CLASSES: Record<AnnouncementColor, string> = {
  black: "bg-[#111111] text-white",
  orange: "bg-[#FF5A1F] text-white",
  red: "bg-[#FF3B30] text-white",
};

export default function AnnouncementBar() {
  const announcementText = useSettingsStore((state) => state.announcementText);
  const isAnnouncementVisible = useSettingsStore(
    (state) => state.isAnnouncementVisible,
  );
  const announcementBgColor = useSettingsStore(
    (state) => state.announcementBgColor,
  );

  if (!isAnnouncementVisible || !announcementText.trim()) {
    return null;
  }

  const colorClass = BG_CLASSES[announcementBgColor] ?? BG_CLASSES.black;

  return (
    <div
      role="region"
      aria-label="Store announcement"
      className={`relative z-50 flex min-h-9 w-full items-center justify-center gap-2 px-4 py-1.5 text-center font-mono text-[11px] font-bold tracking-[0.18em] uppercase ${colorClass}`}
    >
      <Megaphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <p className="truncate">{announcementText}</p>
    </div>
  );
}
