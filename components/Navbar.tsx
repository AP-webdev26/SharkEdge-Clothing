"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import SearchPaletteModal from "@/components/SearchPaletteModal";
import { useCartStore } from "@/lib/store";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

interface NavbarProps {
  onOpenCart?: () => void;
  cartButtonRef?: RefObject<HTMLButtonElement | null>;
  className?: string;
}

const TARGET_BRAND = "SHARK EDGE";
const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/$%";

interface NavItem {
  href: string;
  label: string;
  key: "home" | "shop" | "limited" | "about" | "admin";
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", key: "home" },
  { href: "/shop", label: "Shop", key: "shop" },
  { href: "/shop?filter=limited", label: "Limited Drops", key: "limited" },
  { href: "/about", label: "About", key: "about" },
  { href: "/admin", label: "Admin", key: "admin" },
];

function RouteChangeCloser({
  onRouteChange,
}: {
  onRouteChange: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  useEffect(() => {
    onRouteChange();
  }, [pathname, searchKey, onRouteChange]);

  return null;
}

function DesktopNavLinksInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter");

  const activeKey: NavItem["key"] | null =
    pathname === "/"
      ? "home"
      : pathname === "/shop" && filter === "limited"
        ? "limited"
        : pathname === "/shop"
          ? "shop"
          : pathname === "/about"
            ? "about"
            : pathname === "/admin"
              ? "admin"
              : null;

  return <DesktopNavLinksMarkup activeKey={activeKey} />;
}

function DesktopNavLinksFallback() {
  const pathname = usePathname();
  const activeKey: NavItem["key"] | null =
    pathname === "/"
      ? "home"
      : pathname === "/shop"
        ? "shop"
        : pathname === "/about"
          ? "about"
          : pathname === "/admin"
            ? "admin"
            : null;

  return <DesktopNavLinksMarkup activeKey={activeKey} />;
}

