"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Eye,
  IndianRupee,
  Package,
  RefreshCw,
  ShoppingBag,
  X,
} from "lucide-react";
import { PRODUCTS, type Product } from "@/lib/products";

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
    itemsSummary: "Heavyweight Hoodie (L) × 1, Pro Track Jacket (M) × 1",
    city: "Mumbai, MH",
    total: 3498,
    status: "Paid",
  },
  {
    id: "#SE-8933",
    customerName: "Ananya Verma",
    email: "ananya.v@gmail.com",
    date: "Dec 12, 2026",
    itemsSummary: "Cobalt Apex Shell (M) × 1",
    city: "Bengaluru, KA",
    total: 2299,
    status: "Paid",
  },
  {
    id: "#SE-8932",
    customerName: "Kabir Mehta",
    email: "kabir.m@outlook.com",
    date: "Dec 11, 2026",
    itemsSummary: "Stealth Utility Bomber (L) × 1, Graphic Oversized Tee (L) × 1",
    city: "New Delhi, DL",
    total: 3098,
    status: "COD Pending",
  },
  {
    id: "#SE-8931",
    customerName: "Riya Kapoor",
    email: "riya.kapoor@studio.co",
    date: "Dec 11, 2026",
    itemsSummary: "Runway Boxy Tee (S) × 2",
    city: "Pune, MH",
    total: 1998,
    status: "Paid",
  },
  {
    id: "#SE-8930",
    customerName: "Vikramaditya Nair",
    email: "vikram.n@proton.me",
    date: "Dec 10, 2026",
    itemsSummary: "Zip-Up Jacket (M) × 1",
    city: "Kochi, KL",
    total: 1898,
    status: "COD Pending",
  },
];

export default function AdminClient() {
  const [inventory, setInventory] = useState<Product[]>(() =>
    PRODUCTS.map((product) => ({ ...product })),
  );
  const [restockedIds, setRestockedIds] = useState<Record<number, boolean>>({});
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(null);

  const orderDialogRef = useRef<HTMLDialogElement>(null);

  function handleViewOrder(order: MockOrder) {
    setSelectedOrder(order);
    orderDialogRef.current?.showModal();
  }

  function handleCloseOrderDialog() {
    orderDialogRef.current?.close();
    setSelectedOrder(null);
  }

  function handleRestock(productId: number) {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, stock: item.stock + 10 } : item,
      ),
    );
    setRestockedIds((prev) => ({ ...prev, [productId]: true }));
  }

  const liveLowStockCount = inventory.filter((item) => item.stock < 5).length;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-black/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
            Studio Operations
          </p>
          <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
            Admin Dashboard
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#6B6B6B]">
            Real-time overview of Shark Edge drop revenue, customer orders, and
            studio inventory alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-4 py-2 font-mono text-xs font-bold tracking-wider text-emerald-700 uppercase">
            <span
              className="h-2 w-2 rounded-full bg-emerald-600"
              aria-hidden="true"
            />
            Storefront Live
          </span>
          <Link
            href="/shop"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 font-mono text-xs font-bold tracking-widest text-[#111111] uppercase transition-colors hover:border-[#FF3B30] hover:text-[#FF3B30]"
          >
            <span>View Shop</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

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
            2
          </p>
          <p className="mt-2 font-mono text-xs text-[#6B6B6B]">
            {liveLowStockCount} SKUs currently below 5 units
          </p>
        </div>
      </section>

      {/* Recent Orders Table */}
      <section
        aria-labelledby="recent-orders-heading"
        className="mt-10 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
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
            {MOCK_ORDERS.length} Recent
          </span>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="recent-orders-heading"
          className="mt-5 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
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
              {MOCK_ORDERS.map((order) => (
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
                    <span
                      className={`inline-flex rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase ${
                        order.status === "Paid"
                          ? "bg-emerald-500/12 text-emerald-700"
                          : "bg-amber-500/15 text-amber-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleViewOrder(order)}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-black/15 bg-[#F2F0EB]/70 px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#111111] uppercase transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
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

      {/* Inventory Table */}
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
                SKUs with fewer than 5 units are flagged in red
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#F2F0EB] px-3 py-1 font-mono text-[11px] font-bold text-[#111111] uppercase">
            {inventory.length} Products
          </span>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="inventory-heading"
          className="mt-5 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
        >
          <table className="w-full min-w-[600px] border-collapse text-left">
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
                  Stock
                </th>
                <th scope="col" className="py-3 pl-4 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm">
              {inventory.map((product) => {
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
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      </div>
                    </td>
                    <th scope="row" className="px-4 py-3 font-normal">
                      <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#6B6B6B] uppercase">
                        {product.brand}
                      </p>
                      <p className="font-display text-lg font-bold text-[#111111] uppercase italic">
                        {product.name}
                      </p>
                    </th>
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
                          <span className="text-[10px] uppercase">
                            (Low)
                          </span>
                        ) : null}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleRestock(product.id)}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#111111] uppercase transition-colors hover:border-[#FF3B30] hover:bg-[#FF3B30] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
                      >
                        {wasRestocked ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{wasRestocked ? "Restock (+10)" : "Restock"}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Order Detail Native Modal */}
      <dialog
        ref={orderDialogRef}
        aria-labelledby="order-modal-title"
        onClose={() => setSelectedOrder(null)}
        className="m-auto w-[min(92vw,460px)] overflow-hidden rounded-3xl border border-black/10 bg-white p-0 text-[#111111] shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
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
          </div>
        ) : null}
      </dialog>
    </main>
  );
}
