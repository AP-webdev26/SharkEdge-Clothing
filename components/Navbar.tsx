"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import SearchPaletteModal from "@/components/SearchPaletteModal";
import { useCartStore } from "@/lib/store";

interface NavbarProps {
  onOpenCart?: () => void;
  cartButtonRef?: RefObject<HTMLButtonElement | null>;
  className?: string;
}

const TARGET_BRAND = "SHARK EDGE";
const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/$%";

interface NavLinksProps {
  menuRef: RefObject<HTMLUListElement | null>;
  onNavigate?: () => void;
}

function NavLinksInner({ menuRef, onNavigate }: NavLinksProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter");

  const isHome = pathname === "/";
  const isLimited = pathname === "/shop" && filter === "limited";
  const isShop = pathname === "/shop" && !isLimited;
  const isAbout = pathname === "/about";
  const isAdmin = pathname === "/admin";

  return (
    <NavLinksMarkup
      menuRef={menuRef}
      isHome={isHome}
      isShop={isShop}
      isLimited={isLimited}
      isAbout={isAbout}
      isAdmin={isAdmin}
      onNavigate={onNavigate}
    />
  );
}

function NavLinksFallback({ menuRef, onNavigate }: NavLinksProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isShop = pathname === "/shop";
  const isAbout = pathname === "/about";
  const isAdmin = pathname === "/admin";

  return (
    <NavLinksMarkup
      menuRef={menuRef}
      isHome={isHome}
      isShop={isShop}
      isLimited={false}
      isAbout={isAbout}
      isAdmin={isAdmin}
      onNavigate={onNavigate}
    />
  );
}

function NavLinksMarkup({
  menuRef,
  isHome,
  isShop,
  isLimited,
  isAbout,
  isAdmin,
  onNavigate,
}: {
  menuRef: RefObject<HTMLUListElement | null>;
  isHome: boolean;
  isShop: boolean;
  isLimited: boolean;
  isAbout: boolean;
  isAdmin: boolean;
  onNavigate?: () => void;
}) {
  const baseLinkClass =
    "site-nav-link relative inline-flex min-h-10 items-center px-1.5 text-xs font-bold tracking-[0.2em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF5A1F]";

  return (
    <ul
      ref={menuRef}
      id="primary-nav-menu"
      className="site-nav-list hidden flex-col gap-1 rounded-2xl border border-black/10 bg-white p-3 shadow-xl md:flex md:flex-row md:gap-5 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none lg:gap-7"
    >
      <li>
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          onClick={onNavigate}
          className={`${baseLinkClass} ${
            isHome
              ? "text-[#111111] after:absolute after:inset-x-1.5 after:bottom-1.5 after:h-0.5 after:bg-[#111111]"
              : "text-[#6B6B6B] hover:text-[#111111]"
          }`}
        >
          Home
        </Link>
      </li>
      <li>
        <Link
          href="/shop"
          aria-current={isShop ? "page" : undefined}
          onClick={onNavigate}
          className={`${baseLinkClass} ${
            isShop
              ? "text-[#111111] after:absolute after:inset-x-1.5 after:bottom-1.5 after:h-0.5 after:bg-[#111111]"
              : "text-[#6B6B6B] hover:text-[#111111]"
          }`}
        >
          Shop
        </Link>
      </li>
      <li>
        <Link
          href="/shop?filter=limited"
          aria-current={isLimited ? "page" : undefined}
          onClick={onNavigate}
          className={`${baseLinkClass} text-[#FF3B30] hover:text-[#d9261c] ${
            isLimited
              ? "after:absolute after:inset-x-1.5 after:bottom-1.5 after:h-0.5 after:bg-[#FF3B30]"
              : ""
          }`}
        >
          Limited Drops
        </Link>
      </li>
      <li>
        <Link
          href="/about"
          aria-current={isAbout ? "page" : undefined}
          onClick={onNavigate}
          className={`${baseLinkClass} ${
            isAbout
              ? "text-[#111111] after:absolute after:inset-x-1.5 after:bottom-1.5 after:h-0.5 after:bg-[#111111]"
              : "text-[#6B6B6B] hover:text-[#111111]"
          }`}
        >
          About
        </Link>
      </li>
      <li>
        <Link
          href="/admin"
          aria-current={isAdmin ? "page" : undefined}
          onClick={onNavigate}
          className={`${baseLinkClass} text-[11px] font-medium ${
            isAdmin
              ? "text-[#111111] after:absolute after:inset-x-1.5 after:bottom-1.5 after:h-0.5 after:bg-[#111111]"
              : "text-[#6B6B6B]/75 hover:text-[#111111]"
          }`}
        >
          Admin
        </Link>
      </li>
    </ul>
  );
}

