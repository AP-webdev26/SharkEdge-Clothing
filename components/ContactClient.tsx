"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";

export default function ContactClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  }

  const inputClass =
    "min-h-12 w-full rounded-xl border border-black/15 bg-[#F2F0EB]/60 px-4 py-3 text-base text-[#111111] placeholder:text-[#6B6B6B]/70 transition-colors focus:border-[#FF5A1F] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]";

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-14">
      <div className="border-b border-black/10 pb-8">
        <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF5A1F] uppercase">
          Studio Concierge
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
          Contact Us
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B6B6B]">
          Questions about sizing, Limited Drop schedules, or wholesale
          collaborations? Reach our Mumbai studio team directly.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
        {/* Left: Contact Form */}
        <section
          aria-labelledby="contact-form-heading"
          className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2
            id="contact-form-heading"
            className="font-display text-3xl font-bold uppercase italic"
          >
            Send a Message
          </h2>
          <p className="mt-1 text-sm text-[#6B6B6B]">
            Typical response time is under 4 business hours.
          </p>

          {submitted ? (
            <div
              role="status"
              className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-600/25 bg-emerald-500/10 p-5 text-emerald-900"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-display text-xl font-bold uppercase italic">
                  Message Received
                </p>
                <p className="mt-1 text-sm">
                  Thanks for reaching out. A Shark Edge concierge specialist
                  will reply shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-3 cursor-pointer font-mono text-xs font-bold tracking-wider uppercase underline"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-name"
                  className="font-mono text-xs font-bold tracking-[0.18em] uppercase"
                >
                  Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-email"
                  className="font-mono text-xs font-bold tracking-[0.18em] uppercase"
                >
                  Email <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-message"
                  className="font-mono text-xs font-bold tracking-[0.18em] uppercase"
                >
                  Message <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  placeholder="Tell us about your order ID, sizing question, or press inquiry..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-black/15 bg-[#F2F0EB]/60 px-4 py-3 text-base text-[#111111] placeholder:text-[#6B6B6B]/70 transition-colors focus:border-[#FF5A1F] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-6 py-3 font-mono text-xs font-bold tracking-[0.22em] text-white uppercase shadow-[0_12px_28px_rgba(255,90,31,0.28)] transition-colors hover:bg-[#e54b12]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </section>

        {/* Right: Mumbai Flagship Details + Map Placeholder */}
        <section
          aria-labelledby="store-details-heading"
          className="flex flex-col gap-6"
        >
          <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
            <p className="font-mono text-[11px] font-bold tracking-[0.26em] text-[#FF5A1F] uppercase">
              Flagship Showroom
            </p>
            <h2
              id="store-details-heading"
              className="mt-1 font-display text-3xl font-bold uppercase italic"
            >
              Mumbai Studio
            </h2>

            <dl className="mt-6 flex flex-col gap-4 text-sm">
              <div className="flex items-start gap-3.5">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-mono text-[11px] font-bold tracking-wider text-[#6B6B6B] uppercase">
                    Address
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#111111]">
                    18th Road, Khar / Bandra West, Mumbai, Maharashtra 400052
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-mono text-[11px] font-bold tracking-wider text-[#6B6B6B] uppercase">
                    Phone
                  </dt>
                  <dd className="mt-0.5 font-mono font-medium text-[#111111]">
                    +91 22 4890 2626
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-mono text-[11px] font-bold tracking-wider text-[#6B6B6B] uppercase">
                    Email
                  </dt>
                  <dd className="mt-0.5 font-mono font-medium text-[#111111]">
                    studio@sharkedge.in
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5A1F]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-mono text-[11px] font-bold tracking-wider text-[#6B6B6B] uppercase">
                    Hours
                  </dt>
                  <dd className="mt-0.5 text-[#111111]">
                    Mon – Sun · 11:00 AM to 9:00 PM IST
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Architectural Map Placeholder */}
          <div
            aria-label="Map location of Shark Edge Mumbai Flagship"
            className="studio-floor-grid relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-black/10 bg-[#ECEBE7] p-6 text-center shadow-sm"
          >
            <div className="relative z-10 flex flex-col items-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FF5A1F] text-white shadow-[0_10px_24px_rgba(255,90,31,0.4)]">
                <MapPin className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-2xl font-bold uppercase italic">
                Bandra West · Mumbai
              </p>
              <p className="mt-1 font-mono text-xs text-[#6B6B6B]">
                19.0644° N, 72.8321° E · Flagship Studio Map Preview
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
