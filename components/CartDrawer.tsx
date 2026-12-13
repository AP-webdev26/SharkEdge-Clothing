"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Tag, Trash2, X } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useCartStore } from "@/lib/store";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useCouponStore } from "@/lib/useCouponStore";

export default function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const totalPrice = useCartStore((state) => state.totalPrice);
  const totalItems = useCartStore((state) => state.totalItems);
  const isCartOpen = useCartStore((state) => state.isCartOpen);
  const setCartOpen = useCartStore((state) => state.setCartOpen);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const appliedCouponCode = useCartStore((state) => state.appliedCouponCode);
  const applyCouponCode = useCartStore((state) => state.applyCouponCode);

  useBodyScrollLock(isCartOpen);

  const coupons = useCouponStore((state) => state.coupons);

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  const activeCoupon = appliedCouponCode
    ? coupons.find((c) => c.code === appliedCouponCode && c.isActive)
    : undefined;
  const discountAmount = activeCoupon
    ? Math.round((totalPrice * activeCoupon.discountPercent) / 100)
    : 0;
  const finalTotal = Math.max(0, totalPrice - discountAmount);

  function handleApplyCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = couponInput.trim().toUpperCase();
    if (!normalized) return;

    const match = coupons.find((c) => c.code === normalized && c.isActive);
    if (!match) {
      setCouponFeedback({
        type: "error",
        message: "Invalid or expired coupon code.",
      });
      return;
    }

    applyCouponCode(match.code);
    setCouponInput("");
    setCouponFeedback({
      type: "success",
      message: `${match.code} applied — ${match.discountPercent}% off!`,
    });
  }

  return (
    <Drawer
      direction="right"
      open={isCartOpen}
      onOpenChange={(nextOpen) => setCartOpen(nextOpen)}
    >
      <DrawerContent className="touch-none bg-white text-[#111111]">
        <DrawerHeader className="flex flex-row items-start justify-between border-b border-black/10">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
              Shark Edge Bag
            </p>
            <DrawerTitle className="mt-1">
              Your Kit ({totalItems})
            </DrawerTitle>
            <DrawerDescription className="mt-1 text-[#6B6B6B]">
              Curated studio pieces ready for dispatch.
            </DrawerDescription>
          </div>

          <DrawerClose asChild>
            <button
              type="button"
              aria-label="Close bag drawer"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-[#F2F0EB] text-[#111111] transition-colors hover:border-[#FF3B30] hover:bg-[#FF3B30] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </DrawerClose>
        </DrawerHeader>

        <div className="flex-1 touch-pan-y overflow-y-auto overscroll-contain px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
              <p className="font-display text-2xl font-bold tracking-tight text-[#111111] uppercase italic">
                Bag Is Empty
              </p>
              <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-[#6B6B6B]">
                Explore the 3D runway ring and add any look to build your kit.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {items.map(({ product, selectedSize, quantity }) => (
                <li
                  key={`${product.id}-${selectedSize}`}
                  className="flex gap-4 rounded-xl border border-black/10 bg-[#F2F0EB]/70 p-3.5 shadow-sm"
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-white p-1.5">
                    <Image
                      src={product.image}
                      alt={`${product.brand} ${product.name}`}
                      fill
                      unoptimized={product.image.startsWith("data:")}
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.22em] text-[#FF3B30] uppercase">
                          {product.brand}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg font-bold tracking-tight text-[#111111] uppercase italic">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] text-[#6B6B6B]">
                          Size: {selectedSize}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => removeItem(product.id, selectedSize)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6B6B6B] transition-colors hover:text-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-black/10 bg-white">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${product.name}`}
                          onClick={() =>
                            updateQuantity(
                              product.id,
                              selectedSize,
                              quantity - 1,
                            )
                          }
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-l-full text-[#111111] transition-colors hover:bg-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111111]"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-7 text-center font-mono text-xs font-semibold text-[#111111]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.name}`}
                          onClick={() =>
                            updateQuantity(
                              product.id,
                              selectedSize,
                              quantity + 1,
                            )
                          }
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-r-full text-[#111111] transition-colors hover:bg-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111111]"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-semibold text-[#111111]">
                        ₹{(product.price * quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <DrawerFooter className="border-t border-black/10 bg-[#F2F0EB]/65">
          {/* Apply Coupon */}
          {items.length > 0 ? (
            <div className="flex flex-col gap-2 border-b border-black/10 pb-3">
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <label htmlFor="drawer-coupon-input" className="sr-only">
                  Apply Coupon Code
                </label>
                <input
                  id="drawer-coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    if (couponFeedback.type === "error") {
                      setCouponFeedback({ type: "idle", message: "" });
                    }
                  }}
                  placeholder="Apply Coupon (e.g. SHARK10)"
                  className="min-h-10 flex-1 rounded-xl border border-black/15 bg-white px-3 py-2 font-mono text-xs text-[#111111] uppercase placeholder:normal-case focus:border-[#FF5A1F] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-xl bg-[#111111] px-4 py-2 font-mono text-[11px] font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#FF5A1F]"
                >
                  Apply
                </button>
              </form>

              {activeCoupon ? (
                <div className="flex items-center justify-between rounded-lg bg-emerald-500/12 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-800">
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-3 w-3" aria-hidden="true" />
                    {activeCoupon.code} ({activeCoupon.discountPercent}% OFF)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      applyCouponCode(null);
                      setCouponFeedback({ type: "idle", message: "" });
                    }}
                    className="cursor-pointer underline hover:text-[#FF3B30]"
                  >
                    Remove
                  </button>
                </div>
              ) : couponFeedback.type === "error" ? (
                <p
                  role="status"
                  className="font-mono text-[11px] font-semibold text-[#FF3B30]"
                >
                  {couponFeedback.message}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            {activeCoupon && items.length > 0 ? (
              <>
                <div className="flex items-center justify-between font-mono text-xs text-[#6B6B6B]">
                  <span>Subtotal</span>
                  <span>₹{totalPrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between font-mono text-xs font-semibold text-emerald-700">
                  <span>Discount ({activeCoupon.code})</span>
                  <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              </>
            ) : null}

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold tracking-[0.25em] text-[#6B6B6B] uppercase">
                Total
              </span>
              <span className="font-mono text-2xl font-bold text-[#111111]">
                ₹{finalTotal.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {items.length > 0 ? (
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#FF3B30] px-6 py-3.5 text-xs font-bold tracking-[0.24em] text-white uppercase shadow-[0_12px_28px_rgba(255,59,48,0.28)] transition-colors hover:bg-[#e33227] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              Checkout
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-[#FF3B30] px-6 py-3.5 text-xs font-bold tracking-[0.24em] text-white uppercase opacity-40 shadow-[0_12px_28px_rgba(255,59,48,0.28)]"
            >
              Checkout
            </button>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
