"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  type WheelEvent,
} from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { Pause, Play } from "lucide-react";
import { PRODUCTS } from "@/lib/products";

interface RunwayCarouselProps {
  virtualIndex: number;
  activeIndex: number;
  onStep: (delta: number) => void;
  activeImageRef: RefObject<HTMLDivElement | null>;
  onStageCursorChange: (state: {
    active: boolean;
    mode: "default" | "hover" | "drag";
  }) => void;
}

const TOTAL = PRODUCTS.length;
const STEP_ANGLE = 360 / TOTAL;
const AUTOPLAY_MS = 5000;

function getCircularDistance(a: number, b: number): number {
  const diff = Math.abs(a - b);
  return Math.min(diff, TOTAL - diff);
}

function getShortestDelta(fromIndex: number, toIndex: number): number {
  let delta = toIndex - fromIndex;
  if (delta > TOTAL / 2) delta -= TOTAL;
  if (delta < -TOTAL / 2) delta += TOTAL;
  return delta;
}

export default function RunwayCarousel({
  virtualIndex,
  activeIndex,
  onStep,
  activeImageRef,
  onStageCursorChange,
}: RunwayCarouselProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isInsideStage, setIsInsideStage] = useState(false);
  const [radius, setRadius] = useState(400);

  const stageRef = useRef<HTMLDivElement>(null);
  const lastWheelAtRef = useRef(0);
  const suppressClickRef = useRef(false);

  // Mouse parallax motion values
  const parallaxX = useMotionValue(0);
  const parallaxY = useMotionValue(0);
  const smoothParallaxX = useSpring(parallaxX, { stiffness: 140, damping: 22 });
  const smoothParallaxY = useSpring(parallaxY, { stiffness: 140, damping: 22 });
  const tiltY = useTransform(smoothParallaxX, [-0.5, 0.5], [-8, 8]);
  const tiltX = useTransform(smoothParallaxY, [-0.5, 0.5], [6, -6]);

  // Drag parallax for massive background watermark ("WEAR THE EDGE")
  const dragOffsetX = useMotionValue(0);
  const smoothDragX = useSpring(dragOffsetX, { stiffness: 120, damping: 24 });
  const watermarkDragX = useTransform(smoothDragX, [-320, 320], [-52, 52]);

  useEffect(() => {
    const updateRadius = () => {
      setRadius(window.innerWidth < 640 ? 250 : 400);
    };
    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  useEffect(() => {
    const mode = isDragging
      ? "drag"
      : hoveredIndex !== null
        ? "hover"
        : "default";
    onStageCursorChange({
      active: isInsideStage,
      mode,
    });
  }, [hoveredIndex, isDragging, isInsideStage, onStageCursorChange]);

  const autoplayPaused =
    !isAutoPlaying || prefersReducedMotion || isDragging || hoveredIndex !== null;

  useEffect(() => {
    if (autoplayPaused) return;
    const timer = window.setInterval(() => {
      onStep(1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoplayPaused, onStep]);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || !stageRef.current) return;
    setIsInsideStage(true);

    if (!prefersReducedMotion) {
      const rect = stageRef.current.getBoundingClientRect();
      parallaxX.set((event.clientX - rect.left) / rect.width - 0.5);
      parallaxY.set((event.clientY - rect.top) / rect.height - 0.5);
    }
  }

  function handlePointerLeave() {
    setIsInsideStage(false);
    setHoveredIndex(null);
    setIsDragging(false);
    parallaxX.set(0);
    parallaxY.set(0);
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    const isHorizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const atBottom =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 8;

    if (!isHorizontal && !(atBottom && event.deltaY > 0)) {
      return;
    }

    const delta = isHorizontal ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 6) return;

    const now = performance.now();
    if (now - lastWheelAtRef.current < 260) return;
    lastWheelAtRef.current = now;
    onStep(delta > 0 ? 1 : -1);
  }

  function handleDragStart() {
    suppressClickRef.current = true;
    setIsDragging(true);
  }

  function handleDrag(
    _event: MouseEvent | globalThis.PointerEvent | TouchEvent,
    info: PanInfo,
  ) {
    if (prefersReducedMotion) return;
    dragOffsetX.set(info.offset.x);
  }

  function handleDragEnd(
    _event: MouseEvent | globalThis.PointerEvent | TouchEvent,
    info: PanInfo,
  ) {
    setIsDragging(false);
    dragOffsetX.set(0);
    if (info.offset.x < -38 || info.velocity.x < -240) {
      onStep(1);
    } else if (info.offset.x > 38 || info.velocity.x > 240) {
      onStep(-1);
    }
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 80);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onStep(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      onStep(-1);
    }
  }

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onPointerMove={handlePointerMove}
      onPointerDown={(event) => {
        if (event.pointerType !== "touch") setIsDragging(true);
      }}
      onPointerUp={() => setIsDragging(false)}
      onPointerLeave={handlePointerLeave}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="Shark Edge 3D Runway Ring"
      className="studio-floor-grid relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#F2F0EB] pt-16 select-none focus-visible:outline-none md:cursor-none"
    >
      {/* Subtle Studio Cyclorama Edge Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(242,240,235,0.88)_100%)]"
      />

      {/* Active Front Item Pure White Studio Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_46%,#FFFFFF_0%,rgba(255,255,255,0.72)_24%,transparent_58%)]"
      />

      {/* Massive Outlined Background Typography with Drag Parallax */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? undefined
            : { x: watermarkDragX }
        }
        animate={
          prefersReducedMotion
            ? undefined
            : {
                translateX: `${-((virtualIndex % TOTAL) * 1.8)}%`,
              }
        }
        transition={{ type: "spring", stiffness: 110, damping: 24 }}
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden opacity-[0.06]"
      >
        <p className="editorial-outline-text font-display text-[17.5vw] leading-none font-bold tracking-tighter whitespace-nowrap uppercase italic">
          WEAR THE EDGE
        </p>
      </motion.div>

      {/* Intro Wrapper + Draggable 3D Stage */}
      <motion.div
        initial={
          prefersReducedMotion
            ? false
            : { opacity: 0, rotateY: -22, scale: 0.94 }
        }
        animate={{ opacity: 1, rotateY: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
        drag={prefersReducedMotion ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        style={{ perspective: "1200px" }}
        className="relative z-10 flex w-full flex-1 items-center justify-center"
      >
        {/* Mouse Parallax Tilt Container */}
        <motion.div
          style={{
            rotateX: prefersReducedMotion ? 0 : tiltX,
            rotateY: prefersReducedMotion ? 0 : tiltY,
            transformStyle: "preserve-3d",
          }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {/* 3D Runway Circular Ring */}
          <motion.div
            animate={{
              z: -radius,
              rotateY: -virtualIndex * STEP_ANGLE,
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : {
                    type: "spring",
                    stiffness: 210,
                    damping: 26,
                    mass: 0.9,
                  }
            }
            style={{ transformStyle: "preserve-3d" }}
            className="relative flex h-[230px] w-[180px] items-center justify-center sm:h-[320px] sm:w-[250px] lg:h-[380px] lg:w-[290px]"
          >
            {PRODUCTS.map((product, index) => {
              const dist = getCircularDistance(index, activeIndex);
              const isActive = dist === 0;
              const isHovered = hoveredIndex === index;

              const baseScale = dist === 0 ? 1.08 : dist === 1 ? 0.86 : 0.72;
              const hoverScale =
                !isActive && isHovered ? baseScale + 0.08 : baseScale;
              const targetY = dist === 0 ? 0 : dist === 1 ? -22 : -46;
              const targetOpacity = dist === 0 ? 1 : dist === 1 ? 0.76 : 0.32;
              const targetBlur = dist === 0 ? 0 : dist === 1 ? 1 : 3;

              return (
                <motion.div
                  key={product.id}
                  style={{
                    transform: `rotateY(${index * STEP_ANGLE}deg) translateZ(${radius}px)`,
                    transformStyle: "preserve-3d",
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center"
                >
                  {/* Tooltip for hovered inactive item */}
                  <AnimatePresence>
                    {!isActive && isHovered ? (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.92 }}
                        transition={{ duration: 0.14 }}
                        className="pointer-events-none absolute -top-10 z-30 whitespace-nowrap rounded-full border border-black/10 bg-white/95 px-3 py-1 font-mono text-[10px] font-semibold tracking-widest text-[#111111] uppercase shadow-md backdrop-blur-md"
                      >
                        {product.name}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>

                  <motion.button
                    type="button"
                    aria-label={
                      isActive
                        ? `${product.brand} ${product.name} (active look)`
                        : `Focus on ${product.brand} ${product.name}`
                    }
                    aria-current={isActive ? "true" : undefined}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "touch") return;
                      setHoveredIndex(index);
                    }}
                    onPointerLeave={() => {
                      setHoveredIndex((curr) =>
                        curr === index ? null : curr,
                      );
                    }}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      if (!isActive) {
                        onStep(getShortestDelta(activeIndex, index));
                      }
                    }}
                    animate={{
                      y: prefersReducedMotion ? 0 : targetY,
                      scale: hoverScale,
                      opacity: targetOpacity,
                      filter: `blur(${targetBlur}px)`,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 270,
                      damping: 26,
                    }}
                    className="relative flex h-full w-full items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B30] md:cursor-none"
                  >
                    <div
                      ref={isActive ? activeImageRef : undefined}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={product.image}
                        alt={`${product.brand} ${product.name}`}
                        fill
                        draggable={false}
                        priority={index < 3}
                        sizes="(max-width: 639px) 180px, (max-width: 1023px) 250px, 290px"
                        className={`object-contain transition-all duration-300 ${
                          isActive
                            ? "drop-shadow-[0_34px_42px_rgba(17,17,17,0.3)]"
                            : "drop-shadow-[0_14px_20px_rgba(17,17,17,0.14)]"
                        }`}
                      />
                    </div>
                  </motion.button>

                  {/* Pronounced Multi-Layer Realistic Ground Shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none flex w-full flex-col items-center"
                  >
                    <div
                      className={`h-3.5 rounded-full blur-md transition-all duration-300 ${
                        isActive
                          ? "w-3/5 bg-[#111111]/35 opacity-100"
                          : "w-1/2 bg-[#111111]/20 opacity-45"
                      }`}
                    />
                    <div
                      className={`-mt-2.5 h-6 rounded-full blur-xl transition-all duration-300 ${
                        isActive
                          ? "w-[88%] bg-[#111111]/18 opacity-100"
                          : "w-3/5 bg-[#111111]/10 opacity-35"
                      }`}
                    />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Modern Editorial Carousel Pagination (01 - 06) */}
      <div className="relative z-20 mb-4 flex w-full max-w-md items-center gap-3 px-6 sm:mb-6">
        <div className="flex w-full items-center gap-3 rounded-full border border-black/10 bg-white/85 px-4 py-2 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => setIsAutoPlaying((prev) => !prev)}
            aria-label={
              isAutoPlaying ? "Pause runway autoplay" : "Play runway autoplay"
            }
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-[#F2F0EB] text-[#111111] transition-colors hover:border-[#FF3B30] hover:text-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            {isAutoPlaying && !prefersReducedMotion ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
          </button>

          <span className="font-mono text-[11px] font-bold tracking-widest text-[#111111] tabular-nums">
            {String(activeIndex + 1).padStart(2, "0")}
          </span>

          <div className="flex flex-1 gap-1.5">
            {PRODUCTS.map((product, index) => {
              const isSegmentActive = index === activeIndex;
              return (
                <button
                  key={product.id}
                  type="button"
                  aria-label={`Jump to look ${index + 1}: ${product.name}`}
                  aria-current={isSegmentActive ? "true" : undefined}
                  onClick={() => onStep(getShortestDelta(activeIndex, index))}
                  className="relative h-5 flex-1 cursor-pointer py-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111111]"
                >
                  <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-black/12">
                    {isSegmentActive ? (
                      autoplayPaused ? (
                        <span className="block h-full w-full bg-[#FF3B30]" />
                      ) : (
                        <motion.span
                          key={virtualIndex}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: AUTOPLAY_MS / 1000,
                            ease: "linear",
                          }}
                          style={{ transformOrigin: "0% 50%" }}
                          className="block h-full w-full bg-[#FF3B30]"
                        />
                      )
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[11px] font-medium tracking-widest text-[#6B6B6B] tabular-nums">
            {String(TOTAL).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}
