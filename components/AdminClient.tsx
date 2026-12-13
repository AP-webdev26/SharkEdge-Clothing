"use client";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Eye,
  IndianRupee,
  Megaphone,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import ProductFormModal from "@/components/ProductFormModal";
import type { Product } from "@/lib/products";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useCouponStore } from "@/lib/useCouponStore";
import {
  useOrderStore,
  type OrderProgressStatus,
} from "@/lib/useOrderStore";
import {
  useProductStore,
  type NewProductInput,
} from "@/lib/useProductStore";
import {
  useSettingsStore,
  type AnnouncementColor,
} from "@/lib/useSettingsStore";

interface MockOrder {
  id: string;
  customerName: string;
  email: string;
  date: string;
  itemsSummary: string;
  city: string;
  total: number;
  status: "Paid" | "COD Pending";
}

const MOCK_ORDERS: MockOrder[] = [
  {
    id: "#SE-8934",
    customerName: "Aarav Sharma",
    email: "aarav@sharkedge.in",
    date: "Dec 12, 2026",
    itemsSummary: "Chelsea Crest Track Jacket (L) × 1, Crimson Apex Shell (M) × 1",
    city: "Mumbai, MH",
    total: 4098,
    status: "Paid",
  },
  {
    id: "#SE-8933",
    customerName: "Ananya Verma",
    email: "ananya.v@gmail.com",
    date: "Dec 12, 2026",
    itemsSummary: "Solar Contrast Track Top (M) × 1",
    city: "Bengaluru, KA",
    total: 1999,
    status: "Paid",
  },
  {
    id: "#SE-8932",
    customerName: "Kabir Mehta",
    email: "kabir.m@outlook.com",
    date: "Dec 11, 2026",
    itemsSummary:
      "Three-Stripe Stealth Jacket (L) × 1, Obsidian Shark Oversized Tee (L) × 1",
    city: "New Delhi, DL",
    total: 3298,
    status: "COD Pending",
  },
  {
    id: "#SE-8931",
    customerName: "Riya Kapoor",
    email: "riya.kapoor@studio.co",
    date: "Dec 11, 2026",
    itemsSummary: "Slate Kinetic Training Tee (S) × 2",
    city: "Pune, MH",
    total: 1798,
    status: "Paid",
  },
  {
    id: "#SE-8930",
    customerName: "Vikramaditya Nair",
    email: "vikram.n@proton.me",
    date: "Dec 10, 2026",
    itemsSummary: "Volt Sideline Anorak (M) × 1",
    city: "Kochi, KL",
    total: 1799,
    status: "COD Pending",
  },
];

type AdminTab = "catalog" | "settings" | "promotions";

const ANNOUNCEMENT_COLORS: {
  id: AnnouncementColor;
  label: string;
  swatchClass: string;
  previewClass: string;
}[] = [
  {
    id: "black",
    label: "Black",
    swatchClass: "bg-[#111111]",
    previewClass: "bg-[#111111] text-white",
  },
  {
    id: "orange",
    label: "Orange",
    swatchClass: "bg-[#FF5A1F]",
    previewClass: "bg-[#FF5A1F] text-white",
  },
  {
    id: "red",
    label: "Red",
    swatchClass: "bg-[#FF3B30]",
    previewClass: "bg-[#FF3B30] text-white",
  },
];

