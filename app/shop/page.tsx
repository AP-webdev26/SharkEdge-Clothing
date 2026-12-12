import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ShopClient from "@/components/ShopClient";

function ShopGridFallback() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-12">
      <div className="border-b border-black/10 pb-8">
        <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
          All Collection
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
          Shop Collection
        </h1>
      </div>
      <p className="mt-8 font-mono text-xs tracking-widest text-[#6B6B6B] uppercase">
        Loading collection...
      </p>
    </main>
  );
}

export default function ShopPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F2F0EB] text-[#111111]">
      <Navbar className="sticky top-0 z-40" />
      <div className="flex-1">
        <Suspense fallback={<ShopGridFallback />}>
          <ShopClient />
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}
