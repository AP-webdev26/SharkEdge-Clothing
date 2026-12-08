"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import IntroScreen from "@/components/IntroScreen";
import OutfitExperience from "@/components/OutfitExperience";

export default function ScrollWrapper() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [introFinished, setIntroFinished] = useState(false);
  const [carouselRevealed, setCarouselRevealed] = useState(false);
  const scrollTrackRef = useRef<HTMLDivElement>(null);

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

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setCarouselRevealed(latest >= 0.45);
  });

  // Scroll DOWN (0 -> 1): Intro moves up & fades out; Carousel slides up into view
  const introY = useTransform(scrollYProgress, [0, 1], ["0%", "-38%"]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const introScale = useTransform(scrollYProgress, [0, 0.7], [1, 0.94]);

  const carouselY = useTransform(scrollYProgress, [0, 1], ["100%", "0%"]);
  const carouselOpacity = useTransform(scrollYProgress, [0.1, 0.8], [0, 1]);
  const carouselScale = useTransform(scrollYProgress, [0.1, 1], [0.96, 1]);

  const handleIntroComplete = useCallback(() => {
    setIntroFinished(true);
  }, []);

  const handleScrollDown = useCallback(() => {
    const targetTop = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  }, []);

  if (prefersReducedMotion) {
    return <OutfitExperience />;
  }

  return (
    <div ref={scrollTrackRef} className="relative h-[200vh] w-full bg-[#F2F0EB]">
      <div className="sticky top-0 h-screen w-screen overflow-hidden bg-[#F2F0EB]">
        {/* Intro Layer (Plays every reload at scroll 0, moves up & fades out on scroll DOWN) */}
        <motion.div
          style={{
            y: introY,
            opacity: introOpacity,
            scale: introScale,
          }}
          className={`absolute inset-0 z-20 ${
            carouselRevealed ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          <IntroScreen
            introComplete={introFinished}
            onIntroComplete={handleIntroComplete}
            onEnterClick={handleScrollDown}
          />
        </motion.div>

        {/* Outfit Carousel Layer (Hidden below at 100%, slides up into view on scroll DOWN) */}
        <motion.div
          style={{
            y: carouselY,
            opacity: carouselOpacity,
            scale: carouselScale,
          }}
          className={`absolute inset-0 ${
            introFinished && carouselRevealed
              ? "pointer-events-auto z-30"
              : "pointer-events-none z-10"
          }`}
        >
          <OutfitExperience />
        </motion.div>
      </div>
    </div>
  );
}
