"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { useProductStore } from "@/lib/useProductStore";
import { useRecentlyViewedStore } from "@/lib/useRecentlyViewedStore";

interface RecentlyViewedSectionProps {
  className?: string;
}

export default function RecentlyViewedSection({
  className = "",
}: RecentlyViewedSectionProps) {
  const viewedIds = useRecentlyViewedStore((state) => state.viewedIds);
  const products = useProductStore((state) => state.products);

  const recentProducts = viewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((item): item is Product => Boolean(item));

  if (recentProducts.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className={`border-t border-black/10 bg-[#F2F0EB] py-12 text-[#111111] ${className}`}
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.28em] text-[#FF5A1F] uppercase">
              Your Archive Trail
            </p>
            <h2
              id="recently-viewed-heading"
              className="mt-1 font-display text-3xl font-bold tracking-tight uppercase italic sm:text-4xl"
            >
              Recently Viewed
            </h2>
          </div>

          <Link
            href="/shop"
            className="font-mono text-xs font-bold tracking-widest text-[#6B6B6B] uppercase underline-offset-4 hover:text-[#FF5A1F] hover:underline"
          >
            View All Shop →
          </Link>
        </div>

        <div className="mt-6 flex gap-5 overflow-x-auto overscroll-x-contain pb-3">
          {recentProducts.map((product) => (
            <Link
              key={product.id}
              href={`/product/${product.id}`}
              className="group flex w-56 shrink-0 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-200 active:scale-[0.98] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-md"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-[#ECEBE7] p-5">
                {product.stock === 0 ? (
                  <span className="absolute top-3 left-3 z-10 rounded-md bg-[#111111] px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-white uppercase">
                    SOLD OUT
                  </span>
                ) : product.isLimitedEdition ? (
                  <span className="absolute top-3 left-3 z-10 rounded-md bg-[#FF5A1F] px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-white uppercase">
                    Limited
                  </span>
                ) : null}

                <div className="relative h-full w-full">
                  <Image
                    src={product.image}
                    alt={`${product.brand} ${product.name}`}
                    fill
                    unoptimized={product.image.startsWith("data:")}
                    sizes="224px"
                    className={`object-contain transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105 ${
                      product.stock === 0 ? "opacity-55 grayscale-[40%]" : ""
                    }`}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-1.5 p-4">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#6B6B6B] uppercase">
                    {product.brand}
                  </p>
                  <h3 className="mt-0.5 line-clamp-1 font-display text-lg font-bold text-[#111111] uppercase italic group-hover:text-[#FF5A1F]">
                    {product.name}
                  </h3>
                </div>
                <p className="font-mono text-sm font-bold text-[#111111]">
                  {product.priceFormatted}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
