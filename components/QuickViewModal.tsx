"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ShoppingBag, X } from "lucide-react";
import type { Product, ProductSize } from "@/lib/products";
import { useCartStore } from "@/lib/store";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

function QuickViewInner({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  useBodyScrollLock(true);

  const isSoldOut = product.stock <= 0;
  const firstAvailable =
    product.sizes.find((s) => !product.outOfStockSizes?.includes(s)) ??
    product.sizes[0] ??
    "M";
  const [selectedSize, setSelectedSize] = useState<ProductSize>(firstAvailable);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const hasDiscount =
    Boolean(product.discountPercent) && product.originalPrice > product.price;

  function handleAddToCart() {
    if (isSoldOut) return;
    addItem(product, selectedSize, 1);
    onClose();
    openCart();
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 md:bg-black/50 md:backdrop-blur-md sm:p-6"
    >
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94, y: 18 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94, y: 12 }
        }
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative my-auto grid max-h-[90dvh] w-full max-w-3xl touch-none grid-cols-1 overflow-y-auto overscroll-contain rounded-3xl border border-black/10 bg-white text-[#111111] shadow-2xl md:grid-cols-2 md:border-white/60 md:bg-white/88 md:shadow-[0_24px_80px_rgba(0,0,0,0.28)] md:backdrop-blur-2xl"
      >
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#111111] shadow-sm transition-colors hover:border-[#FF5A1F] hover:bg-[#FF5A1F] hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left Image Stage */}
        <div className="relative flex min-h-[280px] items-center justify-center bg-[#ECEBE7]/85 p-8">
          <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-1.5">
            {isSoldOut ? (
              <span className="rounded-md bg-[#111111] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                SOLD OUT
              </span>
            ) : null}
            {product.isLimitedEdition ? (
              <span className="rounded-md bg-white/95 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-[#FF5A1F] uppercase">
                Limited
              </span>
            ) : null}
            {hasDiscount ? (
              <span className="rounded-md bg-[#FF5A1F] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                -{product.discountPercent}%
              </span>
            ) : null}
          </div>

          <div className="relative aspect-square w-full max-w-[280px]">
            <Image
              src={product.image}
              alt={`${product.brand} ${product.name}`}
              fill
              unoptimized={product.image.startsWith("data:")}
              sizes="(max-width: 767px) 80vw, 320px"
              className={`object-contain md:drop-shadow-[0_24px_30px_rgba(17,17,17,0.18)] ${
                isSoldOut ? "opacity-55 grayscale-[40%]" : ""
              }`}
            />
          </div>
        </div>

        {/* Right Details & Size Picker */}
        <div className="flex flex-col justify-between gap-5 p-6 sm:p-8">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.24em] text-[#6B6B6B] uppercase">
              {product.brand} · {product.category}
            </p>
            <h2
              id="quick-view-title"
              className="mt-1.5 font-display text-3xl leading-[0.95] font-bold tracking-tight uppercase italic"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold text-[#111111]">
                {product.priceFormatted}
              </span>
              {hasDiscount ? (
                <s className="font-mono text-sm text-[#6B6B6B]">
                  ₹{product.originalPrice.toLocaleString("en-IN")}
                </s>
              ) : null}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#6B6B6B]">
              {product.description}
            </p>

            {/* Size Selector */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase">
                  Select Size
                </span>
                {product.stock > 0 && product.stock < 5 ? (
                  <span className="font-mono text-[10px] font-bold text-[#FF3B30] uppercase">
                    Only {product.stock} left!
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const disabled =
                    isSoldOut || Boolean(product.outOfStockSizes?.includes(size));
                  const active = !disabled && selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={disabled}
                      aria-pressed={active}
                      onClick={() => setSelectedSize(size)}
                      className={`min-h-10 min-w-[3rem] flex-1 rounded-xl border font-mono text-xs font-bold tracking-wider transition-colors ${
                        disabled
                          ? "cursor-not-allowed border-black/10 bg-[#F2F0EB]/50 text-[#6B6B6B]/50 line-through"
                          : active
                            ? "cursor-pointer border-[#111111] bg-[#111111] text-white"
                            : "cursor-pointer border-black/15 bg-white/80 text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-black/10 pt-4">
            <button
              type="button"
              disabled={isSoldOut}
              onClick={handleAddToCart}
              className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-6 py-3 font-mono text-xs font-bold tracking-[0.22em] text-white uppercase transition-colors ${
                isSoldOut
                  ? "cursor-not-allowed bg-[#111111]/40"
                  : "cursor-pointer bg-[#FF5A1F] shadow-[0_12px_26px_rgba(255,90,31,0.3)] hover:bg-[#e54b12]"
              }`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSoldOut ? "Sold Out" : `Add to Cart — ${selectedSize}`}
              </span>
            </button>

            <Link
              href={`/product/${product.id}`}
              onClick={onClose}
              className="inline-flex min-h-9 items-center justify-center gap-1 font-mono text-[11px] font-bold tracking-widest text-[#6B6B6B] uppercase transition-colors hover:text-[#111111]"
            >
              <span>View Full Product Page</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function QuickViewModal({
  product,
  onClose,
}: QuickViewModalProps) {
  return (
    <AnimatePresence>
      {product ? (
        <QuickViewInner
          key={product.id}
          product={product}
          onClose={onClose}
        />
      ) : null}
    </AnimatePresence>
  );
}
