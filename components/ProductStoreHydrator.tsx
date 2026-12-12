"use client";

import { useEffect } from "react";
import { useProductStore } from "@/lib/useProductStore";

export default function ProductStoreHydrator() {
  useEffect(() => {
    void useProductStore.persist.rehydrate();
  }, []);

  return null;
}
