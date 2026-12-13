"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  ThumbsUp,
} from "lucide-react";
import RecentlyViewedSection from "@/components/RecentlyViewedSection";
import type { Product, ProductSize } from "@/lib/products";
import { useCartStore } from "@/lib/store";
import { useProductStore } from "@/lib/useProductStore";
import { useRecentlyViewedStore } from "@/lib/useRecentlyViewedStore";

const DETAIL_SIZES: ProductSize[] = ["S", "M", "L", "XL"];

const RATING_BREAKDOWN = [
  { stars: 5, percent: 86, count: 110 },
  { stars: 4, percent: 10, count: 13 },
  { stars: 3, percent: 3, count: 4 },
  { stars: 2, percent: 1, count: 1 },
  { stars: 1, percent: 0, count: 0 },
];

const REVIEW_GALLERY = [
  {
    id: "gal-1",
    image: "/images/Chelsea Jacket.png",
    handle: "@arjun.fit",
    caption: "Clean silhouette on morning track drills",
    size: "L",
  },
  {
    id: "gal-2",
    image: "/images/Red Jacket.png",
    handle: "@meera.studio",
    caption: "Crisp crimson finish stands out in studio",
    size: "M",
  },
  {
    id: "gal-3",
    image: "/images/Spiderman Tee.png",
    handle: "@kabir.run",
    caption: "Breathable compression through intervals",
    size: "L",
  },
  {
    id: "gal-4",
    image: "/images/White shark jacket.png",
    handle: "@tara.lifts",
    caption: "Structured white shell holds its shape",
    size: "S",
  },
  {
    id: "gal-5",
    image: "/images/YellowandwhiteJacket.png",
    handle: "@devon.k",
    caption: "Contrast paneling looks sharp after dark",
    size: "XL",
  },
];

const MOCK_REVIEWS = [
  {
    id: "rev-1",
    author: "Arjun Malhotra",
    initials: "AM",
    verified: true,
    size: "L",
    rating: 5,
    date: "2 days ago",
    title: "Unreal structure and heavyweight feel",
    body: "The fabric weight immediately stands out compared to standard sportswear. Articulated seams give plenty of room across the shoulders without losing the boxy editorial line.",
    helpfulCount: 24,
  },
  {
    id: "rev-2",
    author: "Meera Nair",
    initials: "MN",
    verified: true,
    size: "M",
    rating: 5,
    date: "1 week ago",
    title: "Studio-to-street staple",
    body: "Wore this straight from a morning conditioning session into meetings. Zero pilling after three washes and the matte hardware looks premium up close.",
    helpfulCount: 16,
  },
  {
    id: "rev-3",
    author: "Rohan Deshmukh",
    initials: "RD",
    verified: true,
    size: "XL",
    rating: 4,
    date: "2 weeks ago",
    title: "Slightly oversized, true editorial fit",
    body: "If you prefer a closer athletic cut, size down one. Otherwise stick to your regular size for the intended runway drape.",
    helpfulCount: 9,
  },
];

interface ProductDetailClientProps {
  productId: number;
  fallbackProduct?: Product;
}

