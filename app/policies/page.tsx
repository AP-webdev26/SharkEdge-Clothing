import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function PoliciesPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F2F0EB] text-[#111111]">
      <Navbar className="sticky top-0 z-40" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10 sm:px-8 lg:py-14">
        <div className="border-b border-black/10 pb-8">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF5A1F] uppercase">
            Legal &amp; Compliance
          </p>
          <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
            Store Policies
          </h1>
          <p className="mt-3 font-mono text-xs text-[#6B6B6B]">
            Last updated: December 2026 · Shark Edge Clothing Pvt. Ltd.
          </p>
        </div>

        <nav
          aria-label="Policy sections"
          className="mt-6 flex flex-wrap gap-3 font-mono text-xs font-bold tracking-widest uppercase"
        >
          <a
            href="#privacy-policy"
            className="rounded-full border border-black/15 bg-white px-4 py-2 transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
          >
            Privacy Policy
          </a>
          <a
            href="#terms-of-service"
            className="rounded-full border border-black/15 bg-white px-4 py-2 transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
          >
            Terms of Service
          </a>
          <a
            href="#shipping-returns"
            className="rounded-full border border-black/15 bg-white px-4 py-2 transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
          >
            Shipping &amp; Returns
          </a>
        </nav>

        <div className="mt-8 flex flex-col gap-8">
          <section
            id="privacy-policy"
            className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="font-display text-3xl font-bold uppercase italic">
              1. Privacy Policy
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6B6B6B]">
              Shark Edge Clothing respects your privacy and collects only the
              information required to process orders, provide delivery updates,
              and improve your storefront experience. In this demo storefront,
              catalog edits, cart items, and mock order records are stored
              locally in your browser&apos;s storage and never transmitted to
              external third-party brokers.
            </p>
            <h3 className="mt-5 font-mono text-xs font-bold tracking-widest text-[#111111] uppercase">
              Data We Process
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#6B6B6B]">
              <li>
                Contact &amp; dispatch details provided during checkout (name,
                phone, email, and delivery address).
              </li>
              <li>
                Order history and saved wishlist preferences to streamline
                repeat visits.
              </li>
              <li>
                Payment gateway interactions are simulated in demo mode and do
                not capture real card or UPI credentials.
              </li>
            </ul>
          </section>

          <section
            id="terms-of-service"
            className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="font-display text-3xl font-bold uppercase italic">
              2. Terms of Service
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6B6B6B]">
              By accessing and using the Shark Edge Clothing storefront, you
              agree to comply with these terms. All product pricing is listed in
              Indian Rupees (INR ₹) inclusive of applicable taxes unless noted
              otherwise.
            </p>
            <h3 className="mt-5 font-mono text-xs font-bold tracking-widest text-[#111111] uppercase">
              Limited Edition Drops &amp; Availability
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
              Limited Edition items are produced in restricted quantities.
              Adding a product to your bag does not reserve stock until checkout
              is completed. Shark Edge reserves the right to limit per-customer
              quantities on high-demand archive releases.
            </p>
          </section>

          <section
            id="shipping-returns"
            className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="font-display text-3xl font-bold uppercase italic">
              3. Shipping &amp; Returns
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6B6B6B]">
              Orders placed before 2:00 PM IST are dispatched within 24 business
              hours from our Mumbai fulfillment studio. Standard pan-India
              delivery takes 3–5 business days. Returns and size exchanges are
              accepted within 14 days of delivery for unused items with original
              tags attached.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
