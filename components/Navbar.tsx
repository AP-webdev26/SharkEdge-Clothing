"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShoppingBag } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  cartButtonRef: RefObject<HTMLButtonElement | null>;
}

const TARGET_BRAND = "SHARK EDGE";
const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/$%";

export default function Navbar({
  cartCount,
  onOpenCart,
  cartButtonRef,
}: NavbarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [displayText, setDisplayText] = useState(TARGET_BRAND);
  const [isLogoHovered, setIsLogoHovered] = useState(false);
  const scrambleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrambleTimerRef.current !== null) {
        window.clearInterval(scrambleTimerRef.current);
      }
    };
  }, []);

  function triggerScramble() {
    setIsLogoHovered(true);
    if (prefersReducedMotion) return;
    if (scrambleTimerRef.current !== null) {
      window.clearInterval(scrambleTimerRef.current);
    }

    let iteration = 0;
    scrambleTimerRef.current = window.setInterval(() => {
      setDisplayText(
        TARGET_BRAND.split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < iteration) return TARGET_BRAND[index];
            return SCRAMBLE_GLYPHS[
              Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)
            ];
          })
          .join(""),
      );

      iteration += 0.45;
      if (iteration >= TARGET_BRAND.length) {
        if (scrambleTimerRef.current !== null) {
          window.clearInterval(scrambleTimerRef.current);
          scrambleTimerRef.current = null;
        }
        setDisplayText(TARGET_BRAND);
      }
    }, 30);
  }

  return (
    <header className="absolute inset-x-0 top-0 z-40 border-b border-black/10 bg-[#F2F0EB]/80 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between px-6 sm:px-8">
        <motion.button
          type="button"
          onPointerEnter={triggerScramble}
          onPointerLeave={() => setIsLogoHovered(false)}
          onFocus={triggerScramble}
          onBlur={() => setIsLogoHovered(false)}
          aria-label="Shark Edge"
          initial={prefersReducedMotion ? false : { y: -28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
          className={`cursor-pointer font-display text-2xl font-bold tracking-widest uppercase italic transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B30] ${
            isLogoHovered ? "text-[#FF3B30]" : "text-[#111111]"
          }`}
        >
          {displayText}
        </motion.button>

        <button
          ref={cartButtonRef}
          type="button"
          onClick={onOpenCart}
          aria-label={`Open bag drawer, ${cartCount} items`}
          className="relative inline-flex min-h-10 cursor-pointer items-center gap-2.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold tracking-widest text-[#111111] uppercase shadow-sm transition-colors hover:border-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          <ShoppingBag className="h-4 w-4 text-[#111111]" aria-hidden="true" />
          <span className="hidden font-mono text-[#6B6B6B] sm:inline">Bag</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF3B30] px-1.5 font-mono text-[11px] font-bold text-white">
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}
