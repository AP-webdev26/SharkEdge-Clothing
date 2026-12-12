import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import { PRODUCTS, type Product } from "@/lib/products";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export type NewProductInput = Omit<
  Product,
  "id" | "priceFormatted" | "discountPercent"
>;

interface ProductStoreState {
  products: Product[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addProduct: (input: NewProductInput) => Product;
  updateProduct: (id: number, updates: Partial<NewProductInput>) => void;
  deleteProduct: (id: number) => void;
  restockProduct: (id: number, amount?: number) => void;
  resetCatalog: () => void;
}

function formatPrice(price: number): string {
  return `₹${price.toLocaleString("en-IN")}`;
}

function computeDiscountPercent(
  price: number,
  originalPrice: number,
): number | undefined {
  if (originalPrice > price && originalPrice > 0) {
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  }
  return undefined;
}

export const useProductStore = create<ProductStoreState>()(
  persist(
    (set, get) => ({
      products: PRODUCTS,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addProduct: (input) => {
        const current = get().products;
        const maxId = current.reduce(
          (max, item) => (item.id > max ? item.id : max),
          0,
        );
        const nextProduct: Product = {
          ...input,
          id: maxId + 1,
          priceFormatted: formatPrice(input.price),
          discountPercent: computeDiscountPercent(
            input.price,
            input.originalPrice,
          ),
        };

        set({ products: [nextProduct, ...current] });
        return nextProduct;
      },

      updateProduct: (id, updates) =>
        set((state) => ({
          products: state.products.map((item) => {
            if (item.id !== id) return item;
            const nextPrice = updates.price ?? item.price;
            const nextOriginal = updates.originalPrice ?? item.originalPrice;
            return {
              ...item,
              ...updates,
              price: nextPrice,
              originalPrice: nextOriginal,
              priceFormatted: formatPrice(nextPrice),
              discountPercent: computeDiscountPercent(nextPrice, nextOriginal),
            };
          }),
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((item) => item.id !== id),
        })),

      restockProduct: (id, amount = 10) =>
        set((state) => ({
          products: state.products.map((item) =>
            item.id === id ? { ...item, stock: item.stock + amount } : item,
          ),
        })),

      resetCatalog: () => set({ products: PRODUCTS }),
    }),
    {
      name: "shark-edge-products-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage,
      ),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
