"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import Navbar from "@/components/Navbar";
import RunwayCarousel from "@/components/RunwayCarousel";
import RightPanel, { type GarmentSize } from "@/components/RightPanel";
import CustomCursor, { type CursorMode } from "@/components/CustomCursor";
import type { Product } from "@/lib/products";
import { useCartStore } from "@/lib/store";
import { useProductStore } from "@/lib/useProductStore";

interface FlyingBagItem {
  flightId: number;
  product: Product;
  size: GarmentSize;
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  endX: number;
  endY: number;
  width: number;
  height: number;
}

export default function OutfitExperience() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const products = useProductStore((state) => state.products);
  const limitedProducts = useMemo(
    () => products.filter((product) => product.isLimitedEdition),
    [products],
  );
  const total = limitedProducts.length;

  const addItem = useCartStore((state) => state.addItem);
  const isCartOpen = useCartStore((state) => state.isCartOpen);
  const setCartOpen = useCartStore((state) => state.setCartOpen);

  const [virtualIndex, setVirtualIndex] = useState(0);
  const [flyingItems, setFlyingItems] = useState<FlyingBagItem[]>([]);
  const [stageCursor, setStageCursor] = useState<{
    active: boolean;
    mode: "default" | "hover" | "drag";
  }>({ active: false, mode: "default" });
  const [isAddHovered, setIsAddHovered] = useState(false);

  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const activeImageRef = useRef<HTMLDivElement>(null);
  const flightCounterRef = useRef(0);

  const activeIndex = total > 0 ? ((virtualIndex % total) + total) % total : 0;
  const activeProduct = limitedProducts[activeIndex];

  const handleStep = useCallback((delta: number) => {
    setVirtualIndex((curr) => curr + delta);
  }, []);

  const handleAddToBag = useCallback(
    (product: Product, size: GarmentSize) => {
      if (product.stock <= 0) return;
      const sourceRect = activeImageRef.current?.getBoundingClientRect() ?? null;
      const targetRect = cartButtonRef.current?.getBoundingClientRect() ?? null;

      if (prefersReducedMotion || !sourceRect || !targetRect) {
        addItem(product, size);
        setCartOpen(true);
        return;
      }

      const endX =
        targetRect.left + targetRect.width / 2 - sourceRect.width / 2;
      const endY =
        targetRect.top + targetRect.height / 2 - sourceRect.height / 2;
      const midX = (sourceRect.left + endX) * 0.5 + 36;
      const midY = Math.min(sourceRect.top, endY) - 96;

      const flightId = ++flightCounterRef.current;

      setFlyingItems((prev) => [
        ...prev,
        {
          flightId,
          product,
          size,
          startX: sourceRect.left,
          startY: sourceRect.top,
          midX,
          midY,
          endX,
          endY,
          width: sourceRect.width,
          height: sourceRect.height,
        },
      ]);
    },
    [addItem, prefersReducedMotion, setCartOpen],
  );

  const cursorVisible =
    !prefersReducedMotion && !isCartOpen && (stageCursor.active || isAddHovered);
  const cursorMode: CursorMode = isAddHovered ? "add" : stageCursor.mode;

  return (
    <div
      onPointerLeave={() => {
        setStageCursor({ active: false, mode: "default" });
        setIsAddHovered(false);
      }}
      className="relative flex min-h-[100dvh] w-full flex-col overflow-x-clip bg-[#F2F0EB] text-[#111111] md:min-h-screen md:flex-row md:items-stretch md:overflow-visible"
    >
      <CustomCursor visible={cursorVisible} mode={cursorMode} />

      <Navbar
        onOpenCart={() => setCartOpen(true)}
        cartButtonRef={cartButtonRef}
      />

      <main className="relative flex min-h-[54dvh] w-full min-w-0 shrink-0 flex-col overflow-hidden md:min-h-screen md:flex-1">
        {activeProduct ? (
          <RunwayCarousel
            virtualIndex={virtualIndex}
            activeIndex={activeIndex}
            onStep={handleStep}
            activeImageRef={activeImageRef}
            onStageCursorChange={setStageCursor}
          />
        ) : (
          <div className="studio-floor-grid flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <p className="font-display text-4xl font-bold uppercase italic">
              No Limited Drops Active
            </p>
            <p className="mt-2 max-w-md text-sm text-[#6B6B6B]">
              Mark a product as Limited Edition in the Admin Dashboard or browse
              the full Shop Collection.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="inline-flex min-h-10 items-center rounded-full bg-[#FF3B30] px-6 py-2 font-mono text-xs font-bold tracking-widest text-white uppercase"
              >
                Shop Collection
              </Link>
              <Link
                href="/admin"
                className="inline-flex min-h-10 items-center rounded-full border border-black/15 bg-white px-6 py-2 font-mono text-xs font-bold tracking-widest uppercase"
              >
                Open Admin
              </Link>
            </div>
          </div>
        )}
      </main>

      {activeProduct ? (
        <RightPanel
          product={activeProduct}
          activeIndex={activeIndex}
          totalItems={total}
          onStep={handleStep}
          onAddToBag={handleAddToBag}
          onAddButtonHoverChange={setIsAddHovered}
        />
      ) : null}

      {/* Fly-to-Cart Clones */}
      {flyingItems.map((clone) => (
        <motion.div
          key={clone.flightId}
          aria-hidden="true"
          initial={{
            left: clone.startX,
            top: clone.startY,
            scale: 1,
            opacity: 1,
          }}
          animate={{
            left: [clone.startX, clone.midX, clone.endX],
            top: [clone.startY, clone.midY, clone.endY],
            scale: [1, 0.45, 0.1],
            opacity: [1, 0.95, 0],
          }}
          transition={{
            duration: 0.62,
            ease: [0.22, 1, 0.36, 1],
          }}
          onAnimationComplete={() => {
            addItem(clone.product, clone.size);
            setFlyingItems((prev) =>
              prev.filter((item) => item.flightId !== clone.flightId),
            );
            setCartOpen(true);
          }}
          style={{
            width: clone.width,
            height: clone.height,
          }}
          className="pointer-events-none fixed z-50"
        >
          <Image
            src={clone.product.image}
            alt=""
            fill
            unoptimized={clone.product.image.startsWith("data:")}
            sizes="290px"
            className="object-contain"
          />
        </motion.div>
      ))}
    </div>
  );
}
