import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import type { CartItem } from "@/lib/store";
import { PRODUCTS } from "@/lib/products";

export type OrderProgressStatus = "Processing" | "Shipped" | "Delivered";

export interface OrderRecord {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: "upi" | "card" | "cod";
  paymentStatus: "Paid" | "COD Pending";
  status: OrderProgressStatus;
  createdAt: string;
  estimatedDelivery: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const SEED_ORDERS: OrderRecord[] = [
  {
    id: "#SE-8921",
    customerName: "Aarav Sharma",
    email: "aarav@sharkedge.in",
    phone: "+91 98765 43210",
    address: "402 Horizon Tower, Bandra West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    paymentMethod: "upi",
    paymentStatus: "Paid",
    status: "Shipped",
    createdAt: "Dec 10, 2026",
    estimatedDelivery: "Dec 14 – Dec 16",
    items: [
      {
        product: PRODUCTS[0],
        selectedSize: "L",
        quantity: 1,
      },
    ],
    subtotal: PRODUCTS[0].price,
    shipping: 0,
    total: PRODUCTS[0].price,
  },
  {
    id: "#SE-8894",
    customerName: "Aarav Sharma",
    email: "aarav@sharkedge.in",
    phone: "+91 98765 43210",
    address: "402 Horizon Tower, Bandra West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    paymentMethod: "card",
    paymentStatus: "Paid",
    status: "Delivered",
    createdAt: "Nov 28, 2026",
    estimatedDelivery: "Dec 02, 2026",
    items: [
      {
        product: PRODUCTS[5],
        selectedSize: "M",
        quantity: 1,
      },
    ],
    subtotal: PRODUCTS[5].price,
    shipping: 99,
    total: PRODUCTS[5].price + 99,
  },
];

interface OrderStoreState {
  orders: OrderRecord[];
  addOrder: (order: OrderRecord) => void;
  updateOrderStatus: (orderId: string, status: OrderProgressStatus) => void;
}

export const useOrderStore = create<OrderStoreState>()(
  persist(
    (set) => ({
      orders: SEED_ORDERS,

      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),

      updateOrderStatus: (orderId, status) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, status } : order,
          ),
        })),
    }),
    {
      name: "shark-edge-orders-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage,
      ),
      skipHydration: true,
    },
  ),
);
