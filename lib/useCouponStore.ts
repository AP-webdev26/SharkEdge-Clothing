import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

export interface Coupon {
  code: string;
  discountPercent: number;
  isActive: boolean;
}

interface CouponState {
  coupons: Coupon[];
  addCoupon: (code: string, discountPercent: number) => void;
  toggleCoupon: (code: string) => void;
  deleteCoupon: (code: string) => void;
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const INITIAL_COUPONS: Coupon[] = [
  { code: "SHARK10", discountPercent: 10, isActive: true },
  { code: "WELCOME20", discountPercent: 20, isActive: true },
];

export const useCouponStore = create<CouponState>()(
  persist(
    (set) => ({
      coupons: INITIAL_COUPONS,

      addCoupon: (rawCode, discountPercent) =>
        set((state) => {
          const code = rawCode.trim().toUpperCase();
          if (!code) return state;
          const clampedDiscount = Math.max(
            1,
            Math.min(90, Math.round(discountPercent)),
          );
          const exists = state.coupons.some((c) => c.code === code);
          if (exists) {
            return {
              coupons: state.coupons.map((c) =>
                c.code === code
                  ? { ...c, discountPercent: clampedDiscount, isActive: true }
                  : c,
              ),
            };
          }
          return {
            coupons: [
              { code, discountPercent: clampedDiscount, isActive: true },
              ...state.coupons,
            ],
          };
        }),

      toggleCoupon: (code) =>
        set((state) => ({
          coupons: state.coupons.map((c) =>
            c.code === code ? { ...c, isActive: !c.isActive } : c,
          ),
        })),

      deleteCoupon: (code) =>
        set((state) => ({
          coupons: state.coupons.filter((c) => c.code !== code),
        })),
    }),
    {
      name: "shark-edge-coupons-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage,
      ),
      skipHydration: true,
    },
  ),
);
