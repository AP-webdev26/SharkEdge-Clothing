"use client";

import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";

interface IntroScreenProps {
  introComplete: boolean;
  onIntroComplete: () => void;
  onEnterClick: () => void;
}

type IntroPhase = "counting" | "finale";

export default function IntroScreen({
  introComplete,
  onIntroComplete,
  onEnterClick,
}: IntroScreenProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<IntroPhase>("counting");

  useEffect(() => {
    if (introComplete) return;

    if (prefersReducedMotion) {
      onIntroComplete();
      return;
    }

    const controls = animate(0, 100, {
      duration: 2.5,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setProgress(Math.round(latest));
      },
      onComplete: () => {
        setPhase("finale");
      },
    });

    return () => controls.stop();
  }, [introComplete, onIntroComplete, prefersReducedMotion]);

  useEffect(() => {
    if (introComplete || phase !== "finale") return;
    const doneTimer = window.setTimeout(() => {
      onIntroComplete();
    }, 720);
    return () => window.clearTimeout(doneTimer);
  }, [introComplete, onIntroComplete, phase]);

  const orbScale = 0.55 + (progress / 100) * 1.25;

  return (
    <section
      aria-label="Shark Edge Intro"
      className="studio-floor-grid relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#F2F0EB] text-[#111111] select-none md:h-screen md:min-h-screen"
    >
      {/* Subtle Studio Radial Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,#F2F0EB_100%)]"
      />

      {/* Vibrant Sport Red Glowing Orb */}
      {!introComplete ? (
        <motion.div
          aria-hidden="true"
          animate={
            phase === "finale"
              ? { scale: 16, opacity: [0.85, 1, 0] }
              : { scale: orbScale, opacity: 0.32 + (progress / 100) * 0.48 }
          }
          transition={
            phase === "finale"
              ? { duration: 0.72, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0.08, ease: "linear" }
          }
          className="pointer-events-none absolute h-[300px] w-[300px] rounded-full bg-[radial-gradient(circle,rgba(255,59,48,0.75)_0%,rgba(255,59,48,0.22)_44%,transparent_72%)] blur-2xl sm:h-[380px] sm:w-[380px]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.9)_0%,rgba(255,59,48,0.1)_48%,transparent_72%)] blur-3xl sm:h-[680px] sm:w-[680px]"
        />
      )}

      {/* Preloader Content vs Post-Intro Scroll Down Prompt */}
      {!introComplete ? (
        <div className="relative z-10 flex flex-col items-center px-6 text-center">
          <motion.div
            animate={
              phase === "finale"
                ? { scale: 2.8, opacity: 0 }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className={`relative ${
              phase === "counting" ? "animate-intro-glitch" : ""
            }`}
          >
            <h1 className="font-display text-7xl leading-none font-bold tracking-tight text-[#111111] uppercase italic sm:text-9xl md:text-[11rem]">
              SHARK EDGE
            </h1>
            {phase === "counting" ? (
              <span
                aria-hidden="true"
                className="animate-intro-glitch-red pointer-events-none absolute inset-0 font-display text-7xl leading-none font-bold tracking-tight text-[#FF3B30] uppercase italic sm:text-9xl md:text-[11rem]"
              >
                SHARK EDGE
              </span>
            ) : null}
          </motion.div>

          <motion.div
            animate={
              phase === "finale"
                ? { opacity: 0, y: 12 }
                : { opacity: 1, y: 0 }
            }
            transition={{ duration: 0.25 }}
            className="mt-8 flex w-60 flex-col items-center gap-3 sm:w-80"
          >
            <div className="flex w-full items-center justify-between font-mono text-xs tracking-[0.26em] text-[#6B6B6B] uppercase">
              <span>Editorial Drop &apos;26</span>
              <span className="font-bold text-[#FF3B30] tabular-nums">
                {progress}%
              </span>
            </div>

            <div className="h-[2px] w-full overflow-hidden rounded-full bg-black/10">
              <div
                style={{ width: `${progress}%` }}
                className="h-full bg-[#FF3B30] shadow-[0_0_12px_rgba(255,59,48,0.55)] transition-[width] duration-75"
              />
            </div>
          </motion.div>
        </div>
      ) : (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center px-6 text-center"
        >
          <p className="font-mono text-xs font-bold tracking-[0.38em] text-[#FF3B30] uppercase">
            Studio Archive &apos;26
          </p>
          <h1 className="mt-4 font-display text-7xl leading-[0.88] font-bold tracking-tight text-[#111111] uppercase italic sm:text-9xl md:text-[10.5rem]">
            SHARK <span className="text-[#FF3B30]">EDGE</span>
          </h1>
          <p className="mt-5 max-w-md text-sm tracking-wide text-[#6B6B6B] sm:text-base">
            Multi-brand editorial sportswear. Scroll down to enter the 3D
            Runway Showroom.
          </p>

          <button
            type="button"
            onClick={onEnterClick}
            className="mt-8 inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-full bg-[#FF3B30] px-8 py-3.5 font-mono text-xs font-bold tracking-[0.24em] text-white uppercase shadow-[0_14px_32px_rgba(255,59,48,0.28)] transition-all hover:scale-[1.02] hover:bg-[#e33227] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
          >
            <span>Scroll Down to Enter</span>
            <ArrowDown
              className="h-4 w-4 motion-safe:animate-bounce"
              aria-hidden="true"
            />
          </button>
        </motion.div>
      )}
    </section>
  );
}
