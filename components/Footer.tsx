"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="border-t border-black/15 bg-[#111111] text-[#F2F0EB]">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand + Drop Alert Newsletter */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-block font-display text-3xl font-bold tracking-widest text-white uppercase italic transition-colors hover:text-[#FF5A1F]"
            >
              SHARK EDGE
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
              The fusion of streetwear and performance. Engineered studio
              outerwear, heavyweight fleece, and numbered Limited Drops from
              Mumbai.
            </p>

            <form
              onSubmit={handleSubscribe}
              className="mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <label htmlFor="footer-newsletter" className="sr-only">
                Email for drop alerts
              </label>
              <input
                id="footer-newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Enter email for drop alerts"
                className="min-h-11 flex-1 rounded-full border border-white/15 bg-white/8 px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#FF5A1F] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FF5A1F] px-6 py-2.5 font-mono text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-[#e54b12]"
              >
                <span>Join</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>

            {subscribed ? (
              <p
                role="status"
                className="mt-2 font-mono text-xs text-emerald-400"
              >
                Subscribed to Shark Edge Limited Drop alerts.
              </p>
            ) : null}

            <p className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-white/55">
              <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" aria-hidden="true" />
              18th Road, Bandra West, Mumbai 400052
            </p>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF5A1F] uppercase">
                Shop
              </h2>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-white/75">
                <li>
                  <Link href="/" className="transition-colors hover:text-white">
                    3D Runway Showcase
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop"
                    className="transition-colors hover:text-white"
                  >
                    All Collection
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?filter=limited"
                    className="font-semibold text-[#FF5A1F] transition-colors hover:text-[#ff7b4d]"
                  >
                    Limited Drops
                  </Link>
                </li>
                <li>
                  <Link
                    href="/wishlist"
                    className="transition-colors hover:text-white"
                  >
                    Wishlist
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF5A1F] uppercase">
                Brand &amp; Help
              </h2>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-white/75">
                <li>
                  <Link
                    href="/about"
                    className="transition-colors hover:text-white"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="transition-colors hover:text-white"
                  >
                    Contact Studio
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="transition-colors hover:text-white"
                  >
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies"
                    className="transition-colors hover:text-white"
                  >
                    Policies &amp; Terms
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF5A1F] uppercase">
                Member &amp; Ops
              </h2>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-white/75">
                <li>
                  <Link
                    href="/account"
                    className="transition-colors hover:text-white"
                  >
                    My Account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account"
                    className="transition-colors hover:text-white"
                  >
                    Order Tracking
                  </Link>
                </li>
                <li>
                  <Link
                    href="/checkout"
                    className="transition-colors hover:text-white"
                  >
                    Checkout
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="text-white/55 transition-colors hover:text-[#FF5A1F]"
                  >
                    Admin Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Strip */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/12 pt-7 font-mono text-[11px] text-white/50 sm:flex-row sm:items-center">
          <p>© 2026 Shark Edge Clothing. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/policies#privacy-policy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/policies#terms-of-service" className="hover:text-white">
              Terms
            </Link>
            <Link href="/admin" className="hover:text-[#FF5A1F]">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
