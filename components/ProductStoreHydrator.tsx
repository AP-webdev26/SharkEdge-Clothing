"use client";

import { useEffect } from "react";
import { useOrderStore } from "@/lib/useOrderStore";
import { useProductStore } from "@/lib/useProductStore";

export default function ProductStoreHydrator() {
  useEffect(() => {
    void useProductStore.persist.rehydrate();
    void useOrderStore.persist.rehydrate();
  }, []);

  return null;
}
