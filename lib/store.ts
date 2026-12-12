import { create } from "zustand";
import type { Product, ProductSize } from "@/lib/products";

export interface CartItem {
  product: Product;
  selectedSize: ProductSize;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  wishlist: number[];
  appliedCouponCode: string | null;
  totalPrice: number;
  totalItems: number;
  isCartOpen: boolean;
  addItem: (product: Product, size: ProductSize, quantity?: number) => void;
  removeItem: (id: number, size: ProductSize) => void;
  updateQuantity: (id: number, size: ProductSize, quantity: number) => void;
  toggleWishlist: (id: number) => void;
  applyCouponCode: (code: string | null) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setCartOpen: (open: boolean) => void;
}

function computeTotals(items: CartItem[]): {
  totalPrice: number;
  totalItems: number;
} {
  return items.reduce(
    (acc, item) => ({
      totalPrice: acc.totalPrice + item.product.price * item.quantity,
      totalItems: acc.totalItems + item.quantity,
    }),
    { totalPrice: 0, totalItems: 0 },
  );
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  wishlist: [],
  appliedCouponCode: null,
  totalPrice: 0,
  totalItems: 0,
  isCartOpen: false,

  addItem: (product, size, quantity = 1) =>
    set((state) => {
      if (product.stock <= 0 || quantity <= 0) return state;

      const existing = state.items.find(
        (item) => item.product.id === product.id && item.selectedSize === size,
      );

      const nextItems = existing
        ? state.items.map((item) =>
            item.product.id === product.id && item.selectedSize === size
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [...state.items, { product, selectedSize: size, quantity }];

      return {
        items: nextItems,
        ...computeTotals(nextItems),
      };
    }),

  removeItem: (id, size) =>
    set((state) => {
      const nextItems = state.items.filter(
        (item) => !(item.product.id === id && item.selectedSize === size),
      );

      return {
        items: nextItems,
        ...computeTotals(nextItems),
      };
    }),

  updateQuantity: (id, size, quantity) =>
    set((state) => {
      const nextItems =
        quantity <= 0
          ? state.items.filter(
              (item) =>
                !(item.product.id === id && item.selectedSize === size),
            )
          : state.items.map((item) =>
              item.product.id === id && item.selectedSize === size
                ? { ...item, quantity }
                : item,
            );

      return {
        items: nextItems,
        ...computeTotals(nextItems),
      };
    }),

  toggleWishlist: (id) =>
    set((state) => ({
      wishlist: state.wishlist.includes(id)
        ? state.wishlist.filter((itemId) => itemId !== id)
        : [...state.wishlist, id],
    })),

  applyCouponCode: (code) => set({ appliedCouponCode: code }),

  clearCart: () =>
    set({
      items: [],
      totalPrice: 0,
      totalItems: 0,
      appliedCouponCode: null,
    }),
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  setCartOpen: (open) => set({ isCartOpen: open }),
}));