export default function AdminClient() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const products = useProductStore((state) => state.products);
  const addProduct = useProductStore((state) => state.addProduct);
  const updateProduct = useProductStore((state) => state.updateProduct);
  const deleteProduct = useProductStore((state) => state.deleteProduct);
  const restockProduct = useProductStore((state) => state.restockProduct);
  const resetCatalog = useProductStore((state) => state.resetCatalog);
  const storeOrders = useOrderStore((state) => state.orders);
  const updateOrderStatus = useOrderStore((state) => state.updateOrderStatus);

  // Store Settings (Announcement Bar)
  const announcementText = useSettingsStore((state) => state.announcementText);
  const isAnnouncementVisible = useSettingsStore(
    (state) => state.isAnnouncementVisible,
  );
  const announcementBgColor = useSettingsStore(
    (state) => state.announcementBgColor,
  );
  const setAnnouncementText = useSettingsStore(
    (state) => state.setAnnouncementText,
  );
  const setAnnouncementVisible = useSettingsStore(
    (state) => state.setAnnouncementVisible,
  );
  const setAnnouncementBgColor = useSettingsStore(
    (state) => state.setAnnouncementBgColor,
  );

  // Promotions (Coupons)
  const coupons = useCouponStore((state) => state.coupons);
  const addCoupon = useCouponStore((state) => state.addCoupon);
  const toggleCoupon = useCouponStore((state) => state.toggleCoupon);
  const deleteCoupon = useCouponStore((state) => state.deleteCoupon);

  const [activeTab, setActiveTab] = useState<AdminTab>("catalog");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponDiscount, setNewCouponDiscount] = useState("15");

  const combinedOrders: (MockOrder & {
    fulfillmentStatus?: OrderProgressStatus;
    isLive?: boolean;
  })[] = [
    ...storeOrders.map((order) => ({
      id: order.id,
      customerName: order.customerName,
      email: order.email,
      date: order.createdAt,
      itemsSummary: order.items
        .map(
          (item) =>
            `${item.product.name} (${item.selectedSize}) × ${item.quantity}`,
        )
        .join(", "),
      city: `${order.city}, ${order.state}`,
      total: order.total,
      status: order.paymentStatus,
      fulfillmentStatus: order.status,
      isLive: true,
    })),
    ...MOCK_ORDERS.filter(
      (mock) => !storeOrders.some((live) => live.id === mock.id),
    ),
  ];

  const [restockedIds, setRestockedIds] = useState<Record<number, boolean>>({});
  const [selectedOrder, setSelectedOrder] = useState<
    | (MockOrder & {
        fulfillmentStatus?: OrderProgressStatus;
        isLive?: boolean;
      })
    | null
  >(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const orderDialogRef = useRef<HTMLDialogElement>(null);

  useBodyScrollLock(Boolean(productToDelete));

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  }

  function handleViewOrder(order: MockOrder) {
    setSelectedOrder(order);
    orderDialogRef.current?.showModal();
  }

  function handleCloseOrderDialog() {
    orderDialogRef.current?.close();
    setSelectedOrder(null);
  }

  function handleOpenAddModal() {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  }

  function handleOpenEditModal(product: Product) {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  }

  function handleSaveProduct(data: NewProductInput, editingId?: number) {
    if (editingId !== undefined) {
      updateProduct(editingId, data);
      showToast(`Updated "${data.name}" in catalog.`);
    } else {
      addProduct(data);
      showToast(`Added "${data.name}" to catalog.`);
    }
    setIsProductModalOpen(false);
    setEditingProduct(null);
  }

  function handleConfirmDelete() {
    if (!productToDelete) return;
    const deletedName = productToDelete.name;
    deleteProduct(productToDelete.id);
    setProductToDelete(null);
    showToast(`Deleted "${deletedName}" from catalog.`);
  }

  function handleRestock(productId: number) {
    restockProduct(productId, 10);
    setRestockedIds((prev) => ({ ...prev, [productId]: true }));
  }

  function handleCreateCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = newCouponCode.trim().toUpperCase();
    const discountNum = Number(newCouponDiscount);
    if (!cleaned || !Number.isFinite(discountNum) || discountNum <= 0) return;
    addCoupon(cleaned, discountNum);
    setNewCouponCode("");
    setNewCouponDiscount("15");
    showToast(`Coupon "${cleaned}" (${Math.round(discountNum)}% off) saved.`);
  }

  const liveLowStockCount = products.filter((item) => item.stock < 5).length;
  const activeCouponCount = coupons.filter((c) => c.isActive).length;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-black/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
            Product Management · Demo Mode
          </p>
          <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
            Admin Dashboard
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#6B6B6B]">
            Add, edit, restock, or remove catalog SKUs. Changes persist locally
            and sync immediately to the Shop Grid and 3D Runway Carousel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              resetCatalog();
              showToast("Catalog restored to default 15 items.");
            }}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 font-mono text-xs font-bold tracking-wider text-[#111111] uppercase transition-colors hover:border-[#111111]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Demo</span>
          </button>

          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 font-mono text-xs font-bold tracking-widest text-[#111111] uppercase transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
          >
            <span>View Shop</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#FF5A1F] px-6 py-2.5 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase shadow-[0_12px_28px_rgba(255,90,31,0.3)] transition-colors hover:bg-[#e54b12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Status Toast */}
      <AnimatePresence>
        {toastMessage ? (
          <motion.div
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 flex items-center justify-between rounded-2xl border border-emerald-600/25 bg-emerald-500/10 px-5 py-3 font-mono text-xs font-semibold text-emerald-800"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToastMessage(null)}
              className="cursor-pointer text-emerald-900 hover:opacity-70"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Admin Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin management sections"
        className="mt-7 flex gap-6 overflow-x-auto border-b border-black/10"
      >
        {(
          [
            { id: "catalog", label: `Catalog & Orders (${products.length})` },
            { id: "settings", label: "Store Settings" },
            { id: "promotions", label: `Promotions (${activeCouponCount} Active)` },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`admin-tab-${tab.id}`}
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`relative min-h-11 shrink-0 cursor-pointer px-1 pb-3 font-mono text-xs font-bold tracking-[0.2em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F] ${
                selected
                  ? "text-[#FF5A1F] after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-[#FF5A1F]"
                  : "text-[#6B6B6B] hover:text-[#111111]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Catalog & Orders */}
      <div
        role="tabpanel"
        aria-labelledby="admin-tab-catalog"
        hidden={activeTab !== "catalog"}
      >
      {/* Overview Cards */}
      <section
        aria-label="Key store metrics"
        className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3"
      >
        <div className="rounded-3xl border border-black/10 bg-[#111111] p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] font-bold tracking-[0.22em] text-white/65 uppercase">
              Total Revenue
            </p>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white">
              <IndianRupee className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 font-display text-4xl font-bold tracking-tight uppercase italic sm:text-5xl">
            ₹45,000
          </p>
          <p className="mt-2 font-mono text-xs text-emerald-400">
            +18.4% vs last drop
          </p>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#6B6B6B] uppercase">
              Total Orders
            </p>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F0EB] text-[#111111]">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 font-display text-4xl font-bold tracking-tight text-[#111111] uppercase italic sm:text-5xl">
            12
          </p>
          <p className="mt-2 font-mono text-xs text-[#6B6B6B]">
            10 Paid · 2 COD Pending
          </p>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#6B6B6B] uppercase">
              Low Stock Items
            </p>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF3B30]/12 text-[#FF3B30]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 font-display text-4xl font-bold tracking-tight text-[#FF3B30] uppercase italic sm:text-5xl">
            {liveLowStockCount}
          </p>
          <p className="mt-2 font-mono text-xs text-[#6B6B6B]">
            SKUs below 5 units across {products.length} products
          </p>
        </div>
      </section>

      {/* Inventory Management Table */}
      <section
        aria-labelledby="inventory-heading"
        className="mt-8 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F0EB] text-[#111111]">
              <Package className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="inventory-heading"
                className="font-display text-2xl font-bold tracking-tight uppercase italic"
              >
                Studio Inventory
              </h2>
              <p className="font-mono text-xs text-[#6B6B6B]">
                SKUs with fewer than 5 units are highlighted in red
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#F2F0EB] px-3 py-1 font-mono text-[11px] font-bold text-[#111111] uppercase">
            {products.length} Products
          </span>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="inventory-heading"
          className="mt-5 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
        >
          <table className="w-full min-w-[740px] border-collapse text-left">
            <caption className="sr-only">
              Shark Edge product catalog inventory
            </caption>
            <thead>
              <tr className="border-b border-black/10 font-mono text-[11px] font-bold tracking-[0.2em] text-[#6B6B6B] uppercase">
                <th scope="col" className="py-3 pr-4">
                  Image
                </th>
                <th scope="col" className="px-4 py-3">
                  Name
                </th>
                <th scope="col" className="px-4 py-3">
                  Price
                </th>
                <th scope="col" className="px-4 py-3">
                  Stock
                </th>
                <th scope="col" className="py-3 pl-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm">
              {products.map((product) => {
                const isLowStock = product.stock < 5;
                const wasRestocked = Boolean(restockedIds[product.id]);

                return (
                  <tr
                    key={product.id}
                    className={`transition-colors ${
                      isLowStock
                        ? "bg-[#FF3B30]/[0.03] hover:bg-[#FF3B30]/[0.06]"
                        : "hover:bg-[#F2F0EB]/45"
                    }`}
                  >
                    <td className="py-3 pr-4">
                      <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-black/10 bg-[#ECEBE7] p-1.5">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          unoptimized={product.image.startsWith("data:")}
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      </div>
                    </td>
                    <th scope="row" className="px-4 py-3 font-normal">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#6B6B6B] uppercase">
                          {product.brand} · {product.category}
                        </span>
                        {product.isLimitedEdition ? (
                          <span className="rounded-full bg-[#FF5A1F]/12 px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#FF5A1F] uppercase">
                            Limited
                          </span>
                        ) : null}
                      </div>
                      <p className="font-display text-lg font-bold text-[#111111] uppercase italic">
                        {product.name}
                      </p>
                      {product.material ? (
                        <p className="font-mono text-[11px] text-[#6B6B6B]">
                          {product.material}
                        </p>
                      ) : null}
                    </th>
                    <td className="px-4 py-3 font-mono text-sm font-bold text-[#111111]">
                      {product.priceFormatted}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
                          isLowStock
                            ? "bg-[#FF3B30]/12 text-[#FF3B30]"
                            : "bg-emerald-500/12 text-emerald-700"
                        }`}
                      >
                        <span>
                          {product.stock}{" "}
                          {product.stock === 1 ? "unit" : "units"}
                        </span>
                        {isLowStock ? (
                          <span className="text-[10px] uppercase">(Low)</span>
                        ) : null}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleRestock(product.id)}
                          aria-label={`Restock ${product.name}`}
                          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#111111] uppercase transition-colors hover:border-[#111111] hover:bg-[#F2F0EB]"
                        >
                          {wasRestocked ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <RefreshCw
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          <span>Restock</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#111111] uppercase transition-colors hover:border-[#FF5A1F] hover:bg-[#FF5A1F] hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setProductToDelete(product)}
                          aria-label={`Delete ${product.name}`}
                          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#FF3B30]/25 bg-[#FF3B30]/8 px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#FF3B30] uppercase transition-colors hover:bg-[#FF3B30] hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Orders Table */}
      <section
        aria-labelledby="recent-orders-heading"
        className="mt-8 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
          <div>
            <h2
              id="recent-orders-heading"
              className="font-display text-2xl font-bold tracking-tight uppercase italic"
            >
              Recent Orders
            </h2>
            <p className="mt-1 font-mono text-xs text-[#6B6B6B]">
              Latest customer dispatches and payment statuses
            </p>
          </div>
          <span className="rounded-full bg-[#F2F0EB] px-3 py-1 font-mono text-[11px] font-bold text-[#111111] uppercase">
            {combinedOrders.length} Recent
          </span>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="recent-orders-heading"
          className="mt-5 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
        >
          <table className="w-full min-w-[680px] border-collapse text-left">
            <caption className="sr-only">
              Recent Shark Edge customer orders
            </caption>
            <thead>
              <tr className="border-b border-black/10 font-mono text-[11px] font-bold tracking-[0.2em] text-[#6B6B6B] uppercase">
                <th scope="col" className="py-3 pr-4">
                  Order ID
                </th>
                <th scope="col" className="px-4 py-3">
                  Customer Name
                </th>
                <th scope="col" className="px-4 py-3">
                  Date
                </th>
                <th scope="col" className="px-4 py-3">
                  Total
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="py-3 pl-4 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm">
              {combinedOrders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-[#F2F0EB]/45"
                >
                  <th
                    scope="row"
                    className="py-4 pr-4 font-mono text-xs font-bold text-[#111111]"
                  >
                    {order.id}
                  </th>
                  <td className="px-4 py-4 font-medium text-[#111111]">
                    {order.customerName}
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-[#6B6B6B]">
                    {order.date}
                  </td>
                  <td className="px-4 py-4 font-mono text-sm font-bold text-[#111111]">
                    ₹{order.total.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase ${
                          order.status === "Paid"
                            ? "bg-emerald-500/12 text-emerald-700"
                            : "bg-amber-500/15 text-amber-800"
                        }`}
                      >
                        {order.status}
                      </span>
                      {order.fulfillmentStatus ? (
                        <span className="inline-flex rounded-full bg-[#FF5A1F]/12 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-[#FF5A1F] uppercase">
                          {order.fulfillmentStatus}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleViewOrder(order)}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-black/15 bg-[#F2F0EB]/70 px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#111111] uppercase transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </div>

      {/* Tab 2: Store Settings (Announcement Bar) */}
      <div
        role="tabpanel"
        aria-labelledby="admin-tab-settings"
        hidden={activeTab !== "settings"}
        className="mt-8"
      >
        <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5A1F]/12 text-[#FF5A1F]">
                <Megaphone className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight uppercase italic">
                  Global Announcement Bar
                </h2>
                <p className="font-mono text-xs text-[#6B6B6B]">
                  Live banner rendered above the Navbar across the entire site
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                id="announcement-switch-label"
                className="font-mono text-xs font-bold tracking-wider uppercase"
              >
                {isAnnouncementVisible ? "Visible: ON" : "Visible: OFF"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isAnnouncementVisible}
                aria-labelledby="announcement-switch-label"
                onClick={() => setAnnouncementVisible(!isAnnouncementVisible)}
                className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F] ${
                  isAnnouncementVisible ? "bg-[#FF5A1F]" : "bg-black/20"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                    isAnnouncementVisible ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="admin-announcement-text"
                className="font-mono text-xs font-bold tracking-[0.18em] uppercase"
              >
                Announcement Message
              </label>
              <input
                id="admin-announcement-text"
                type="text"
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                placeholder="LIMITED DROP '26 LIVE NOW — FREE SHIPPING OVER ₹1,999"
                className="min-h-12 w-full rounded-xl border border-black/15 bg-[#F7F6F3] px-4 py-3 text-sm text-[#111111] focus:border-[#FF5A1F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <p className="mb-3 font-mono text-xs font-bold tracking-[0.18em] uppercase">
                Background Color
              </p>
              <div className="flex flex-wrap gap-3">
                {ANNOUNCEMENT_COLORS.map((colorOpt) => {
                  const selected = announcementBgColor === colorOpt.id;
                  return (
                    <button
                      key={colorOpt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setAnnouncementBgColor(colorOpt.id)}
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-2 font-mono text-xs font-bold tracking-wider uppercase transition-colors ${
                        selected
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-black/15 bg-[#F2F0EB]/60 text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full border border-white/40 ${colorOpt.swatchClass}`}
                        aria-hidden="true"
                      />
                      <span>{colorOpt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 font-mono text-[11px] font-bold tracking-[0.18em] text-[#6B6B6B] uppercase">
                Live Preview
              </p>
              {isAnnouncementVisible && announcementText.trim() ? (
                <div
                  className={`flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-center font-mono text-[11px] font-bold tracking-[0.18em] uppercase ${
                    ANNOUNCEMENT_COLORS.find(
                      (c) => c.id === announcementBgColor,
                    )?.previewClass ?? "bg-[#111111] text-white"
                  }`}
                >
                  <Megaphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{announcementText}</span>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-black/20 bg-[#F2F0EB]/50 px-4 py-3 text-center font-mono text-xs text-[#6B6B6B]">
                  Announcement Bar is currently hidden.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Tab 3: Promotions (Coupons) */}
      <div
        role="tabpanel"
        aria-labelledby="admin-tab-promotions"
        hidden={activeTab !== "promotions"}
        className="mt-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
          {/* Create Coupon Form */}
          <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-center gap-3 border-b border-black/10 pb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5A1F]/12 text-[#FF5A1F]">
                <Tag className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold uppercase italic">
                  Create Coupon
                </h2>
                <p className="font-mono text-[11px] text-[#6B6B6B]">
                  Usable immediately in Cart &amp; Checkout
                </p>
              </div>
            </div>

            <form
              onSubmit={handleCreateCoupon}
              className="mt-5 flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-coupon-code"
                  className="font-mono text-xs font-bold tracking-wider uppercase"
                >
                  Coupon Code
                </label>
                <input
                  id="admin-coupon-code"
                  type="text"
                  required
                  placeholder="DROP25"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                  className="min-h-11 w-full rounded-xl border border-black/15 bg-[#F7F6F3] px-3.5 py-2.5 font-mono text-sm font-bold text-[#111111] uppercase focus:border-[#FF5A1F] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-coupon-discount"
                  className="font-mono text-xs font-bold tracking-wider uppercase"
                >
                  Discount (%)
                </label>
                <input
                  id="admin-coupon-discount"
                  type="number"
                  min={1}
                  max={90}
                  required
                  value={newCouponDiscount}
                  onChange={(e) => setNewCouponDiscount(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-black/15 bg-[#F7F6F3] px-3.5 py-2.5 font-mono text-sm text-[#111111] focus:border-[#FF5A1F] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="mt-1 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-5 py-2.5 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase shadow-[0_10px_24px_rgba(255,90,31,0.28)] transition-colors hover:bg-[#e54b12]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Coupon</span>
              </button>
            </form>
          </section>

          {/* Coupons List */}
          <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase italic">
                  Active &amp; Archived Coupons
                </h2>
                <p className="font-mono text-xs text-[#6B6B6B]">
                  Toggle codes ON/OFF without redeploying
                </p>
              </div>
              <span className="rounded-full bg-[#F2F0EB] px-3 py-1 font-mono text-[11px] font-bold uppercase">
                {coupons.length} Codes
              </span>
            </div>

            <ul className="mt-5 flex flex-col gap-3">
              {coupons.map((coupon) => (
                <li
                  key={coupon.code}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-[#F2F0EB]/55 p-4"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="rounded-xl border border-black/10 bg-white px-3.5 py-2 font-mono text-sm font-bold tracking-widest text-[#111111]">
                      {coupon.code}
                    </span>
                    <div>
                      <p className="font-mono text-sm font-bold text-[#FF5A1F]">
                        {coupon.discountPercent}% OFF
                      </p>
                      <p className="font-mono text-[11px] text-[#6B6B6B]">
                        {coupon.isActive ? "Active on storefront" : "Paused"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={coupon.isActive}
                      aria-label={`Toggle coupon ${coupon.code}`}
                      onClick={() => toggleCoupon(coupon.code)}
                      className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        coupon.isActive ? "bg-[#FF5A1F]" : "bg-black/20"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                          coupon.isActive ? "translate-x-7" : "translate-x-1"
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete coupon ${coupon.code}`}
                      onClick={() => {
                        deleteCoupon(coupon.code);
                        showToast(`Deleted coupon "${coupon.code}".`);
                      }}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#FF3B30]/25 bg-white text-[#FF3B30] transition-colors hover:bg-[#FF3B30] hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        open={isProductModalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {productToDelete ? (
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setProductToDelete(null);
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 md:bg-black/55 md:backdrop-blur-sm"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95, y: 12 }
              }
              className="w-full max-w-md touch-none rounded-3xl border border-black/15 bg-white p-6 text-[#111111] shadow-2xl sm:p-7"
            >
              <p className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF3B30] uppercase">
                Confirm Deletion
              </p>
              <h2
                id="delete-confirm-title"
                className="mt-1 font-display text-3xl font-bold uppercase italic"
              >
                Delete {productToDelete.name}?
              </h2>
              <p className="mt-2 text-sm text-[#6B6B6B]">
                This removes the product from your persisted Shark Edge catalog,
                Shop Grid, and 3D Runway Carousel.
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setProductToDelete(null)}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-black/15 bg-white px-5 py-2 font-mono text-xs font-bold tracking-widest uppercase hover:border-[#111111]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FF3B30] px-5 py-2 font-mono text-xs font-bold tracking-widest text-white uppercase hover:bg-[#e33227]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete Product</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Order Detail Native Modal */}
      <dialog
        ref={orderDialogRef}
        aria-labelledby="order-modal-title"
        onClose={() => setSelectedOrder(null)}
        className="m-auto w-[min(92vw,460px)] touch-none overflow-hidden rounded-3xl border border-black/10 bg-white p-0 text-[#111111] shadow-2xl backdrop:bg-black/65 md:backdrop:bg-black/50 md:backdrop:backdrop-blur-sm"
      >
        {selectedOrder ? (
          <div className="p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.26em] text-[#FF3B30] uppercase">
                  Order Inspection
                </p>
                <h1
                  id="order-modal-title"
                  className="mt-1 font-display text-3xl font-bold uppercase italic"
                >
                  {selectedOrder.id}
                </h1>
              </div>

              <button
                type="button"
                autoFocus
                aria-label="Close order details"
                onClick={handleCloseOrderDialog}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-[#F2F0EB] text-[#111111] transition-colors hover:bg-[#FF3B30] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-5 flex flex-col gap-3.5 font-mono text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B6B6B] uppercase">Customer</dt>
                <dd className="font-bold text-[#111111]">
                  {selectedOrder.customerName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B6B6B] uppercase">Email</dt>
                <dd className="text-[#111111]">{selectedOrder.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B6B6B] uppercase">Destination</dt>
                <dd className="text-[#111111]">{selectedOrder.city}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B6B6B] uppercase">Date</dt>
                <dd className="text-[#111111]">{selectedOrder.date}</dd>
              </div>
              <div className="rounded-xl border border-black/10 bg-[#F2F0EB]/65 p-3">
                <dt className="text-[10px] font-bold tracking-widest text-[#6B6B6B] uppercase">
                  Items Ordered
                </dt>
                <dd className="mt-1 text-xs font-medium text-[#111111]">
                  {selectedOrder.itemsSummary}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-black/10 pt-3">
                <dt className="font-bold text-[#6B6B6B] uppercase">Total</dt>
                <dd className="text-lg font-bold text-[#111111]">
                  ₹{selectedOrder.total.toLocaleString("en-IN")} (
                  {selectedOrder.status})
                </dd>
              </div>
            </dl>

            {selectedOrder.isLive ? (
              <div className="mt-5 border-t border-black/10 pt-4">
                <p className="mb-2.5 font-mono text-[10px] font-bold tracking-widest text-[#6B6B6B] uppercase">
                  Update Fulfillment Status (Syncs to Account)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    ["Processing", "Shipped", "Delivered"] as OrderProgressStatus[]
                  ).map((statusOption) => {
                    const active =
                      selectedOrder.fulfillmentStatus === statusOption;
                    return (
                      <button
                        key={statusOption}
                        type="button"
                        onClick={() => {
                          updateOrderStatus(selectedOrder.id, statusOption);
                          setSelectedOrder((prev) =>
                            prev
                              ? { ...prev, fulfillmentStatus: statusOption }
                              : null,
                          );
                        }}
                        className={`min-h-9 cursor-pointer rounded-xl border font-mono text-[10px] font-bold tracking-wider uppercase transition-colors ${
                          active
                            ? "border-[#FF5A1F] bg-[#FF5A1F] text-white"
                            : "border-black/15 bg-[#F2F0EB]/60 text-[#111111] hover:border-[#111111]"
                        }`}
                      >
                        {statusOption}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </main>
  );
}
