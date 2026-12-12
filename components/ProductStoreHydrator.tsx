"use client";

import { useEffect } from "react";
import { useCouponStore } from "@/lib/useCouponStore";
import { useOrderStore } from "@/lib/useOrderStore";
import { useProductStore } from "@/lib/useProductStore";
import { useRecentlyViewedStore } from "@/lib/useRecentlyViewedStore";
import { useSettingsStore } from "@/lib/useSettingsStore";

export default function ProductStoreHydrator() {
  useEffect(() => {
    void useProductStore.persist.rehydrate();
    void useOrderStore.persist.rehydrate();
    void useSettingsStore.persist.rehydrate();
    void useCouponStore.persist.rehydrate();
    void useRecentlyViewedStore.persist.rehydrate();
  }, []);

  return null;
}
