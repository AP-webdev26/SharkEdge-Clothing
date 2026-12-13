import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers, Shield, Zap } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

const PILLARS = [
  {
    number: "01",
    title: "Architectural Weight",
    description:
      "Every hoodie, shell, and tee starts with heavyweight 280gsm–460gsm textiles engineered to hold clean silhouette geometry from warm-up to late-night transit.",
    icon: Layers,
  },
  {
    number: "02",
    title: "Kinetic Mobility",
    description:
      "Articulated raglan seams, four-way stretch weaves, and laser-vented panels ensure zero restriction whether on the track or navigating dense city blocks.",
    icon: Zap,
  },
  {
    number: "03",
    title: "Numbered Drop Scarcity",
    description:
      "Our Limited Edition releases are produced in tight studio runs—never restocked on autopilot—keeping every archive silhouette collectible.",
    icon: Shield,
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F2F0EB] text-[#111111]">
      <Navbar className="sticky top-0 z-40" />

      <main className="flex-1">
        {/* Hero Editorial Block */}
        <section className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:py-20">
          <p className="font-mono text-xs font-bold tracking-[0.32em] text-[#FF5A1F] uppercase">
            Studio Manifesto · Est. 2026
          </p>
          <h1 className="mt-4 max-w-5xl font-display text-5xl leading-[0.9] font-bold tracking-tight uppercase italic sm:text-7xl lg:text-[5.5rem]">
            Shark Edge — The Fusion of{" "}
            <span className="text-[#FF5A1F]">Streetwear</span> and Performance.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#6B6B6B] sm:text-lg">
            Born between Mumbai&apos;s coastal training tracks and late-night
            design studios, Shark Edge bridges technical athletic gear with
            sharp editorial outerwear. We build garments that move at full
            intensity without sacrificing silhouette.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FF5A1F] px-8 py-3 font-mono text-xs font-bold tracking-[0.22em] text-white uppercase shadow-[0_12px_28px_rgba(255,90,31,0.28)] transition-colors hover:bg-[#e54b12]"
            >
              <span>Explore Collection</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/shop?filter=limited"
              className="inline-flex min-h-12 items-center rounded-full border border-black/15 bg-white px-7 py-3 font-mono text-xs font-bold tracking-[0.22em] text-[#111111] uppercase transition-colors hover:border-[#111111]"
            >
              View Limited Drops
            </Link>
          </div>
        </section>

        {/* Editorial Lookbook Grid */}
        <section
          aria-label="Studio archive imagery"
          className="mx-auto max-w-7xl px-6 pb-16 sm:px-8"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-[#ECEBE7] p-8 md:col-span-7">
              <p className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#6B6B6B] uppercase">
                Look 01 · Outer Shell
              </p>
              <div className="relative mx-auto mt-4 aspect-[4/3] max-w-md">
                <Image
                  src="/images/Chelsea Jacket.png"
                  alt="Shark Edge Chelsea Crest Track Jacket"
                  fill
                  sizes="(max-width: 767px) 90vw, 45vw"
                  className="object-contain md:drop-shadow-[0_28px_36px_rgba(17,17,17,0.18)]"
                />
              </div>
              <p className="mt-4 font-display text-2xl font-bold uppercase italic">
                Engineered for Studio-to-Street Transition
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:col-span-5">
              <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-black/10 bg-[#111111] p-7 text-white">
                <p className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF5A1F] uppercase">
                  Archive Drop &apos;26
                </p>
                <div className="relative mx-auto my-4 h-44 w-44">
                  <Image
                    src="/images/White shark jacket.png"
                    alt="Arctic Shark Windbreaker"
                    fill
                    sizes="176px"
                    className="object-contain"
                  />
                </div>
                <p className="font-display text-2xl font-bold uppercase italic">
                  15 Curated Silhouettes · Multi-Brand Lab
                </p>
              </div>

              <div className="rounded-3xl border border-black/10 bg-white p-7 shadow-sm">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="font-display text-4xl font-bold text-[#111111] italic">
                      460
                    </p>
                    <p className="mt-1 font-mono text-[10px] font-bold tracking-widest text-[#6B6B6B] uppercase">
                      Max GSM
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-4xl font-bold text-[#FF5A1F] italic">
                      6
                    </p>
                    <p className="mt-1 font-mono text-[10px] font-bold tracking-widest text-[#6B6B6B] uppercase">
                      Limited Drops
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-4xl font-bold text-[#111111] italic">
                      24H
                    </p>
                    <p className="mt-1 font-mono text-[10px] font-bold tracking-widest text-[#6B6B6B] uppercase">
                      Dispatch
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Pillars */}
        <section
          aria-labelledby="pillars-heading"
          className="border-t border-black/10 bg-white py-16"
        >
          <div className="mx-auto max-w-7xl px-6 sm:px-8">
            <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF5A1F] uppercase">
              Design Standards
            </p>
            <h2
              id="pillars-heading"
              className="mt-2 font-display text-4xl font-bold uppercase italic sm:text-5xl"
            >
              Built With Purpose
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.number}
                    className="flex flex-col justify-between rounded-3xl border border-black/10 bg-[#F2F0EB]/65 p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#FF5A1F]">
                          {pillar.number}
                        </span>
                        <Icon
                          className="h-5 w-5 text-[#111111]"
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="mt-6 font-display text-2xl font-bold uppercase italic">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
                        {pillar.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
