"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useProductStore } from "@/lib/useProductStore";

interface SearchPaletteModalProps {
  open: boolean;
  onClose: () => void;
}

function SearchPaletteInner({ onClose }: { onClose: () => void }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const router = useRouter();
  const products = useProductStore((state) => state.products);
  const [query, setQuery] = useState("");

  useBodyScrollLock(true);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return products.slice(0, 6);
    }
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(trimmed) ||
        product.brand.toLowerCase().includes(trimmed) ||
        product.category.toLowerCase().includes(trimmed),
    );
  }, [products, query]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Search Shark Edge catalog"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-16 pb-8 md:bg-black/55 md:backdrop-blur-sm sm:pt-24"
    >
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -16, scale: 0.97 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -12, scale: 0.97 }
        }
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-h-[78dvh] w-full max-w-2xl touch-none flex-col overflow-hidden overscroll-contain rounded-3xl border border-black/15 bg-white text-[#111111] shadow-2xl"
      >
        {/* Search Input Header */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (results.length > 0) {
              onClose();
              router.push(`/product/${results[0].id}`);
            }
          }}
          className="flex items-center gap-3 border-b border-black/10 px-5 py-4"
        >
          <Search className="h-5 w-5 shrink-0 text-[#FF5A1F]" aria-hidden="true" />
          <label htmlFor="command-palette-search" className="sr-only">
            Search products by name or brand
          </label>
          <input
            id="command-palette-search"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search jackets, hoodies, Gymshark, Adidas..."
            className="w-full bg-transparent text-base text-[#111111] placeholder:text-[#6B6B6B]/75 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search palette"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-[#F2F0EB] text-[#111111] transition-colors hover:bg-[#FF5A1F] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {/* Search Results */}
        <div className="flex-1 touch-pan-y overflow-y-auto overscroll-contain p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between px-1">
            <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#6B6B6B] uppercase">
              {query.trim()
                ? `${results.length} matching ${results.length === 1 ? "piece" : "pieces"}`
                : "Featured Studio Pieces"}
            </p>
            <span className="font-mono text-[10px] text-[#6B6B6B]">
              ESC to close
            </span>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-black/10 bg-[#F2F0EB]/60 p-8 text-center">
              <p className="font-display text-2xl font-bold uppercase italic">
                No Matching Products
              </p>
              <p className="mt-1.5 text-xs text-[#6B6B6B]">
                Try searching for &ldquo;Jacket&rdquo;, &ldquo;Adidas&rdquo;,
                &ldquo;Gymshark&rdquo;, or &ldquo;Shark Edge&rdquo;.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {results.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/product/${product.id}`}
                    onClick={onClose}
                    className="group flex items-center gap-4 rounded-2xl border border-black/8 bg-[#F2F0EB]/45 p-3 transition-colors hover:border-[#FF5A1F]/40 hover:bg-[#F2F0EB]"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        unoptimized={product.image.startsWith("data:")}
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#6B6B6B] uppercase">
                          {product.brand}
                        </span>
                        {product.isLimitedEdition ? (
                          <span className="rounded-full bg-[#FF5A1F]/12 px-2 py-0.5 font-mono text-[9px] font-bold text-[#FF5A1F] uppercase">
                            Limited
                          </span>
                        ) : null}
                        {product.stock === 0 ? (
                          <span className="rounded-full bg-[#111111] px-2 py-0.5 font-mono text-[9px] font-bold text-white uppercase">
                            Sold Out
                          </span>
                        ) : null}
                      </div>
                      <p className="truncate font-display text-lg font-bold text-[#111111] uppercase italic group-hover:text-[#FF5A1F]">
                        {product.name}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-[#111111]">
                        {product.priceFormatted}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[#6B6B6B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#FF5A1F]"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function SearchPaletteModal({
  open,
  onClose,
}: SearchPaletteModalProps) {
  return (
    <AnimatePresence>
      {open ? <SearchPaletteInner onClose={onClose} /> : null}
    </AnimatePresence>
  );
}
