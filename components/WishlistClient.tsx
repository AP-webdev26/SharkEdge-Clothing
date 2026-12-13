"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import type { Product, ProductSize } from "@/lib/products";
import { useCartStore } from "@/lib/store";
import { useProductStore } from "@/lib/useProductStore";

function getDefaultAvailableSize(product: Product): ProductSize {
  return (
    product.sizes.find((s) => !product.outOfStockSizes?.includes(s)) ??
    product.sizes[0] ??
    "M"
  );
}

export default function WishlistClient() {
  const products = useProductStore((state) => state.products);
  const wishlistIds = useCartStore((state) => state.wishlist);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const wishlistedProducts = products.filter((product) =>
    wishlistIds.includes(product.id),
  );

  function handleMoveToCart(product: Product) {
    if (product.stock <= 0) return;
    addItem(product, getDefaultAvailableSize(product), 1);
    toggleWishlist(product.id);
    openCart();
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-12">
      <div className="flex flex-col gap-4 border-b border-black/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF5A1F] uppercase">
            Saved Studio Kit
          </p>
          <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
            Your Wishlist
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B6B6B]">
            Curate your favorite Shark Edge pieces and move them straight to
            your bag whenever you&apos;re ready to lock your order.
          </p>
        </div>

        <p className="font-mono text-xs font-semibold tracking-widest text-[#6B6B6B] uppercase tabular-nums">
          {wishlistedProducts.length}{" "}
          {wishlistedProducts.length === 1 ? "Saved Item" : "Saved Items"}
        </p>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="mt-10 flex min-h-[340px] flex-col items-center justify-center rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF5A1F]/12 text-[#FF5A1F]">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold uppercase italic">
            Your Wishlist Is Empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#6B6B6B]">
            Tap the heart icon on any item in the Shop Collection or Product
            page to save it here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="inline-flex min-h-11 items-center rounded-full bg-[#FF5A1F] px-7 py-2.5 font-mono text-xs font-bold tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#e54b12]"
            >
              Browse Shop
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full border border-black/15 bg-white px-7 py-2.5 font-mono text-xs font-bold tracking-[0.22em] text-[#111111] uppercase transition-colors hover:border-[#111111]"
            >
              3D Runway
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlistedProducts.map((product) => {
            const isSoldOut = product.stock <= 0;
            const hasDiscount =
              Boolean(product.discountPercent) &&
              product.originalPrice > product.price;

            return (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-shadow hover:shadow-lg"
              >
                <Link
                  href={`/product/${product.id}`}
                  className="group relative block aspect-[4/5] w-full overflow-hidden bg-[#ECEBE7] p-6"
                >
                  <div className="absolute top-3.5 left-3.5 z-10 flex flex-wrap gap-1.5">
                    {isSoldOut ? (
                      <span className="rounded-md bg-[#111111] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                        SOLD OUT
                      </span>
                    ) : null}
                    {product.isNew && !isSoldOut ? (
                      <span className="rounded-md bg-[#111111] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                        NEW
                      </span>
                    ) : null}
                    {hasDiscount ? (
                      <span className="rounded-md bg-[#FF5A1F] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                        -{product.discountPercent}%
                      </span>
                    ) : null}
                  </div>

                  <div className="relative h-full w-full">
                    <Image
                      src={product.image}
                      alt={`${product.brand} ${product.name}`}
                      fill
                      unoptimized={product.image.startsWith("data:")}
                      sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 25vw"
                      className={`object-contain transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105 ${
                        isSoldOut ? "opacity-55 grayscale-[40%]" : ""
                      }`}
                    />
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#6B6B6B] uppercase">
                      {product.brand} · {product.category}
                    </p>
                    <h2 className="mt-1 font-display text-2xl leading-tight font-bold uppercase italic">
                      <Link
                        href={`/product/${product.id}`}
                        className="transition-colors hover:text-[#FF5A1F]"
                      >
                        {product.name}
                      </Link>
                    </h2>

                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-mono text-base font-bold text-[#111111]">
                        {product.priceFormatted}
                      </span>
                      {hasDiscount ? (
                        <s className="font-mono text-xs text-[#6B6B6B]">
                          ₹{product.originalPrice.toLocaleString("en-IN")}
                        </s>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-black/10 pt-3">
                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => handleMoveToCart(product)}
                      className={`inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-bold tracking-[0.18em] text-white uppercase transition-all ${
                        isSoldOut
                          ? "cursor-not-allowed bg-[#111111]/40"
                          : "cursor-pointer bg-[#111111] active:scale-95 active:bg-[#FF5A1F] [@media(hover:hover)]:hover:bg-[#FF5A1F]"
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isSoldOut ? "Sold Out" : "Move to Cart"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className="inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-black/12 bg-[#F2F0EB]/60 px-3 py-1.5 font-mono text-[11px] font-bold tracking-wider text-[#6B6B6B] uppercase transition-colors hover:border-[#FF3B30] hover:text-[#FF3B30]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
