"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, Heart, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import QuickViewModal from "@/components/QuickViewModal";
import {
  ALL_PRODUCT_SIZES,
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
  type ProductSize,
} from "@/lib/products";
import { useCartStore } from "@/lib/store";
import { useProductStore } from "@/lib/useProductStore";

type SortOption = "newest" | "price-asc" | "price-desc" | "discount";

const MIN_PRICE = 500;
const BASE_MAX_PRICE = 2500;

function getDefaultQuickAddSize(product: Product): ProductSize {
  const firstAvailable = product.sizes.find(
    (size) => !product.outOfStockSizes?.includes(size),
  );
  return firstAvailable ?? product.sizes[0] ?? "M";
}

export default function ShopClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const filterParam = searchParams.get("filter");
  const isLimitedParam = filterParam === "limited";

  const products = useProductStore((state) => state.products);
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const wishlist = useCartStore((state) => state.wishlist);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);

  const dynamicMaxPrice = useMemo(() => {
    const highest = products.reduce(
      (max, p) => (p.price > max ? p.price : max),
      BASE_MAX_PRICE,
    );
    return Math.ceil(highest / 100) * 100;
  }, [products]);

  const [selectedCategories, setSelectedCategories] = useState<
    ProductCategory[]
  >([]);
  const [maxPriceLimit, setMaxPriceLimit] = useState<number | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<ProductSize[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );
  const limitedOnly = isLimitedParam;
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const effectiveMaxPrice =
    maxPriceLimit !== null && maxPriceLimit < dynamicMaxPrice
      ? maxPriceLimit
      : dynamicMaxPrice;

  const filteredProducts = useMemo(() => {
    const matching = products.filter((product) => {
      if (limitedOnly && !product.isLimitedEdition) return false;

      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }

      if (product.price > effectiveMaxPrice) return false;

      if (selectedSizes.length > 0) {
        const matchesAvailableSize = selectedSizes.some(
          (size) =>
            product.sizes.includes(size) &&
            !product.outOfStockSizes?.includes(size),
        );
        if (!matchesAvailableSize) return false;
      }

      return true;
    });

    const sorted = [...matching];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount") {
      sorted.sort(
        (a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0),
      );
    } else {
      // Newest: items marked isNew first, then highest ID descending
      sorted.sort((a, b) => {
        const newDiff = Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
        return newDiff !== 0 ? newDiff : b.id - a.id;
      });
    }
    return sorted;
  }, [
    effectiveMaxPrice,
    limitedOnly,
    products,
    selectedCategories,
    selectedSizes,
    sortBy,
  ]);

  const activeFilterCount =
    selectedCategories.length +
    selectedSizes.length +
    (effectiveMaxPrice < dynamicMaxPrice ? 1 : 0) +
    (limitedOnly ? 1 : 0);

  function toggleCategory(category: ProductCategory) {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    );
  }

  function toggleSize(size: ProductSize) {
    setSelectedSizes((prev) =>
      prev.includes(size)
        ? prev.filter((item) => item !== size)
        : [...prev, size],
    );
  }

  function handleLimitedToggle(checked: boolean) {
    if (checked) {
      router.replace("/shop?filter=limited", { scroll: false });
    } else {
      router.replace("/shop", { scroll: false });
    }
  }

  function clearAllFilters() {
    setSelectedCategories([]);
    setSelectedSizes([]);
    setMaxPriceLimit(null);
    if (isLimitedParam) {
      router.replace("/shop", { scroll: false });
    }
  }

  function handleQuickAdd(product: Product) {
    if (product.stock <= 0) return;
    const size = getDefaultQuickAddSize(product);
    addItem(product, size, 1);
    openCart();
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-12">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b border-black/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
            {limitedOnly ? "Limited Archive '26" : "All Collection"}
          </p>
          <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
            {limitedOnly ? "Limited Drops" : "Shop Collection"}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B6B6B]">
            Performance silhouettes engineered for studio sessions and urban
            transit. Transparent studio cuts, numbered drops, and multi-brand
            archives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 font-mono text-xs font-semibold tracking-widest uppercase shadow-sm lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="shop-sort-select"
              className="font-mono text-[11px] font-bold tracking-widest text-[#6B6B6B] uppercase"
            >
              Sort by
            </label>
            <select
              id="shop-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-10 cursor-pointer rounded-full border border-black/15 bg-white px-4 py-2 font-mono text-xs font-semibold text-[#111111] shadow-sm focus:border-[#FF5A1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
            </select>
          </div>

          <p className="font-mono text-xs font-semibold tracking-widest text-[#6B6B6B] uppercase tabular-nums">
            Showing {filteredProducts.length} of {products.length}
          </p>
        </div>
      </div>

      {/* Two-column layout: Left Sidebar + Right Product Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[270px_minmax(0,1fr)] lg:items-start">
        {/* Left Sidebar Filters */}
        <aside
          aria-label="Product filters"
          className={`${
            mobileFiltersOpen ? "block" : "hidden"
          } rounded-2xl border border-black/10 bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:block`}
        >
          <div className="flex items-center justify-between border-b border-black/10 pb-4">
            <h2 className="font-display text-xl font-bold tracking-wide uppercase italic">
              Filters
            </h2>
            <div className="flex items-center gap-2">
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="cursor-pointer font-mono text-[11px] font-bold tracking-widest text-[#FF3B30] uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
                >
                  Clear All
                </button>
              ) : (
                <span className="font-mono text-[11px] text-[#6B6B6B] uppercase">
                  All Active
                </span>
              )}
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F0EB] text-[#111111] lg:hidden"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-7">
            {/* Drop Type */}
            <div>
              <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.22em] text-[#111111] uppercase">
                Edition
              </p>
              <label
                htmlFor="filter-limited-only"
                className="flex cursor-pointer items-center gap-3 text-sm font-medium text-[#111111]"
              >
                <input
                  id="filter-limited-only"
                  type="checkbox"
                  checked={limitedOnly}
                  onChange={(e) => handleLimitedToggle(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-black/20 accent-[#FF3B30]"
                />
                <span>Limited Drops Only</span>
              </label>
            </div>

            {/* Category Checkboxes */}
            <fieldset>
              <legend className="mb-3 font-mono text-[11px] font-bold tracking-[0.22em] text-[#111111] uppercase">
                Category
              </legend>
              <div className="flex flex-col gap-2.5">
                {PRODUCT_CATEGORIES.map((category) => {
                  const checkboxId = `filter-cat-${category.toLowerCase()}`;
                  const checked = selectedCategories.includes(category);
                  return (
                    <label
                      key={category}
                      htmlFor={checkboxId}
                      className="flex cursor-pointer items-center justify-between text-sm font-medium text-[#111111]"
                    >
                      <span className="flex items-center gap-3">
                        <input
                          id={checkboxId}
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(category)}
                          className="h-4 w-4 cursor-pointer rounded border-black/20 accent-[#FF3B30]"
                        />
                        <span>{category}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#6B6B6B]">
                        {
                          products.filter((p) => p.category === category)
                            .length
                        }
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Price Range Slider */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <label
                  htmlFor="filter-price-range"
                  className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#111111] uppercase"
                >
                  Max Price
                </label>
                <span className="font-mono text-xs font-bold text-[#111111] tabular-nums">
                  ₹{effectiveMaxPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <input
                id="filter-price-range"
                type="range"
                min={MIN_PRICE}
                max={dynamicMaxPrice}
                step={50}
                value={effectiveMaxPrice}
                onChange={(e) => setMaxPriceLimit(Number(e.target.value))}
                className="w-full cursor-pointer accent-[#FF3B30]"
              />
              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[#6B6B6B]">
                <span>₹{MIN_PRICE.toLocaleString("en-IN")}</span>
                <span>₹{dynamicMaxPrice.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.22em] text-[#111111] uppercase">
                Size
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_PRODUCT_SIZES.map((size) => {
                  const active = selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSize(size)}
                      className={`min-h-9 min-w-[2.75rem] cursor-pointer rounded-lg border px-2.5 font-mono text-xs font-bold tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30] ${
                        active
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-black/15 bg-[#F2F0EB]/60 text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={clearAllFilters}
              disabled={activeFilterCount === 0}
              className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-black/15 bg-[#F2F0EB]/70 px-4 py-2 font-mono text-xs font-bold tracking-widest text-[#111111] uppercase transition-colors hover:border-[#FF3B30] hover:text-[#FF3B30] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* Right Content: Product Grid */}
        <section aria-label="Product catalog grid">
          {filteredProducts.length === 0 ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-black/10 bg-white p-8 text-center shadow-sm">
              <p className="font-display text-3xl font-bold uppercase italic">
                No Matching Pieces
              </p>
              <p className="mt-2 max-w-sm text-sm text-[#6B6B6B]">
                Try widening your price ceiling or clearing size and category
                filters to see more Shark Edge looks.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 inline-flex min-h-10 cursor-pointer items-center rounded-full bg-[#FF3B30] px-6 py-2.5 font-mono text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-[#e33227]"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => {
                const isSoldOut = product.stock <= 0;
                const isWishlisted = wishlist.includes(product.id);
                const hasDiscount =
                  Boolean(product.discountPercent) &&
                  product.originalPrice > product.price;

                return (
                  <article
                    key={product.id}
                    className="product-card group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-300 active:scale-[0.99] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-lg"
                  >
                    {/* Image Stage */}
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECEBE7] p-6">
                      {/* Top-left Badges */}
                      <div className="pointer-events-none absolute top-3.5 left-3.5 z-20 flex flex-wrap gap-1.5">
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
                          <span className="rounded-md bg-[#FF3B30] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                            -{product.discountPercent}%
                          </span>
                        ) : null}
                      </div>

                      {/* Top-right Action Stack: Wishlist & Quick View */}
                      <div className="absolute top-3.5 right-3.5 z-20 flex flex-col gap-2">
                        <button
                          type="button"
                          aria-pressed={isWishlisted}
                          aria-label={
                            isWishlisted
                              ? `Remove ${product.name} from wishlist`
                              : `Add ${product.name} to wishlist`
                          }
                          onClick={() => toggleWishlist(product.id)}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#111111] shadow-sm transition-transform active:scale-95 [@media(hover:hover)]:hover:border-[#FF3B30] [@media(hover:hover)]:hover:text-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
                        >
                          <Heart
                            className={`h-4 w-4 transition-colors ${
                              isWishlisted
                                ? "fill-[#FF3B30] text-[#FF3B30]"
                                : "text-[#111111]"
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        <button
                          type="button"
                          aria-label={`Quick view ${product.name}`}
                          onClick={() => setQuickViewProduct(product)}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#111111] shadow-sm transition-all duration-200 active:scale-95 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:hover:border-[#FF5A1F] [@media(hover:hover)]:hover:text-[#FF5A1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Product PNG with hover zoom on pointer devices only */}
                      <div className="relative h-full w-full">
                        <Image
                          src={product.image}
                          alt={`${product.brand} ${product.name}`}
                          fill
                          unoptimized={product.image.startsWith("data:")}
                          sizes="(max-width: 639px) 90vw, (max-width: 1279px) 45vw, 30vw"
                          className={`object-contain transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:scale-105 ${
                            isSoldOut ? "opacity-55 grayscale-[40%]" : ""
                          }`}
                        />
                      </div>

                      {/* Quick Add Button (tap-ready on mobile, slide-up on pointer hover) */}
                      <div className="absolute inset-x-3.5 bottom-3.5 z-20 transition-all duration-250 ease-out [@media(hover:hover)]:pointer-events-none [@media(hover:hover)]:translate-y-4 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:pointer-events-auto [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:pointer-events-auto [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
                        <button
                          type="button"
                          disabled={isSoldOut}
                          onClick={() => handleQuickAdd(product)}
                          className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase shadow-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                            isSoldOut
                              ? "cursor-not-allowed bg-[#111111]/75"
                              : "cursor-pointer bg-[#111111] active:scale-95 active:bg-[#FF3B30] [@media(hover:hover)]:hover:bg-[#FF3B30]"
                          }`}
                        >
                          <ShoppingBag
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>
                            {isSoldOut
                              ? "Sold Out"
                              : `Quick Add (${getDefaultQuickAddSize(product)})`}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="flex flex-1 flex-col justify-between gap-2 p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#6B6B6B] uppercase">
                            {product.brand}
                          </p>
                          <span className="font-mono text-[10px] tracking-wider text-[#6B6B6B] uppercase">
                            {product.category}
                          </span>
                        </div>

                        <h2 className="mt-1 font-display text-2xl leading-tight font-bold tracking-tight text-[#111111] uppercase italic">
                          <Link
                            href={`/product/${product.id}`}
                            className="card-link transition-colors [@media(hover:hover)]:group-hover:text-[#FF3B30]"
                          >
                            {product.name}
                          </Link>
                        </h2>
                      </div>

                      <div className="mt-2 flex items-baseline gap-2.5 border-t border-black/10 pt-3">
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
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  );
}
