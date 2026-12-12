import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-black/10 bg-[#ECEAE4] text-[#111111]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-lg font-bold tracking-widest uppercase italic">
            SHARK EDGE
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#6B6B6B]">
            Editorial Sportswear Studio · Archive &apos;26
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-5">
          <Link
            href="/"
            className="font-mono text-xs font-semibold tracking-widest text-[#6B6B6B] uppercase transition-colors hover:text-[#111111]"
          >
            Home
          </Link>
          <Link
            href="/shop"
            className="font-mono text-xs font-semibold tracking-widest text-[#6B6B6B] uppercase transition-colors hover:text-[#111111]"
          >
            Shop
          </Link>
          <Link
            href="/shop?filter=limited"
            className="font-mono text-xs font-semibold tracking-widest text-[#FF3B30] uppercase transition-colors hover:text-[#d9261c]"
          >
            Limited Drops
          </Link>
          <Link
            href="/checkout"
            className="font-mono text-xs font-semibold tracking-widest text-[#6B6B6B] uppercase transition-colors hover:text-[#111111]"
          >
            Checkout
          </Link>
          <Link
            href="/admin"
            className="font-mono text-[11px] font-medium tracking-widest text-[#6B6B6B]/80 uppercase underline-offset-4 transition-colors hover:text-[#111111] hover:underline"
          >
            Admin
          </Link>
        </nav>
      </div>
    </footer>
  );
}
