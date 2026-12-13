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
import Footer from "@/components/Footer";
import IntroScreen from "@/components/IntroScreen";
import OutfitExperience from "@/components/OutfitExperience";
import RecentlyViewedSection from "@/components/RecentlyViewedSection";

export default function ScrollWrapper() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [introFinished, setIntroFinished] = useState(false);
  const [carouselRevealed, setCarouselRevealed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileEntered, setMobileEntered] = useState(false);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const touchStartYRef = useRef<number | null>(null);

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

  // Lock page scroll only during the intro preloader countdown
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

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = latest >= 0.25;
    setCarouselRevealed((prev) => (prev === next ? prev : next));
  });

  // Desktop-only scroll transforms (synchronized so no blank gap appears mid-scroll)
  const introY = useTransform(smoothProgress, [0, 0.9], ["0%", "-32%"]);
  const introOpacity = useTransform(smoothProgress, [0.1, 0.85], [1, 0]);
  const introScale = useTransform(smoothProgress, [0, 0.9], [1, 0.95]);

  const carouselY = useTransform(smoothProgress, [0, 0.9], ["100%", "0%"]);
  const carouselOpacity = useTransform(smoothProgress, [0, 0.35], [0, 1]);
  const carouselScale = useTransform(smoothProgress, [0.05, 0.9], [0.97, 1]);

  const handleIntroComplete = useCallback(() => {
    setIntroFinished(true);
  }, []);

  const handleScrollDown = useCallback(() => {
    if (isMobile) {
      setMobileEntered(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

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
  }, [isMobile]);

  if (prefersReducedMotion) {
    return (
      <>
        <OutfitExperience />
        <RecentlyViewedSection />
        <Footer />
      </>
    );
  }

  // Simplified 60fps CSS opacity & y transition flow on mobile
  if (isMobile) {
    return (
      <div className="relative w-full bg-[#F2F0EB]">
        {!mobileEntered ? (
          <div
            onTouchStart={(event) => {
              touchStartYRef.current = event.touches[0]?.clientY ?? null;
            }}
            onTouchEnd={(event) => {
              const startY = touchStartYRef.current;
              const endY = event.changedTouches[0]?.clientY;
              if (
                introFinished &&
                startY !== null &&
                endY !== undefined &&
                startY - endY > 40
              ) {
                setMobileEntered(true);
              }
              touchStartYRef.current = null;
            }}
            className={`transition-[opacity,transform] duration-500 ease-out ${
              mobileEntered
                ? "pointer-events-none -translate-y-6 opacity-0"
                : "translate-y-0 opacity-100"
            }`}
          >
            <IntroScreen
              introComplete={introFinished}
              onIntroComplete={handleIntroComplete}
              onEnterClick={handleScrollDown}
            />
          </div>
        ) : (
          <div className="animate-mobile-reveal">
            <OutfitExperience />
            <RecentlyViewedSection />
            <Footer />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F2F0EB]">
      <div
        ref={scrollTrackRef}
        className="relative h-[200vh] min-h-[200vh] w-full bg-[#F2F0EB]"
      >
        <div className="sticky top-0 h-screen min-h-screen w-full overflow-hidden bg-[#F2F0EB]">
          {/* Intro Layer */}
          <motion.div
            style={{
              y: introY,
              opacity: introOpacity,
              scale: introScale,
              transform: "translateZ(0)",
              willChange: "transform",
            }}
            className={`absolute inset-0 h-screen min-h-screen ${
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
            className={`absolute inset-0 h-screen min-h-screen ${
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
      <Footer />
    </div>
  );
}