function DesktopNavLinksMarkup({
  activeKey,
}: {
  activeKey: NavItem["key"] | null;
}) {
  const baseLinkClass =
    "site-nav-link relative inline-flex min-h-10 items-center px-1.5 text-xs font-bold tracking-[0.2em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF5A1F]";

  return (
    <ul className="hidden md:flex md:items-center md:gap-5 lg:gap-7">
      {NAV_ITEMS.map((item) => {
        const isActive = activeKey === item.key;
        const isLimited = item.key === "limited";
        const isAdmin = item.key === "admin";

        return (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`${baseLinkClass} ${
                isLimited
                  ? `text-[#FF3B30] hover:text-[#d9261c] ${
                      isActive
                        ? "after:absolute after:inset-x-1.5 after:bottom-1.5 after:h-0.5 after:bg-[#FF3B30]"
                        : ""
                    }`
                  : isAdmin
                    ? `text-[11px] font-medium ${
                        isActive
                          ? "text-[#111111] after:absolute after:inset-x-1.5 after:bottom-1.5 after:h-0.5 after:bg-[#111111]"
                          : "text-[#6B6B6B]/75 hover:text-[#111111]"
                      }`
                    : isActive
                      ? "text-[#111111] after:absolute after:inset-x-1.5 after:bottom-1.5 after:h-0.5 after:bg-[#111111]"
                      : "text-[#6B6B6B] hover:text-[#111111]"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function MobileNavLinksInner({ onSelect }: { onSelect: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter");

  const activeKey: NavItem["key"] | null =
    pathname === "/"
      ? "home"
      : pathname === "/shop" && filter === "limited"
        ? "limited"
        : pathname === "/shop"
          ? "shop"
          : pathname === "/about"
            ? "about"
            : pathname === "/admin"
              ? "admin"
              : null;

  return <MobileNavLinksMarkup activeKey={activeKey} onSelect={onSelect} />;
}

function MobileNavLinksMarkup({
  activeKey,
  onSelect,
}: {
  activeKey: NavItem["key"] | null;
  onSelect: () => void;
}) {
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const isActive = activeKey === item.key;
        const isLimited = item.key === "limited";
        const isAdmin = item.key === "admin";

        return (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={onSelect}
              className={`site-nav-link flex min-h-12 w-full items-center justify-between rounded-xl px-4 py-3 font-mono text-xs font-bold tracking-[0.22em] uppercase transition-colors active:bg-[#F2F0EB] ${
                isLimited
                  ? isActive
                    ? "bg-[#FF3B30]/10 text-[#FF3B30]"
                    : "text-[#FF3B30]"
                  : isAdmin
                    ? isActive
                      ? "bg-[#F2F0EB] text-[#111111]"
                      : "text-[#6B6B6B]"
                    : isActive
                      ? "bg-[#111111] text-white"
                      : "text-[#111111]"
              }`}
            >
              <span>{item.label}</span>
              {isActive ? (
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    isLimited
                      ? "bg-[#FF3B30]"
                      : isAdmin
                        ? "bg-[#111111]"
                        : "bg-[#FF5A1F]"
                  }`}
                />
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Navbar({
  onOpenCart,
  cartButtonRef,
  className = "absolute inset-x-0 top-0 z-40",
}: NavbarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const pathname = usePathname();
  const totalItems = useCartStore((state) => state.totalItems);
  const wishlistCount = useCartStore((state) => state.wishlist.length);
  const openCart = useCartStore((state) => state.openCart);

  const [displayText, setDisplayText] = useState(TARGET_BRAND);
  const [isLogoHovered, setIsLogoHovered] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const scrambleTimerRef = useRef<number | null>(null);

  useBodyScrollLock(isMobileMenuOpen);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  // Close mobile menu whenever pathname changes
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setIsMobileMenuOpen(false);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  // Close mobile menu on Escape key or when switching to desktop viewport
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMobileMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    desktopQuery.addEventListener("change", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      desktopQuery.removeEventListener("change", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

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
        setIsMobileMenuOpen(false);
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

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

  const handleCartClick = () => {
    setIsMobileMenuOpen(false);
    (onOpenCart ?? openCart)();
  };

  // Elevate header above the z-[45] mobile backdrop when mobile menu is open,
  // while keeping z-50 modals (CartDrawer / SearchPaletteModal) on top.
  const headerClass = isMobileMenuOpen
    ? `${className.replace(/\bz-\d+\b/, "")} z-[49]`
    : className;

  return (
    <>
      <Suspense fallback={null}>
        <RouteChangeCloser onRouteChange={closeMobileMenu} />
      </Suspense>

      {/* Mobile Backdrop (below z-[49] header & dropdown, above page content) */}
      <AnimatePresence>
        {isMobileMenuOpen ? (
          <motion.div
            key="mobile-nav-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeMobileMenu}
            onTouchStart={(event) => {
              if (event.target === event.currentTarget) {
                closeMobileMenu();
              }
            }}
            className="fixed inset-0 z-[45] bg-black/50 md:hidden"
          />
        ) : null}
      </AnimatePresence>

      <header
        className={`${headerClass} border-b border-black/10 bg-[#F2F0EB]/95 md:bg-[#F2F0EB]/85 md:backdrop-blur-md`}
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
              onClick={closeMobileMenu}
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
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={
                isMobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              className={`relative z-[49] inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold tracking-widest uppercase shadow-sm transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] md:hidden ${
                isMobileMenuOpen
                  ? "border-[#FF3B30] bg-[#111111] text-white"
                  : "border-black/10 bg-white text-[#111111]"
              }`}
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4 text-[#FF5A1F]" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {isMobileMenuOpen ? "Close" : "Menu"}
              </span>
            </button>

            <Suspense fallback={<DesktopNavLinksFallback />}>
              <DesktopNavLinksInner />
            </Suspense>

            {/* Mobile Dropdown Panel anchored cleanly below header */}
            <AnimatePresence>
              {isMobileMenuOpen ? (
                <motion.div
                  key="mobile-nav-panel"
                  id="mobile-nav-menu"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -10, scale: 0.98 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -10, scale: 0.98 }
                  }
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-4 top-[calc(100%+0.5rem)] z-[48] max-h-[calc(100dvh-6.5rem)] touch-none overflow-y-auto overscroll-contain rounded-2xl border border-black/15 bg-white p-3 shadow-2xl md:hidden"
                >
                  <div className="mb-2 flex items-center justify-between border-b border-black/10 px-2 pb-2">
                    <span className="font-mono text-[10px] font-bold tracking-[0.26em] text-[#FF5A1F] uppercase">
                      Navigation
                    </span>
                    <button
                      type="button"
                      onClick={closeMobileMenu}
                      aria-label="Close navigation menu"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F0EB] text-[#111111] active:scale-95"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <Suspense
                    fallback={
                      <MobileNavLinksMarkup
                        activeKey={null}
                        onSelect={closeMobileMenu}
                      />
                    }
                  >
                    <MobileNavLinksInner onSelect={closeMobileMenu} />
                  </Suspense>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </nav>

          {/* Right Utility Actions: Search, Wishlist, Account, Bag */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsSearchOpen(true);
              }}
              aria-label="Search products"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white px-3 text-xs text-[#6B6B6B] shadow-sm transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] [@media(hover:hover)]:hover:border-[#FF5A1F] [@media(hover:hover)]:hover:text-[#111111] lg:px-3.5"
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
              onClick={closeMobileMenu}
              aria-label={`Wishlist, ${wishlistCount} saved items`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-[#111111] shadow-sm transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] [@media(hover:hover)]:hover:border-[#FF5A1F] [@media(hover:hover)]:hover:text-[#FF5A1F]"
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
              onClick={closeMobileMenu}
              aria-label="Account"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-[#111111] shadow-sm transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] [@media(hover:hover)]:hover:border-[#FF5A1F] [@media(hover:hover)]:hover:text-[#FF5A1F]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              ref={cartButtonRef}
              type="button"
              onClick={handleCartClick}
              aria-label={`Open bag drawer, ${totalItems} items`}
              className="relative inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-2 text-xs font-semibold tracking-widest text-[#111111] uppercase shadow-sm transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] [@media(hover:hover)]:hover:border-[#FF3B30] sm:px-4"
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
