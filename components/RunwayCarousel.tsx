"use client";

import {
  useEffect,
  useMemo,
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
import { useProductStore } from "@/lib/useProductStore";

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

const AUTOPLAY_MS = 5000;

function getCircularDistance(a: number, b: number, total: number): number {
  const diff = Math.abs(a - b);
  return Math.min(diff, total - diff);
}

function getShortestDelta(
  fromIndex: number,
  toIndex: number,
  total: number,
): number {
  let delta = toIndex - fromIndex;
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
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
  const products = useProductStore((state) => state.products);
  const limitedProducts = useMemo(
    () => products.filter((product) => product.isLimitedEdition),
    [products],
  );
  const total = limitedProducts.length;
  const stepAngle = total > 0 ? 360 / total : 60;

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isInsideStage, setIsInsideStage] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const lastWheelAtRef = useRef(0);
  const suppressClickRef = useRef(false);

  // Desktop-only mouse parallax motion values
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
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const rafId = window.requestAnimationFrame(() => {
      setIsMobile(mobileQuery.matches);
      setIsTouchDevice(coarseQuery.matches);
    });

    const handleMobileChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };
    const handleCoarseChange = (event: MediaQueryListEvent) => {
      setIsTouchDevice(event.matches);
    };

    mobileQuery.addEventListener("change", handleMobileChange);
    coarseQuery.addEventListener("change", handleCoarseChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      mobileQuery.removeEventListener("change", handleMobileChange);
      coarseQuery.removeEventListener("change", handleCoarseChange);
    };
  }, []);

  const radius = isMobile ? 240 : 400;
  const disable3DTilt = prefersReducedMotion || isMobile || isTouchDevice;

  useEffect(() => {
    if (isMobile || isTouchDevice) {
      onStageCursorChange({ active: false, mode: "default" });
      return;
    }

    const mode = isDragging
      ? "drag"
      : hoveredIndex !== null
        ? "hover"
        : "default";
    onStageCursorChange({
      active: isInsideStage,
      mode,
    });
  }, [
    hoveredIndex,
    isDragging,
    isInsideStage,
    isMobile,
    isTouchDevice,
    onStageCursorChange,
  ]);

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
    if (
      isMobile ||
      isTouchDevice ||
      event.pointerType === "touch" ||
      !stageRef.current
    ) {
      return;
    }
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
    if (!isMobile && !isTouchDevice) {
      parallaxX.set(0);
      parallaxY.set(0);
    }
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
    if (prefersReducedMotion || isMobile || isTouchDevice) return;
    dragOffsetX.set(info.offset.x);
  }

  function handleDragEnd(
    _event: MouseEvent | globalThis.PointerEvent | TouchEvent,
    info: PanInfo,
  ) {
    setIsDragging(false);
    if (!isMobile && !isTouchDevice) {
      dragOffsetX.set(0);
    }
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
        if (!isMobile && !isTouchDevice && event.pointerType !== "touch") {
          setIsDragging(true);
        }
      }}
      onPointerUp={() => setIsDragging(false)}
      onPointerLeave={handlePointerLeave}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="Shark Edge 3D Runway Ring"
      className="studio-floor-grid relative flex min-h-[54dvh] w-full flex-1 touch-pan-y flex-col items-center justify-center overflow-hidden bg-[#F2F0EB] pt-16 select-none focus-visible:outline-none md:min-h-screen md:cursor-none"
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

      {/* Massive Outlined Background Typography (Static on mobile for 60fps, drag parallax on desktop) */}
      <motion.div
        aria-hidden="true"
        style={
          disable3DTilt
            ? { transform: "translateZ(0)" }
            : { x: watermarkDragX, willChange: "transform" }
        }
        animate={
          disable3DTilt || total === 0
            ? undefined
            : {
                translateX: `${-((virtualIndex % total) * 1.8)}%`,
              }
        }
        transition={{ type: "spring", stiffness: 110, damping: 24 }}
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden opacity-[0.06]"
      >
        <p className="editorial-outline-text font-display text-[17.5vw] leading-none font-bold tracking-tighter whitespace-nowrap uppercase italic">
          WEAR THE EDGE
        </p>
      </motion.div>

      {/* Limited Edition Drop Badge */}
      <div className="relative z-20 mt-4 flex items-center justify-center px-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#FF3B30]/30 bg-white/95 px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF3B30] uppercase shadow-sm md:bg-white/90 md:backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full bg-[#FF3B30] motion-safe:animate-pulse"
            aria-hidden="true"
          />
          Limited Edition Drop
        </span>
      </div>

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
        style={{
          perspective: "1200px",
          transform: "translateZ(0)",
          willChange: "transform",
        }}
        className="relative z-10 flex min-h-[280px] w-full flex-1 touch-pan-y items-center justify-center md:min-h-[420px]"
      >
        {/* Mouse Parallax Tilt Container (Disabled on Mobile) */}
        <motion.div
          style={{
            rotateX: disable3DTilt ? 0 : tiltX,
            rotateY: disable3DTilt ? 0 : tiltY,
            transformStyle: "preserve-3d",
            willChange: "transform",
          }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {/* 3D Runway Circular Ring */}
          <motion.div
            animate={{
              z: -radius,
              rotateY: -virtualIndex * stepAngle,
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
            style={{
              transformStyle: "preserve-3d",
              willChange: "transform",
            }}
            className="relative flex h-[230px] w-[180px] items-center justify-center sm:h-[320px] sm:w-[250px] lg:h-[380px] lg:w-[290px]"
          >
            {limitedProducts.map((product, index) => {
              const dist = getCircularDistance(index, activeIndex, total);
              const isActive = dist === 0;
              const isHovered = hoveredIndex === index;
              const isSoldOut = product.stock === 0;

              const baseScale = dist === 0 ? 1.08 : dist === 1 ? 0.86 : 0.72;
              const hoverScale =
                !isActive && isHovered ? baseScale + 0.08 : baseScale;
              const targetY = dist === 0 ? 0 : dist === 1 ? -22 : -46;
              const targetOpacity = dist === 0 ? 1 : dist === 1 ? 0.76 : 0.32;

              // Blur only on desktop (md+); completely removed on mobile for 60fps
              const desktopBlurClass =
                dist === 0
                  ? "blur-none"
                  : dist === 1
                    ? "md:blur-[1.5px]"
                    : "md:blur-[3px]";

              return (
                <motion.div
                  key={product.id}
                  style={{
                    transform: `rotateY(${index * stepAngle}deg) translateZ(${radius}px)`,
                    transformStyle: "preserve-3d",
                    willChange: "transform",
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center"
                >
                  {/* Tooltip for hovered inactive item (Desktop only) */}
                  <AnimatePresence>
                    {!isMobile && !isActive && isHovered ? (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.92 }}
                        transition={{ duration: 0.14 }}
                        className="pointer-events-none absolute -top-10 z-30 whitespace-nowrap rounded-full border border-black/10 bg-white/95 px-3 py-1 font-mono text-[10px] font-semibold tracking-widest text-[#111111] uppercase shadow-md md:backdrop-blur-md"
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
                      if (isMobile || event.pointerType === "touch") return;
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
                        onStep(getShortestDelta(activeIndex, index, total));
                      }
                    }}
                    animate={{
                      y: prefersReducedMotion || isMobile ? 0 : targetY,
                      scale: hoverScale,
                      opacity: targetOpacity,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 270,
                      damping: 26,
                    }}
                    style={{
                      transform: "translateZ(0)",
                      willChange: "transform",
                    }}
                    className={`relative flex h-full w-full items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B30] md:cursor-none ${desktopBlurClass}`}
                  >
                    <div
                      ref={isActive ? activeImageRef : undefined}
                      style={{
                        transform: "translateZ(0)",
                        willChange: "transform",
                      }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={product.image}
                        alt={`${product.brand} ${product.name}`}
                        fill
                        unoptimized={product.image.startsWith("data:")}
                        draggable={false}
                        priority={index < 3}
                        sizes="(max-width: 639px) 180px, (max-width: 1023px) 250px, 290px"
                        style={{
                          transform: "translateZ(0)",
                          willChange: "transform",
                        }}
                        className={`object-contain ${
                          isSoldOut ? "opacity-50 grayscale-[45%]" : ""
                        } ${
                          isActive
                            ? "md:drop-shadow-[0_34px_42px_rgba(17,17,17,0.3)]"
                            : "md:drop-shadow-[0_14px_20px_rgba(17,17,17,0.14)]"
                        }`}
                      />
                      {isSoldOut ? (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <span className="-rotate-6 rounded-md border border-white/25 bg-[#111111]/90 px-4 py-1.5 font-display text-lg font-bold tracking-[0.24em] text-white uppercase italic shadow-xl sm:text-xl">
                            SOLD OUT
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </motion.button>

                  {/* Lightweight flat disc on mobile; studio umbra/penumbra on desktop */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none mt-2 h-2 w-1/2 rounded-full bg-black/15 transition-opacity duration-200 md:hidden ${
                      isActive ? "opacity-75" : "opacity-25"
                    }`}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden w-full flex-col items-center md:flex"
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
        <div className="flex w-full items-center gap-3 rounded-full border border-black/10 bg-white/95 px-4 py-2 shadow-sm md:bg-white/85 md:backdrop-blur-md">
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
            {limitedProducts.map((product, index) => {
              const isSegmentActive = index === activeIndex;
              return (
                <button
                  key={product.id}
                  type="button"
                  aria-label={`Jump to look ${index + 1}: ${product.name}`}
                  aria-current={isSegmentActive ? "true" : undefined}
                  onClick={() =>
                    onStep(getShortestDelta(activeIndex, index, total))
                  }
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
            {String(total).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}