export default function ProductDetailClient({
  productId,
  fallbackProduct,
}: ProductDetailClientProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const storeProduct = useProductStore((state) =>
    state.products.find((item) => item.id === productId),
  );
  const hasHydrated = useProductStore((state) => state.hasHydrated);
  const product = storeProduct ?? (hasHydrated ? undefined : fallbackProduct);
  const addViewedProduct = useRecentlyViewedStore(
    (state) => state.addViewedProduct,
  );

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const wishlist = useCartStore((state) => state.wishlist);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);

  const [selectedSize, setSelectedSize] = useState<ProductSize>("M");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>({});

  const magneticRef = useRef<HTMLButtonElement>(null);
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const smoothMagX = useSpring(magX, { stiffness: 220, damping: 16 });
  const smoothMagY = useSpring(magY, { stiffness: 220, damping: 16 });

  useEffect(() => {
    if (product?.id) {
      addViewedProduct(product.id);
    }
  }, [addViewedProduct, product?.id]);

  if (!product) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-16 text-center sm:px-8">
        <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
          Catalog Archive
        </p>
        <h1 className="mt-2 font-display text-5xl font-bold uppercase italic">
          Product Not Found
        </h1>
        <p className="mt-3 text-sm text-[#6B6B6B]">
          This item may have been removed or is no longer in the catalog.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#111111] px-7 py-2.5 font-mono text-xs font-bold tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#FF3B30]"
        >
          Back to Shop
        </Link>
      </main>
    );
  }

  const isSoldOut = product.stock <= 0;
  const activeSize =
    !isSoldOut && product.outOfStockSizes?.includes(selectedSize)
      ? (DETAIL_SIZES.find((s) => !product.outOfStockSizes?.includes(s)) ??
        selectedSize)
      : selectedSize;

  const allImages = [product.image, ...(product.galleryImages ?? [])].filter(
    Boolean,
  );
  const displayedImage = allImages[selectedImageIndex] ?? product.image;

  const isWishlisted = wishlist.includes(product.id);
  const hasDiscount = product.originalPrice > product.price;
  const maxSelectableQty = Math.max(1, product.stock);

  function handleMagneticMove(event: PointerEvent<HTMLButtonElement>) {
    if (
      isSoldOut ||
      prefersReducedMotion ||
      event.pointerType === "touch" ||
      !window.matchMedia("(hover: hover)").matches ||
      !magneticRef.current
    ) {
      return;
    }
    const rect = magneticRef.current.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    magX.set(Math.max(-14, Math.min(14, offsetX * 0.2)));
    magY.set(Math.max(-10, Math.min(10, offsetY * 0.25)));
  }

  function handleMagneticLeave() {
    magX.set(0);
    magY.set(0);
  }

  function handleAddToCart() {
    if (isSoldOut || !product) return;
    addItem(product, activeSize, quantity);
    openCart();
  }

  function toggleHelpful(reviewId: string) {
    setHelpfulVotes((prev) => ({
      ...prev,
      [reviewId]: !prev[reviewId],
    }));
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-8 sm:px-8 lg:py-12">
      {/* Main Product Two-Column Section */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start lg:gap-14">
        {/* Left: Large Product Image */}
        <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-[#ECEBE7] p-8 shadow-sm sm:p-12">
          <div className="absolute top-5 left-5 z-10 flex flex-wrap gap-2">
            {isSoldOut ? (
              <span className="rounded-md bg-[#111111] px-3 py-1 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase">
                SOLD OUT
              </span>
            ) : null}
            {product.isLimitedEdition ? (
              <span className="rounded-md border border-[#FF3B30]/30 bg-white/95 px-3 py-1 font-mono text-xs font-bold tracking-[0.2em] text-[#FF3B30] uppercase">
                Limited Drop
              </span>
            ) : null}
            {product.discountPercent ? (
              <span className="rounded-md bg-[#FF3B30] px-3 py-1 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase">
                -{product.discountPercent}%
              </span>
            ) : null}
          </div>

          <button
            type="button"
            aria-pressed={isWishlisted}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            onClick={() => toggleWishlist(product.id)}
            className="absolute top-5 right-5 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#111111] shadow-sm transition-colors hover:border-[#FF3B30] hover:text-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
          >
            <Heart
              className={`h-5 w-5 ${
                isWishlisted ? "fill-[#FF3B30] text-[#FF3B30]" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <div className="relative mx-auto aspect-square w-full max-w-[520px]">
            <Image
              src={displayedImage}
              alt={`${product.brand} ${product.name}`}
              fill
              unoptimized={displayedImage.startsWith("data:")}
              priority
              sizes="(max-width: 1023px) 90vw, 45vw"
              className={`object-contain md:drop-shadow-[0_28px_36px_rgba(17,17,17,0.18)] ${
                isSoldOut ? "opacity-55 grayscale-[40%]" : ""
              }`}
            />
          </div>

          {allImages.length > 1 ? (
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {allImages.map((imgSrc, idx) => (
                <button
                  key={`${imgSrc.slice(0, 32)}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  aria-label={`View product image ${idx + 1}`}
                  className={`relative h-16 w-16 cursor-pointer overflow-hidden rounded-xl border bg-white p-1 transition-all ${
                    idx === selectedImageIndex
                      ? "border-[#FF3B30] ring-2 ring-[#FF3B30]/30"
                      : "border-black/10 opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={imgSrc}
                    alt=""
                    fill
                    unoptimized={imgSrc.startsWith("data:")}
                    sizes="64px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right: Product Info & Purchase Controls */}
        <div className="flex flex-col gap-6 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumbs" className="breadcrumb">
            <ol className="font-mono text-xs tracking-wider uppercase">
              <li>
                <Link
                  href="/"
                  className="text-[#6B6B6B] underline-offset-4 hover:text-[#111111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="text-[#6B6B6B] underline-offset-4 hover:text-[#111111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
                >
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  href={`/product/${product.id}`}
                  aria-current="page"
                  className="font-bold text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
                >
                  {product.name}
                </Link>
              </li>
            </ol>
          </nav>

          {/* Brand & Title */}
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.26em] text-[#6B6B6B] uppercase">
              {product.brand}
            </p>
            <h1 className="mt-2 font-display text-4xl leading-[0.94] font-bold tracking-tight text-[#111111] uppercase italic sm:text-5xl">
              {product.name}
            </h1>
          </div>

          {/* Price + Strike-through + Stock */}
          <div className="flex flex-wrap items-center gap-3 border-b border-black/10 pb-5">
            <span className="font-mono text-3xl font-bold text-[#111111]">
              {product.priceFormatted}
            </span>
            {hasDiscount ? (
              <s className="font-mono text-lg text-[#6B6B6B]">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </s>
            ) : null}
            {product.isLimitedEdition && product.stock > 0 ? (
              <span className="ml-auto rounded-full border border-[#FF3B30]/25 bg-[#FF3B30]/10 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#FF3B30] uppercase">
                Only {product.stock} left!
              </span>
            ) : null}
            {isSoldOut ? (
              <span className="ml-auto rounded-full bg-[#111111] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-white uppercase">
                Out of Stock
              </span>
            ) : null}
          </div>

          <p className="text-sm leading-relaxed text-[#6B6B6B]">
            {product.description}
          </p>

          {product.material ? (
            <div className="flex items-center justify-between rounded-xl border border-black/10 bg-[#F2F0EB]/60 px-4 py-2.5 font-mono text-xs">
              <span className="font-bold tracking-wider text-[#6B6B6B] uppercase">
                Material / Fabric
              </span>
              <span className="font-semibold text-[#111111]">
                {product.material}
              </span>
            </div>
          ) : null}

          {/* Size Selector (S, M, L, XL) */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-xs font-bold tracking-[0.22em] text-[#111111] uppercase">
                Select Size
              </span>
              <span className="font-mono text-[11px] text-[#6B6B6B]">
                Category: {product.category}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {DETAIL_SIZES.map((size) => {
                const isSizeOutOfStock =
                  isSoldOut || Boolean(product.outOfStockSizes?.includes(size));
                const isSelected = !isSizeOutOfStock && activeSize === size;

                return (
                  <button
                    key={size}
                    type="button"
                    disabled={isSizeOutOfStock}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSize(size)}
                    className={`min-h-12 rounded-xl border font-mono text-xs font-bold tracking-widest transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30] ${
                      isSizeOutOfStock
                        ? "cursor-not-allowed border-black/10 bg-[#F2F0EB]/50 text-[#6B6B6B]/50 line-through"
                        : isSelected
                          ? "cursor-pointer border-[#111111] bg-[#111111] text-white"
                          : "cursor-pointer border-black/15 bg-[#F2F0EB]/60 text-[#111111] hover:border-[#111111]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector + Add to Cart */}
          <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-stretch">
            <div
              role="group"
              aria-label="Quantity selector"
              className="inline-flex min-h-13 items-center justify-between rounded-xl border border-black/15 bg-[#F2F0EB]/70 px-2 sm:w-40"
            >
              <button
                type="button"
                disabled={isSoldOut || quantity <= 1}
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#111111] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="font-mono text-sm font-bold text-[#111111] tabular-nums">
                {isSoldOut ? 0 : quantity}
              </span>
              <button
                type="button"
                disabled={isSoldOut || quantity >= maxSelectableQty}
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) => Math.min(maxSelectableQty, q + 1))
                }
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#111111] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <motion.button
              ref={magneticRef}
              type="button"
              disabled={isSoldOut}
              style={
                prefersReducedMotion || isSoldOut
                  ? undefined
                  : {
                      x: smoothMagX,
                      y: smoothMagY,
                    }
              }
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
              onClick={handleAddToCart}
              className={`inline-flex min-h-13 flex-1 items-center justify-center gap-3 rounded-xl px-8 py-3.5 text-xs font-bold tracking-[0.24em] text-white uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                isSoldOut
                  ? "cursor-not-allowed bg-[#111111]/35 shadow-none"
                  : "cursor-pointer bg-[#FF3B30] shadow-[0_14px_30px_rgba(255,59,48,0.28)] hover:bg-[#e33227]"
              }`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSoldOut
                  ? "Sold Out"
                  : `Add to Cart — ₹${(product.price * quantity).toLocaleString("en-IN")}`}
              </span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Below the Fold: Customer Reviews Section */}
      <section
        aria-labelledby="reviews-heading"
        className="mt-16 border-t border-black/10 pt-12"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* Rating Summary Card */}
          <div className="rounded-3xl border border-black/10 bg-white p-7 shadow-sm">
            <p className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF3B30] uppercase">
              Verified Reviews
            </p>
            <h2
              id="reviews-heading"
              className="mt-2 font-display text-3xl font-bold uppercase italic"
            >
              Community Rating
            </h2>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-display text-6xl leading-none font-bold tracking-tight text-[#111111]">
                4.9
              </span>
              <span className="font-mono text-lg text-[#6B6B6B]">/ 5</span>
            </div>

            <div
              className="mt-2 flex items-center gap-1 text-[#FF3B30]"
              aria-label="4.9 out of 5 stars"
            >
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="h-4 w-4 fill-[#FF3B30]"
                  aria-hidden="true"
                />
              ))}
              <span className="ml-2 font-mono text-xs text-[#6B6B6B]">
                Based on 128 reviews
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              {RATING_BREAKDOWN.map((row) => (
                <div
                  key={row.stars}
                  className="flex items-center gap-3 font-mono text-xs"
                >
                  <span className="w-8 font-bold text-[#111111]">
                    {row.stars}★
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#ECEBE7]">
                    <div
                      style={{ width: `${row.percent}%` }}
                      className="h-full rounded-full bg-[#FF3B30]"
                    />
                  </div>
                  <span className="w-9 text-right text-[#6B6B6B] tabular-nums">
                    {row.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Reviews With Images + Text Reviews */}
          <div className="flex flex-col gap-8">
            {/* Horizontal Scrollable Gallery: Reviews with Images */}
            <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-2xl font-bold uppercase italic">
                  Reviews with images
                </h3>
                <span className="font-mono text-[11px] tracking-widest text-[#6B6B6B] uppercase">
                  Swipe →
                </span>
              </div>

              <div className="mt-4 flex gap-4 overflow-x-auto overscroll-x-contain pb-2">
                {REVIEW_GALLERY.map((item) => (
                  <figure
                    key={item.id}
                    className="w-44 shrink-0 overflow-hidden rounded-2xl border border-black/10 bg-[#F2F0EB]/60"
                  >
                    <div className="relative aspect-square w-full bg-[#ECEBE7] p-3">
                      <Image
                        src={item.image}
                        alt={`Customer look by ${item.handle}`}
                        fill
                        sizes="176px"
                        className="object-contain p-2"
                      />
                    </div>
                    <figcaption className="p-3">
                      <p className="font-mono text-[11px] font-bold text-[#111111]">
                        {item.handle} · Size {item.size}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-[#6B6B6B]">
                        {item.caption}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            {/* 3 Mock Text Reviews */}
            <div className="flex flex-col gap-4">
              {MOCK_REVIEWS.map((review) => {
                const voted = Boolean(helpfulVotes[review.id]);
                const totalHelpful = review.helpfulCount + (voted ? 1 : 0);

                return (
                  <article
                    key={review.id}
                    className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-7"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          aria-hidden="true"
                          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-bold text-white"
                        >
                          {review.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-[#111111]">
                              {review.author}
                            </p>
                            {review.verified ? (
                              <span className="rounded-full bg-[#F2F0EB] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#6B6B6B] uppercase">
                                Verified Buyer
                              </span>
                            ) : null}
                          </div>
                          <p className="font-mono text-[11px] text-[#6B6B6B]">
                            Size {review.size} · {review.date}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-0.5 text-[#FF3B30]"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-4 w-4 ${
                              idx < review.rating
                                ? "fill-[#FF3B30] text-[#FF3B30]"
                                : "text-black/15"
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-bold tracking-tight uppercase italic">
                      {review.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#6B6B6B]">
                      {review.body}
                    </p>

                    <div className="mt-4 flex items-center justify-end border-t border-black/10 pt-3">
                      <button
                        type="button"
                        aria-pressed={voted}
                        onClick={() => toggleHelpful(review.id)}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30] ${
                          voted
                            ? "border-[#FF3B30] bg-[#FF3B30]/10 text-[#FF3B30]"
                            : "border-black/15 bg-[#F2F0EB]/60 text-[#111111] hover:border-[#111111]"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Helpful ({totalHelpful})</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Recently Viewed Products */}
      <RecentlyViewedSection className="mt-14" />
    </main>
  );
}
