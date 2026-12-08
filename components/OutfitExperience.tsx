"use client";

import { useCallback, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import Navbar from "@/components/Navbar";
import RunwayCarousel from "@/components/RunwayCarousel";
import RightPanel, { type GarmentSize } from "@/components/RightPanel";
import CartDrawer, { type CartItem } from "@/components/CartDrawer";
import CustomCursor, { type CursorMode } from "@/components/CustomCursor";
import { PRODUCTS, type Product } from "@/lib/products";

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

const TOTAL = PRODUCTS.length;

export default function OutfitExperience() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [virtualIndex, setVirtualIndex] = useState(0);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [flyingItems, setFlyingItems] = useState<FlyingBagItem[]>([]);
  const [stageCursor, setStageCursor] = useState<{
    active: boolean;
    mode: "default" | "hover" | "drag";
  }>({ active: false, mode: "default" });
  const [isAddHovered, setIsAddHovered] = useState(false);

  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const activeImageRef = useRef<HTMLDivElement>(null);
  const flightCounterRef = useRef(0);

  const rawCursorX = useMotionValue(-120);
  const rawCursorY = useMotionValue(-120);
  const cursorX = useSpring(rawCursorX, { stiffness: 380, damping: 28 });
  const cursorY = useSpring(rawCursorY, { stiffness: 380, damping: 28 });

  const activeIndex = ((virtualIndex % TOTAL) + TOTAL) % TOTAL;
  const activeProduct = PRODUCTS[activeIndex];

  const handleStep = useCallback((delta: number) => {
    setVirtualIndex((curr) => curr + delta);
  }, []);

  const commitProductToCart = useCallback(
    (product: Product, size: GarmentSize) => {
      const key = `${product.id}-${size}`;
      setCartItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          );
        }
        return [...prev, { key, product, size, quantity: 1 }];
      });
    },
    [],
  );

  const handleAddToBag = useCallback(
    (product: Product, size: GarmentSize) => {
      const sourceRect = activeImageRef.current?.getBoundingClientRect() ?? null;
      const targetRect = cartButtonRef.current?.getBoundingClientRect() ?? null;

      if (prefersReducedMotion || !sourceRect || !targetRect) {
        commitProductToCart(product, size);
        setIsCartOpen(true);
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
    [commitProductToCart, prefersReducedMotion],
  );

  const handleUpdateQuantity = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || prefersReducedMotion) return;
    rawCursorX.set(event.clientX);
    rawCursorY.set(event.clientY);
  }

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cursorVisible =
    !prefersReducedMotion && !isCartOpen && (stageCursor.active || isAddHovered);
  const cursorMode: CursorMode = isAddHovered ? "add" : stageCursor.mode;

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setStageCursor({ active: false, mode: "default" });
        setIsAddHovered(false);
      }}
      className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#F2F0EB] text-[#111111] md:flex-row"
    >
      <CustomCursor
        visible={cursorVisible}
        mode={cursorMode}
        x={cursorX}
        y={cursorY}
      />

      <Navbar
        cartCount={totalCount}
        onOpenCart={() => setIsCartOpen(true)}
        cartButtonRef={cartButtonRef}
      />

      <main className="relative h-[56vh] w-full min-w-0 flex-1 overflow-hidden md:h-full">
        <RunwayCarousel
          virtualIndex={virtualIndex}
          activeIndex={activeIndex}
          onStep={handleStep}
          activeImageRef={activeImageRef}
          onStageCursorChange={setStageCursor}
        />
      </main>

      <RightPanel
        product={activeProduct}
        activeIndex={activeIndex}
        totalItems={TOTAL}
        onStep={handleStep}
        onAddToBag={handleAddToBag}
        onAddButtonHoverChange={setIsAddHovered}
      />

      <CartDrawer
        open={isCartOpen}
        onOpenChange={setIsCartOpen}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
      />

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
            commitProductToCart(clone.product, clone.size);
            setFlyingItems((prev) =>
              prev.filter((item) => item.flightId !== clone.flightId),
            );
            setIsCartOpen(true);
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
            sizes="290px"
            className="object-contain"
          />
        </motion.div>
      ))}
    </div>
  );
}
