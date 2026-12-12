import Link from "next/link";
import { ChevronDown } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

const FAQ_ITEMS = [
  {
    question: "What is your return policy?",
    answer:
      "We offer a 14-day no-questions-asked return and size exchange policy on all unworn garments with original tags and packaging intact. Limited Edition Drops are eligible for size exchange or instant store credit.",
  },
  {
    question: "Do you ship pan-India?",
    answer:
      "Yes, Shark Edge dispatches pan-India across 19,000+ serviceable pincodes via Express Studio Courier. Orders above ₹1,999 ship free and typically arrive in 3–5 business days.",
  },
  {
    question: "How do Limited Drops work?",
    answer:
      "Limited Drops are small-batch studio silhouettes featured on our 3D Runway Carousel. Each piece shows live remaining inventory—once a drop reaches zero stock, it is archived and never identically restocked.",
  },
  {
    question: "How does Shark Edge sizing run?",
    answer:
      "Our hoodies and graphic tees feature an architectural oversized drape, while track jackets and joggers follow a tailored athletic cut. Check individual product pages for size-specific availability.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept UPI (Google Pay, PhonePe, Paytm), Credit & Debit Cards (Visa, Mastercard, RuPay, Amex), and Cash on Delivery (COD) across eligible Indian pincodes.",
  },
  {
    question: "How can I track my order after checkout?",
    answer:
      "Sign in to your Account dashboard and open Order History to monitor live fulfillment progress from Processing to Shipped and Delivered.",
  },
];

export default function FaqPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F2F0EB] text-[#111111]">
      <Navbar className="sticky top-0 z-40" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10 sm:px-8 lg:py-14">
        <div className="border-b border-black/10 pb-8">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF5A1F] uppercase">
            Support Center
          </p>
          <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B6B6B]">
            Everything you need to know about pan-India shipping, returns,
            Limited Drops, and garment care.
          </p>
        </div>

        <section
          aria-labelledby="faq-list-heading"
          className="mt-8 flex flex-col gap-3.5"
        >
          <h2 id="faq-list-heading" className="sr-only">
            Questions and Answers
          </h2>

          {FAQ_ITEMS.map((item, index) => (
            <details
              key={item.question}
              open={index === 0}
              className="group rounded-2xl border border-black/10 bg-white p-5 shadow-sm transition-shadow open:shadow-md sm:p-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl font-bold tracking-tight text-[#111111] uppercase italic focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF5A1F] sm:text-2xl [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-[#FF5A1F] transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 border-t border-black/10 pt-3.5 text-sm leading-relaxed text-[#6B6B6B]">
                {item.answer}
              </p>
            </details>
          ))}
        </section>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/10 bg-[#111111] p-7 text-white">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.24em] text-[#FF5A1F] uppercase">
              Still Have Questions?
            </p>
            <p className="mt-1 font-display text-2xl font-bold uppercase italic">
              Talk to Our Mumbai Studio Team
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center rounded-full bg-[#FF5A1F] px-6 py-2.5 font-mono text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-[#e54b12]"
          >
            Contact Us
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
