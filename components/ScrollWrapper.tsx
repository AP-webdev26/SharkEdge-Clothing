"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import IntroScreen from "@/components/IntroScreen";
import OutfitExperience from "@/components/OutfitExperience";
import RecentlyViewedSection from "@/components/RecentlyViewedSection";

export default function ScrollWrapper() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [introFinished, setIntroFinished] = useState(false);
  const [carouselRevealed, setCarouselRevealed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const scrollTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const rafId = window.requestAnimationFrame(() => {
      setIsMobile(mobileQuery.matches);
    });

    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };

    mobileQuery.addEventListener("change", handleChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      mobileQuery.removeEventListener("change", handleChange);
    };
  }, []);

  // Always start at scroll 0 and lock scroll during the intro preloader
  useEffect(() => {
    if (prefersReducedMotion) return;

    if (!introFinished) {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [introFinished, prefersReducedMotion]);

  const { scrollYProgress } = useScroll({
    target: scrollTrackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.3,
  });

  const activeProgress = isMobile ? scrollYProgress : smoothProgress;

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = latest >= 0.25;
    setCarouselRevealed((prev) => (prev === next ? prev : next));
  });

  // Mobile uses only y and opacity (no scale); desktop keeps subtle scale parallax
  const introY = useTransform(
    activeProgress,
    [0, 1],
    isMobile ? ["0%", "-100%"] : ["0%", "-38%"],
  );
  const introOpacity = useTransform(activeProgress, [0, 0.55], [1, 0]);
  const introScale = useTransform(
    activeProgress,
    [0, 0.7],
    isMobile ? [1, 1] : [1, 0.94],
  );

  const carouselY = useTransform(activeProgress, [0, 1], ["100%", "0%"]);
  const carouselOpacity = useTransform(activeProgress, [0.05, 0.45], [0, 1]);
  const carouselScale = useTransform(
    activeProgress,
    [0.1, 1],
    isMobile ? [1, 1] : [0.96, 1],
  );

  const handleIntroComplete = useCallback(() => {
    setIntroFinished(true);
  }, []);

  const handleScrollDown = useCallback(() => {
    const trackEl = scrollTrackRef.current;
    const targetTop = trackEl
      ? Math.max(
          0,
          trackEl.offsetTop + trackEl.offsetHeight - window.innerHeight,
        )
      : Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        );
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  }, []);

  if (prefersReducedMotion) {
    return (
      <>
        <OutfitExperience />
        <RecentlyViewedSection />
      </>
    );
  }

  return (
    <>
      <div
        ref={scrollTrackRef}
        className="relative h-[200dvh] w-full bg-[#F2F0EB]"
      >
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#F2F0EB]">
          {/* Intro Layer */}
          <motion.div
            style={{
              y: introY,
              opacity: introOpacity,
              scale: introScale,
              transform: "translateZ(0)",
              willChange: "transform",
            }}
            className={`absolute inset-0 ${
              carouselRevealed
                ? "pointer-events-none z-10"
                : "pointer-events-auto z-20"
            }`}
          >
            <IntroScreen
              introComplete={introFinished}
              onIntroComplete={handleIntroComplete}
              onEnterClick={handleScrollDown}
            />
          </motion.div>

          {/* Outfit Carousel Layer */}
          <motion.div
            style={{
              y: carouselY,
              opacity: carouselOpacity,
              scale: carouselScale,
              transform: "translateZ(0)",
              willChange: "transform",
            }}
            className={`absolute inset-0 min-h-[100dvh] ${
              introFinished && carouselRevealed
                ? "pointer-events-auto z-30"
                : "pointer-events-none z-10"
            }`}
          >
            <OutfitExperience />
          </motion.div>
        </div>
      </div>

      <RecentlyViewedSection />
    </>
  );
}
