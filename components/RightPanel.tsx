"use client";

import { useRef, useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import type { Product } from "@/lib/products";

export type GarmentSize = "S" | "M" | "L" | "XL";

const SIZES: GarmentSize[] = ["S", "M", "L", "XL"];

const PRODUCT_SPECS = [
  "• 460gsm brushed fleece",
  "• Oversized fit",
  "• Ribbed cuffs",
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

  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const smoothMagX = useSpring(magX, { stiffness: 220, damping: 16 });
  const smoothMagY = useSpring(magY, { stiffness: 220, damping: 16 });

  function handleMagneticMove(event: PointerEvent<HTMLButtonElement>) {
    if (
      prefersReducedMotion ||
      event.pointerType === "touch" ||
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
      className="relative z-20 flex min-h-[46dvh] w-full shrink-0 flex-col gap-5 border-t border-black/10 bg-white p-6 shadow-lg sm:p-7 md:h-full md:w-[380px] md:overflow-y-auto md:border-t-0 md:border-l md:p-8 md:pt-22"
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

        <div className="grid grid-cols-4 gap-2">
          {SIZES.map((size) => {
            const isSelected = size === selectedSize;
            return (
              <button
                key={size}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedSize(size)}
                className={`min-h-10 cursor-pointer rounded-lg border font-mono text-xs font-bold tracking-widest transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30] ${
                  isSelected
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-black/15 bg-[#F2F0EB]/60 text-[#111111] hover:border-[#111111]"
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
                {PRODUCT_SPECS.map((spec) => (
                  <li key={spec}>{spec}</li>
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
          style={
            prefersReducedMotion
              ? undefined
              : {
                  x: smoothMagX,
                  y: smoothMagY,
                }
          }
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch") {
              onAddButtonHoverChange(true);
            }
          }}
          onPointerMove={handleMagneticMove}
          onPointerLeave={handleMagneticLeave}
          onClick={() => onAddToBag(product, selectedSize)}
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#FF3B30] px-6 py-3.5 text-xs font-bold tracking-[0.24em] text-white uppercase shadow-[0_12px_28px_rgba(255,59,48,0.28)] transition-colors hover:bg-[#e33227] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] md:cursor-none"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>Add to Bag — {selectedSize}</span>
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
      </div>
    </motion.aside>
  );
}
