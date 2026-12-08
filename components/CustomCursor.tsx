"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export type CursorMode = "default" | "hover" | "drag" | "add";

interface CustomCursorProps {
  visible: boolean;
  mode: CursorMode;
}

function DesktopCustomCursor({ visible, mode }: CustomCursorProps) {
  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const x = useSpring(rawX, { stiffness: 380, damping: 28 });
  const y = useSpring(rawY, { stiffness: 380, damping: 28 });

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      rawX.set(event.clientX);
      rawY.set(event.clientY);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [rawX, rawY]);

  if (!visible) return null;

  const isDrag = mode === "drag";
  const isHover = mode === "hover";
  const isAdd = mode === "add";
  const isRed = isAdd || isHover || isDrag;

  const label = isAdd ? "ADD" : isHover ? "View" : "Drag";

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x,
        y,
        translateX: "-50%",
        translateY: "-50%",
        willChange: "transform",
      }}
      animate={{
        scale: isAdd ? 1.18 : isDrag ? 0.92 : isHover ? 1.1 : 0.85,
        rotate: isDrag ? -12 : 0,
        backgroundColor: isRed
          ? "rgba(255, 59, 48, 0.92)"
          : "rgba(255, 255, 255, 0.65)",
        borderColor: isRed
          ? "rgba(255, 59, 48, 1)"
          : "rgba(17, 17, 17, 0.45)",
        boxShadow: isRed
          ? "0 0 28px rgba(255, 59, 48, 0.45)"
          : "0 4px 14px rgba(17, 17, 17, 0.08)",
      }}
      transition={{
        type: "spring",
        stiffness: 340,
        damping: 26,
      }}
      className="pointer-events-none fixed top-0 left-0 z-50 hidden h-20 w-20 items-center justify-center rounded-full border backdrop-blur-md md:flex"
    >
      <span
        className={`font-mono text-[10px] font-bold tracking-[0.22em] uppercase transition-colors ${
          isRed ? "text-white" : "text-[#111111]"
        }`}
      >
        {label}
      </span>
    </motion.div>
  );
}

export default function CustomCursor({ visible, mode }: CustomCursorProps) {
  const [isDesktopPointer, setIsDesktopPointer] = useState(false);

  useEffect(() => {
    const coarseQuery = window.matchMedia("(pointer: coarse)");
    if (coarseQuery.matches) return;

    const rafId = window.requestAnimationFrame(() => {
      setIsDesktopPointer(true);
    });

    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktopPointer(!event.matches);
    };

    coarseQuery.addEventListener("change", handleChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      coarseQuery.removeEventListener("change", handleChange);
    };
  }, []);

  if (!isDesktopPointer) return null;

  return <DesktopCustomCursor visible={visible} mode={mode} />;
}
