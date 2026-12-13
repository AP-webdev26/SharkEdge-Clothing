"use client";

import { useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import type { Product, ProductSize } from "@/lib/products";

export type GarmentSize = ProductSize;

const DEFAULT_SPECS = [
  "460gsm studio construction",
  "Oversized editorial fit",
  "Reinforced hardware & cuffs",
];

interface RightPanelProps {
  product: Product;
  activeIndex: number;
  totalItems: number;
  onStep: (delta: number) => void;
  onAddToBag: (product: Product, size: GarmentSize) => void;
  onAddButtonHoverChange: (hovering: boolean) => void;
}

export default function RightPanel({
  product,
  activeIndex,
  totalItems,
  onStep,
  onAddToBag,
  onAddButtonHoverChange,
}: RightPanelProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const magneticRef = useRef<HTMLButtonElement>(null);

  const [selectedSize, setSelectedSize] = useState<GarmentSize>("M");
  const [detailsOpen, setDetailsOpen] = useState(true);
  const isSoldOut = product.stock <= 0;
  const isSelectedSizeOutOfStock =
    !product.sizes.includes(selectedSize) ||
    Boolean(product.outOfStockSizes?.includes(selectedSize));
  const activeSize: GarmentSize = isSelectedSizeOutOfStock
    ? (product.sizes.find((s) => !product.outOfStockSizes?.includes(s)) ??
      product.sizes[0] ??
      "M")
    : selectedSize;

  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const smoothMagX = useSpring(magX, { stiffness: 220, damping: 16 });
  const smoothMagY = useSpring(magY, { stiffness: 220, damping: 16 });

  function handleMagneticMove(event: PointerEvent<HTMLButtonElement>) {
    if (
      isSoldOut ||
      prefersReducedMotion ||
      event.pointerType === "touch" ||
      !window.matchMedia("(hover: hover)").matches ||
      !magneticRef.current
    ) {
      return;
    }
    const rect = magneticRef.current.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    magX.set(Math.max(-14, Math.min(14, offsetX * 0.25)));
    magY.set(Math.max(-10, Math.min(10, offsetY * 0.28)));
  }

  function handleMagneticLeave() {
    magX.set(0);
    magY.set(0);
    onAddButtonHoverChange(false);
  }

  return (
    <motion.aside
      initial={prefersReducedMotion ? false : { x: 48, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
      aria-label="Active look details"
      className="relative z-20 flex min-h-[46dvh] w-full shrink-0 flex-col gap-5 border-t border-black/10 bg-white p-6 shadow-lg sm:p-7 md:min-h-screen md:max-h-screen md:w-[380px] md:overflow-y-auto md:border-t-0 md:border-l md:p-8 md:pt-22"
    >
      {/* Top Runway Meta */}
      <div className="flex items-center justify-between border-b border-black/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#FF3B30]" aria-hidden="true" />
          <span className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#6B6B6B] uppercase">
            Runway Look
          </span>
        </div>
        <span className="font-mono text-xs text-[#6B6B6B] tabular-nums">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(totalItems).padStart(2, "0")}
        </span>
      </div>

      {/* Product Title, Price & Copy */}
      <AnimatePresence mode="wait">
        <motion.div
          key={product.id}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 10 }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -10 }
          }
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="flex flex-col gap-2"
        >
          <p className="text-xs font-bold tracking-widest text-[#FF3B30] uppercase">
            {product.brand}
          </p>

          <h2 className="font-display text-4xl leading-[0.94] font-bold tracking-tight text-[#111111] uppercase italic sm:text-5xl">
            {product.name}
          </h2>

          <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
            {product.priceFormatted}
          </p>

          {product.isLimitedEdition ? (
            <div className="mt-0.5">
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF3B30]/25 bg-[#FF3B30]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#FF3B30] uppercase">
                  Only {product.stock} left!
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-white uppercase">
                  Sold Out
                </span>
              )}
            </div>
          ) : null}

          <p className="mt-1 text-sm leading-relaxed text-[#6B6B6B]">
            {product.description}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Select Size */}
      <div className="border-t border-black/10 pt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#111111] uppercase">
            Select Size
          </span>
          <span className="font-mono text-[11px] text-[#6B6B6B]">
            Fit: Oversized
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {product.sizes.map((size) => {
            const isSelected = !isSoldOut && size === activeSize;
            const isSizeDisabled =
              isSoldOut || Boolean(product.outOfStockSizes?.includes(size));
            return (
              <button
                key={size}
                type="button"
                disabled={isSizeDisabled}
                aria-pressed={isSelected}
                onClick={() => setSelectedSize(size)}
                className={`min-h-10 min-w-[3.25rem] flex-1 rounded-lg border font-mono text-xs font-bold tracking-widest transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30] ${
                  isSizeDisabled
                    ? "cursor-not-allowed border-black/10 bg-[#F2F0EB]/40 text-[#6B6B6B]/50 line-through"
                    : isSelected
                      ? "cursor-pointer border-[#111111] bg-[#111111] text-white"
                      : "cursor-pointer border-black/15 bg-[#F2F0EB]/60 text-[#111111] hover:border-[#111111]"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Details Accordion */}
      <div className="border-y border-black/10 py-3">
        <button
          type="button"
          aria-expanded={detailsOpen}
          aria-controls="product-details-body"
          onClick={() => setDetailsOpen((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between py-1 text-left font-mono text-[11px] font-bold tracking-[0.22em] text-[#111111] uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
        >
          <span>Product Details</span>
          <ChevronDown
            className={`h-4 w-4 text-[#6B6B6B] transition-transform duration-200 ${
              detailsOpen ? "rotate-180" : "rotate-0"
            }`}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {detailsOpen ? (
            <motion.div
              id="product-details-body"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { height: 0, opacity: 0 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { height: "auto", opacity: 1 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { height: 0, opacity: 0 }
              }
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <ul className="mt-2.5 flex flex-col gap-1.5 text-xs font-medium text-[#6B6B6B]">
                {(product.material
                  ? [product.material, ...DEFAULT_SPECS.slice(1)]
                  : DEFAULT_SPECS
                ).map((spec) => (
                  <li key={spec}>• {spec}</li>
                ))}
              </ul>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Add to Bag (positioned right below Details) + Prev / Next below */}
      <div className="flex flex-col gap-3">
        <motion.button
          ref={magneticRef}
          type="button"
          disabled={isSoldOut}
          style={
            prefersReducedMotion || isSoldOut
              ? undefined
              : {
                  x: smoothMagX,
                  y: smoothMagY,
                }
          }
          onPointerEnter={(event) => {
            if (!isSoldOut && event.pointerType !== "touch") {
              onAddButtonHoverChange(true);
            }
          }}
          onPointerMove={handleMagneticMove}
          onPointerLeave={handleMagneticLeave}
          onClick={() => {
            if (!isSoldOut) {
              onAddToBag(product, activeSize);
            }
          }}
          className={`inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-xs font-bold tracking-[0.24em] text-white uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
            isSoldOut
              ? "cursor-not-allowed bg-[#111111]/35 shadow-none"
              : "cursor-pointer bg-[#FF3B30] shadow-[0_12px_28px_rgba(255,59,48,0.28)] hover:bg-[#e33227] active:scale-[0.99] md:cursor-none"
          }`}
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>{isSoldOut ? "Sold Out" : `Add to Bag — ${activeSize}`}</span>
        </motion.button>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onStep(-1)}
            aria-label="Previous look"
            className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-black/15 bg-[#F2F0EB]/70 px-3 text-[11px] font-semibold tracking-widest text-[#111111] uppercase transition-colors hover:border-[#FF3B30] hover:text-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={() => onStep(1)}
            aria-label="Next look"
            className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-black/15 bg-[#F2F0EB]/70 px-3 text-[11px] font-semibold tracking-widest text-[#111111] uppercase transition-colors hover:border-[#FF3B30] hover:text-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <Link
          href={`/product/${product.id}`}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.2em] text-[#6B6B6B] uppercase transition-colors hover:text-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
        >
          <span>View Full Details</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </motion.aside>
  );
}
