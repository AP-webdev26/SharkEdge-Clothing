"use client";

import { motion, type MotionValue } from "framer-motion";

export type CursorMode = "default" | "hover" | "drag" | "add";

interface CustomCursorProps {
  visible: boolean;
  mode: CursorMode;
  x: MotionValue<number>;
  y: MotionValue<number>;
}

export default function CustomCursor({
  visible,
  mode,
  x,
  y,
}: CustomCursorProps) {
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