export default function Navbar({
  onOpenCart,
  cartButtonRef,
  className = "absolute inset-x-0 top-0 z-40",
}: NavbarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const totalItems = useCartStore((state) => state.totalItems);
  const wishlistCount = useCartStore((state) => state.wishlist.length);
  const openCart = useCartStore((state) => state.openCart);

  const [displayText, setDisplayText] = useState(TARGET_BRAND);
  const [isLogoHovered, setIsLogoHovered] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const scrambleTimerRef = useRef<number | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    return () => {
      if (scrambleTimerRef.current !== null) {
        window.clearInterval(scrambleTimerRef.current);
      }
    };
  }, []);

  // Cmd/Ctrl+K shortcut for Search Command Palette
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Synchronize native popover attribute only on narrow viewports (< 768px)
  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");

    const syncPopoverMode = () => {
      const menuEl = menuRef.current;
      if (!menuEl) return;

      if (desktopQuery.matches) {
        menuEl.removeAttribute("popover");
        menuEl.classList.remove("hidden");
        menuEl.classList.add("flex");
      } else {
        menuEl.setAttribute("popover", "auto");
        menuEl.classList.remove("hidden");
        menuEl.classList.add("flex");
      }
    };

    syncPopoverMode();
    desktopQuery.addEventListener("change", syncPopoverMode);
    return () => desktopQuery.removeEventListener("change", syncPopoverMode);
  }, []);

  function closeNarrowPopover() {
    const menuEl = menuRef.current;
    if (menuEl && menuEl.hasAttribute("popover") && menuEl.matches(":popover-open")) {
      menuEl.hidePopover();
    }
  }

  function triggerScramble() {
    setIsLogoHovered(true);
    if (prefersReducedMotion) return;
    if (scrambleTimerRef.current !== null) {
      window.clearInterval(scrambleTimerRef.current);
    }

    let iteration = 0;
    scrambleTimerRef.current = window.setInterval(() => {
      setDisplayText(
        TARGET_BRAND.split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < iteration) return TARGET_BRAND[index];
            return SCRAMBLE_GLYPHS[
              Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)
            ];
          })
          .join(""),
      );

      iteration += 0.45;
      if (iteration >= TARGET_BRAND.length) {
        if (scrambleTimerRef.current !== null) {
          window.clearInterval(scrambleTimerRef.current);
          scrambleTimerRef.current = null;
        }
        setDisplayText(TARGET_BRAND);
      }
    }, 30);
  }

  const handleCartClick = onOpenCart ?? openCart;

  return (
    <>
      <header
        className={`${className} border-b border-black/10 bg-[#F2F0EB]/95 md:bg-[#F2F0EB]/85 md:backdrop-blur-md`}
      >
        <div className="flex h-16 w-full items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { y: -28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
            className="shrink-0"
          >
            <Link
              href="/"
              onPointerEnter={triggerScramble}
              onPointerLeave={() => setIsLogoHovered(false)}
              onFocus={triggerScramble}
              onBlur={() => setIsLogoHovered(false)}
              aria-label="Shark Edge Home"
              className={`inline-flex min-h-10 items-center font-display text-xl font-bold tracking-widest uppercase italic transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF5A1F] sm:text-2xl ${
                isLogoHovered ? "text-[#FF3B30]" : "text-[#111111]"
              }`}
            >
              {displayText}
            </Link>
          </motion.div>

          <nav
            aria-label="Primary"
            className="flex items-center gap-2 md:flex-1 md:justify-center"
          >
            <button
              type="button"
              popoverTarget="primary-nav-menu"
              popoverTargetAction="toggle"
              aria-controls="primary-nav-menu"
              aria-label="Open navigation menu"
              className="site-nav-toggle inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-2 text-xs font-semibold tracking-widest text-[#111111] uppercase shadow-sm transition-colors hover:border-[#FF5A1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Menu</span>
            </button>

            <Suspense
              fallback={
                <NavLinksFallback
                  menuRef={menuRef}
                  onNavigate={closeNarrowPopover}
                />
              }
            >
              <NavLinksInner
                menuRef={menuRef}
                onNavigate={closeNarrowPopover}
              />
            </Suspense>
          </nav>

          {/* Right Utility Actions: Search, Wishlist, Account, Bag */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search products"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white px-3 text-xs text-[#6B6B6B] shadow-sm transition-colors hover:border-[#FF5A1F] hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] lg:px-3.5"
            >
              <Search className="h-4 w-4 text-[#111111]" aria-hidden="true" />
              <span className="hidden font-mono text-[11px] lg:inline">
                Search...
              </span>
              <kbd className="hidden rounded border border-black/10 bg-[#F2F0EB] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#6B6B6B] xl:inline">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} saved items`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-[#111111] shadow-sm transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              {wishlistCount > 0 ? (
                <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF5A1F] px-1 font-mono text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/account"
              aria-label="Account"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-[#111111] shadow-sm transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              ref={cartButtonRef}
              type="button"
              onClick={handleCartClick}
              aria-label={`Open bag drawer, ${totalItems} items`}
              className="relative inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-2 text-xs font-semibold tracking-widest text-[#111111] uppercase shadow-sm transition-colors hover:border-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] sm:px-4"
            >
              <ShoppingBag
                className="h-4 w-4 text-[#111111]"
                aria-hidden="true"
              />
              <span className="hidden font-mono text-[#6B6B6B] sm:inline">
                Bag
              </span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF3B30] px-1.5 font-mono text-[11px] font-bold text-white">
                {totalItems}
              </span>
            </button>
          </div>
        </div>
      </header>

      <SearchPaletteModal
        open={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
