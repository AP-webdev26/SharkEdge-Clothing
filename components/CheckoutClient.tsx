"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
} from "lucide-react";
import { useCartStore, type CartItem } from "@/lib/store";
import { useCouponStore } from "@/lib/useCouponStore";
import { useOrderStore } from "@/lib/useOrderStore";

type PaymentMethod = "upi" | "card" | "cod";
type CheckoutStep = "form" | "success";
type GatewayPhase = "idle" | "processing" | "paid";

interface ConfirmedOrder {
  orderId: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  estimatedDelivery: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  badge: string;
}[] = [
  {
    id: "upi",
    title: "UPI (GPay / PhonePe)",
    subtitle: "Instant zero-fee transfer via Razorpay UPI intent",
    badge: "Fastest",
  },
  {
    id: "card",
    title: "Credit / Debit Card",
    subtitle: "Visa, Mastercard, RuPay & Amex secured checkout",
    badge: "256-bit SSL",
  },
  {
    id: "cod",
    title: "Cash on Delivery (COD)",
    subtitle: "Pay in cash or UPI scan upon studio courier arrival",
    badge: "Pay Later",
  },
];

function getEstimatedDeliveryRange(): string {
  const start = new Date();
  start.setDate(start.getDate() + 3);
  const end = new Date();
  end.setDate(end.getDate() + 5);
  const fmt = new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
  });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

function generateOrderId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#SE-${num}`;
}

export default function CheckoutClient() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const items = useCartStore((state) => state.items);
  const totalPrice = useCartStore((state) => state.totalPrice);
  const totalItems = useCartStore((state) => state.totalItems);
  const appliedCouponCode = useCartStore((state) => state.appliedCouponCode);
  const applyCouponCode = useCartStore((state) => state.applyCouponCode);
  const clearCart = useCartStore((state) => state.clearCart);
  const coupons = useCouponStore((state) => state.coupons);
  const addOrder = useOrderStore((state) => state.addOrder);

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  const [step, setStep] = useState<CheckoutStep>("form");
  const [gatewayPhase, setGatewayPhase] = useState<GatewayPhase>("idle");
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null,
  );

  // Form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");

  const [pincodeStatus, setPincodeStatus] = useState<{
    type: "idle" | "valid" | "error";
    message: string;
  }>({ type: "idle", message: "" });
  const [formError, setFormError] = useState("");

  const paymentDialogRef = useRef<HTMLDialogElement>(null);
  const timersRef = useRef<number[]>([]);

  const activeCoupon = appliedCouponCode
    ? coupons.find((c) => c.code === appliedCouponCode && c.isActive)
    : undefined;
  const discountAmount = activeCoupon
    ? Math.round((totalPrice * activeCoupon.discountPercent) / 100)
    : 0;
  const discountedSubtotal = Math.max(0, totalPrice - discountAmount);
  const shippingFee =
    discountedSubtotal >= 1999 || discountedSubtotal === 0 ? 0 : 99;
  const grandTotal = discountedSubtotal + shippingFee;

  function handleApplyCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = couponInput.trim().toUpperCase();
    if (!normalized) return;

    const match = coupons.find((c) => c.code === normalized && c.isActive);
    if (!match) {
      setCouponFeedback({
        type: "error",
        message: "Invalid or inactive coupon code.",
      });
      return;
    }

    applyCouponCode(match.code);
    setCouponInput("");
    setCouponFeedback({
      type: "success",
      message: `${match.code} applied — ${match.discountPercent}% off!`,
    });
  }

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  function clearScheduledTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  function handleCheckPincode() {
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPincodeStatus({
        type: "error",
        message: "Enter a valid 6-digit Indian pincode (e.g., 400001).",
      });
      return;
    }

    setPincodeStatus({
      type: "valid",
      message: "Deliverable in 3-5 days via Express Studio Dispatch.",
    });
  }

  function finalizeOrder(snapshot: ConfirmedOrder) {
    const createdAt = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }).format(new Date());

    addOrder({
      id: snapshot.orderId,
      customerName: snapshot.customerName,
      email: snapshot.email,
      phone: snapshot.phone,
      address: snapshot.address,
      city: snapshot.city,
      state: snapshot.state,
      pincode: snapshot.pincode,
      paymentMethod: snapshot.paymentMethod,
      paymentStatus: snapshot.paymentMethod === "cod" ? "COD Pending" : "Paid",
      status: "Processing",
      createdAt,
      estimatedDelivery: snapshot.estimatedDelivery,
      items: snapshot.items,
      subtotal: snapshot.subtotal,
      shipping: snapshot.shipping,
      total: snapshot.total,
    });

    setConfirmedOrder(snapshot);
    clearCart();
    setStep("success");
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (items.length === 0) {
      setFormError("Your bag is empty. Add items before placing an order.");
      return;
    }

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !pincode.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !fullAddress.trim()
    ) {
      setFormError("Please complete all shipping address fields.");
      return;
    }

    const orderSnapshot: ConfirmedOrder = {
      orderId: generateOrderId(),
      customerName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: fullAddress.trim(),
      city: city.trim(),
      state: stateName.trim(),
      pincode: pincode.trim(),
      paymentMethod,
      estimatedDelivery: getEstimatedDeliveryRange(),
      items: [...items],
      subtotal: totalPrice,
      shipping: shippingFee,
      total: grandTotal,
    };

    if (paymentMethod === "cod") {
      finalizeOrder(orderSnapshot);
      return;
    }

    // Open Razorpay/UPI Mock Gateway Modal
    clearScheduledTimers();
    setGatewayPhase("processing");
    paymentDialogRef.current?.showModal();

    const paidTimer = window.setTimeout(() => {
      setGatewayPhase("paid");
    }, 2000);

    const completeTimer = window.setTimeout(() => {
      paymentDialogRef.current?.close();
      setGatewayPhase("idle");
      finalizeOrder(orderSnapshot);
    }, 3300);

    timersRef.current.push(paidTimer, completeTimer);
  }

  function handleCancelGateway() {
    if (gatewayPhase === "processing") return;
    clearScheduledTimers();
    setGatewayPhase("idle");
    paymentDialogRef.current?.close();
  }

  const inputBaseClass =
    "min-h-12 w-full rounded-xl border border-black/15 bg-[#F2F0EB]/55 px-4 py-3 text-base text-[#111111] placeholder:text-[#6B6B6B]/70 transition-colors focus:border-[#111111] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]";

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-12">
      <AnimatePresence mode="wait">
        {step === "success" && confirmedOrder ? (
          <motion.section
            key="checkout-success"
            aria-labelledby="order-confirmed-heading"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl rounded-3xl border border-black/10 bg-white p-8 shadow-sm sm:p-12"
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600">
                <PackageCheck className="h-8 w-8" aria-hidden="true" />
              </div>

              <p className="mt-5 font-mono text-xs font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
                Order Confirmed
              </p>
              <h1
                id="order-confirmed-heading"
                className="mt-2 font-display text-5xl leading-none font-bold tracking-tight text-[#111111] uppercase italic sm:text-6xl"
              >
                Thank You, {confirmedOrder.customerName.split(" ")[0]}
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6B6B6B]">
                Your Shark Edge studio kit is locked and queued for dispatch to{" "}
                <span className="font-semibold text-[#111111]">
                  {confirmedOrder.city}, {confirmedOrder.state} (
                  {confirmedOrder.pincode})
                </span>
                .
              </p>

              <div className="mt-8 grid w-full grid-cols-1 gap-4 rounded-2xl border border-black/10 bg-[#F2F0EB]/65 p-5 text-left sm:grid-cols-3">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#6B6B6B] uppercase">
                    Order ID
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-[#111111]">
                    {confirmedOrder.orderId}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#6B6B6B] uppercase">
                    Estimated Delivery
                  </p>
                  <p className="mt-1 font-mono text-base font-bold text-[#111111]">
                    {confirmedOrder.estimatedDelivery}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#6B6B6B] uppercase">
                    Payment Status
                  </p>
                  <p className="mt-1 font-mono text-base font-bold text-emerald-700">
                    {confirmedOrder.paymentMethod === "cod"
                      ? "COD Confirmed"
                      : "Paid (Demo)"}
                  </p>
                </div>
              </div>

              {/* Confirmed Items Snapshot */}
              <ul className="mt-6 flex w-full flex-col gap-3 border-t border-black/10 pt-6 text-left">
                {confirmedOrder.items.map(({ product, selectedSize, quantity }) => (
                  <li
                    key={`${product.id}-${selectedSize}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-black/10 bg-[#F2F0EB]/40 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-white p-1">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          unoptimized={product.image.startsWith("data:")}
                          sizes="48px"
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <p className="font-display text-base font-bold uppercase italic">
                          {product.name}
                        </p>
                        <p className="font-mono text-[11px] text-[#6B6B6B]">
                          Size {selectedSize} × {quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#111111]">
                      ₹{(product.price * quantity).toLocaleString("en-IN")}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex w-full items-center justify-between border-t border-black/10 pt-4 font-mono">
                <span className="text-xs font-bold tracking-[0.22em] text-[#6B6B6B] uppercase">
                  Total Amount
                </span>
                <span className="text-2xl font-bold text-[#111111]">
                  ₹{confirmedOrder.total.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/account"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FF5A1F] px-8 py-3 font-mono text-xs font-bold tracking-[0.24em] text-white uppercase shadow-[0_12px_28px_rgba(255,90,31,0.28)] transition-colors hover:bg-[#e54b12]"
                >
                  <span>Track Order Status</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex min-h-12 items-center rounded-full border border-black/15 bg-white px-7 py-3 font-mono text-xs font-bold tracking-[0.22em] text-[#111111] uppercase transition-colors hover:border-[#111111]"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </motion.section>
        ) : (
          <motion.div
            key="checkout-form-view"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {/* Header & Step Progress */}
            <div className="flex flex-col gap-4 border-b border-black/10 pb-8 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
                  Express Studio Dispatch
                </p>
                <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic sm:text-6xl">
                  Checkout
                </h1>
              </div>

              <nav aria-label="Checkout progress">
                <ol className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold tracking-widest uppercase">
                  <li className="rounded-full bg-[#111111] px-3.5 py-1.5 text-white">
                    1. Address
                  </li>
                  <li aria-hidden="true" className="text-[#6B6B6B]">
                    →
                  </li>
                  <li className="rounded-full bg-[#111111] px-3.5 py-1.5 text-white">
                    2. Payment
                  </li>
                  <li aria-hidden="true" className="text-[#6B6B6B]">
                    →
                  </li>
                  <li className="rounded-full border border-black/15 bg-white px-3.5 py-1.5 text-[#6B6B6B]">
                    3. Confirmed
                  </li>
                </ol>
              </nav>
            </div>

            {items.length === 0 ? (
              <div className="mt-10 flex min-h-[340px] flex-col items-center justify-center rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm">
                <p className="font-display text-3xl font-bold uppercase italic">
                  Your Bag Is Empty
                </p>
                <p className="mt-2 max-w-md text-sm text-[#6B6B6B]">
                  Add pieces from the 3D Limited Drop or the Shop Collection
                  before proceeding to checkout.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex min-h-11 items-center rounded-full bg-[#FF3B30] px-7 py-2.5 font-mono text-xs font-bold tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#e33227]"
                  >
                    Explore Shop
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
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
                {/* Left Side: Shipping Address Form & Payment Method */}
                <form
                  onSubmit={handleSubmit}
                  aria-labelledby="shipping-heading"
                  className="flex flex-col gap-8"
                >
                  {/* Step 1: Shipping Address */}
                  <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex items-center gap-3 border-b border-black/10 pb-4">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-bold text-white">
                        01
                      </span>
                      <h2
                        id="shipping-heading"
                        className="font-display text-2xl font-bold tracking-tight uppercase italic"
                      >
                        Shipping Address
                      </h2>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label
                          htmlFor="checkout-name"
                          className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
                        >
                          Full Name <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="checkout-name"
                          name="fullName"
                          type="text"
                          required
                          autoComplete="name"
                          placeholder="Aarav Sharma"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className={inputBaseClass}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="checkout-phone"
                          className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
                        >
                          Phone Number <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="checkout-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          required
                          autoComplete="tel"
                          placeholder="+91 98765 43210"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className={inputBaseClass}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="checkout-email"
                          className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
                        >
                          Email <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="checkout-email"
                          name="email"
                          type="email"
                          required
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          placeholder="aarav@sharkedge.in"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={inputBaseClass}
                        />
                      </div>

                      {/* Pincode + Check Pincode Button */}
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label
                          htmlFor="checkout-pincode"
                          className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
                        >
                          Pincode <span aria-hidden="true">*</span>
                        </label>
                        <div className="flex flex-col gap-2.5 sm:flex-row">
                          <input
                            id="checkout-pincode"
                            name="pincode"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            required
                            autoComplete="postal-code"
                            placeholder="400001"
                            value={pincode}
                            onChange={(e) => {
                              setPincode(e.target.value);
                              if (pincodeStatus.type !== "idle") {
                                setPincodeStatus({ type: "idle", message: "" });
                              }
                            }}
                            className={inputBaseClass}
                          />
                          <button
                            type="button"
                            onClick={handleCheckPincode}
                            className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#111111] bg-[#111111] px-5 py-3 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase transition-colors hover:border-[#FF3B30] hover:bg-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
                          >
                            <MapPin className="h-4 w-4" aria-hidden="true" />
                            <span>Check Pincode</span>
                          </button>
                        </div>

                        <div aria-live="polite" className="min-h-5">
                          {pincodeStatus.type === "valid" ? (
                            <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-700">
                              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{pincodeStatus.message}</span>
                            </p>
                          ) : pincodeStatus.type === "error" ? (
                            <p className="mt-1 font-mono text-xs font-semibold text-[#FF3B30]">
                              {pincodeStatus.message}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="checkout-city"
                          className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
                        >
                          City <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="checkout-city"
                          name="city"
                          type="text"
                          required
                          autoComplete="address-level2"
                          placeholder="Mumbai"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className={inputBaseClass}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="checkout-state"
                          className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
                        >
                          State <span aria-hidden="true">*</span>
                        </label>
                        <input
                          id="checkout-state"
                          name="state"
                          type="text"
                          required
                          autoComplete="address-level1"
                          placeholder="Maharashtra"
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className={inputBaseClass}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label
                          htmlFor="checkout-address"
                          className="font-mono text-xs font-bold tracking-[0.18em] text-[#111111] uppercase"
                        >
                          Full Address <span aria-hidden="true">*</span>
                        </label>
                        <textarea
                          id="checkout-address"
                          name="fullAddress"
                          rows={3}
                          required
                          autoComplete="street-address"
                          placeholder="Flat 402, Horizon Tower, Bandra West"
                          value={fullAddress}
                          onChange={(e) => setFullAddress(e.target.value)}
                          className="w-full rounded-xl border border-black/15 bg-[#F2F0EB]/55 px-4 py-3 text-base text-[#111111] placeholder:text-[#6B6B6B]/70 transition-colors focus:border-[#111111] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B30]"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Step 2: Payment Method */}
                  <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-bold text-white">
                          02
                        </span>
                        <h2 className="font-display text-2xl font-bold tracking-tight uppercase italic">
                          Payment Method
                        </h2>
                      </div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#6B6B6B] uppercase">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Mock Gateway
                      </span>
                    </div>

                    <fieldset className="mt-6">
                      <legend className="sr-only">Choose payment method</legend>
                      <div className="flex flex-col gap-3">
                        {PAYMENT_OPTIONS.map((option) => {
                          const inputId = `payment-${option.id}`;
                          const checked = paymentMethod === option.id;
                          return (
                            <label
                              key={option.id}
                              htmlFor={inputId}
                              className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${
                                checked
                                  ? "border-[#111111] bg-[#F2F0EB]/80"
                                  : "border-black/12 bg-white hover:border-black/35"
                              }`}
                            >
                              <div className="flex items-center gap-3.5">
                                <input
                                  id={inputId}
                                  type="radio"
                                  name="paymentMethod"
                                  value={option.id}
                                  checked={checked}
                                  onChange={() => setPaymentMethod(option.id)}
                                  className="h-4 w-4 cursor-pointer accent-[#FF3B30]"
                                />
                                <div>
                                  <p className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                                    {option.id === "upi" ? (
                                      <Smartphone
                                        className="h-4 w-4 text-[#FF3B30]"
                                        aria-hidden="true"
                                      />
                                    ) : option.id === "card" ? (
                                      <CreditCard
                                        className="h-4 w-4 text-[#111111]"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Banknote
                                        className="h-4 w-4 text-emerald-700"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span>{option.title}</span>
                                  </p>
                                  <p className="mt-0.5 text-xs text-[#6B6B6B]">
                                    {option.subtitle}
                                  </p>
                                </div>
                              </div>

                              <span className="hidden rounded-full border border-black/10 bg-white px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-[#111111] uppercase sm:inline-block">
                                {option.badge}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {formError ? (
                      <p
                        role="alert"
                        className="mt-4 font-mono text-xs font-semibold text-[#FF3B30]"
                      >
                        {formError}
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      className="mt-6 inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#FF3B30] px-8 py-3.5 font-mono text-xs font-bold tracking-[0.24em] text-white uppercase shadow-[0_14px_30px_rgba(255,59,48,0.28)] transition-colors hover:bg-[#e33227] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Place Order — ₹{grandTotal.toLocaleString("en-IN")}
                      </span>
                    </button>
                  </section>
                </form>

                {/* Right Side: Order Summary */}
                <aside
                  aria-label="Order summary"
                  className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8 lg:sticky lg:top-24"
                >
                  <div className="flex items-center justify-between border-b border-black/10 pb-4">
                    <h2 className="font-display text-2xl font-bold uppercase italic">
                      Order Summary
                    </h2>
                    <span className="font-mono text-xs font-bold text-[#6B6B6B] uppercase">
                      {totalItems} {totalItems === 1 ? "item" : "items"}
                    </span>
                  </div>

                  <ul className="mt-5 flex max-h-[340px] flex-col gap-3.5 overflow-y-auto pr-1">
                    {items.map(({ product, selectedSize, quantity }) => (
                      <li
                        key={`${product.id}-${selectedSize}`}
                        className="flex items-center gap-3.5 rounded-2xl border border-black/10 bg-[#F2F0EB]/55 p-3"
                      >
                        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            unoptimized={product.image.startsWith("data:")}
                            sizes="56px"
                            className="object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#FF3B30] uppercase">
                            {product.brand}
                          </p>
                          <p className="truncate font-display text-base font-bold text-[#111111] uppercase italic">
                            {product.name}
                          </p>
                          <p className="font-mono text-[11px] text-[#6B6B6B]">
                            Size {selectedSize} · Qty {quantity}
                          </p>
                        </div>
                        <p className="font-mono text-sm font-bold text-[#111111]">
                          ₹{(product.price * quantity).toLocaleString("en-IN")}
                        </p>
                      </li>
                    ))}
                  </ul>

                  {/* Apply Coupon */}
                  <div className="mt-5 border-t border-black/10 pt-5">
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <label htmlFor="checkout-coupon-input" className="sr-only">
                        Apply Coupon Code
                      </label>
                      <input
                        id="checkout-coupon-input"
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          if (couponFeedback.type === "error") {
                            setCouponFeedback({ type: "idle", message: "" });
                          }
                        }}
                        placeholder="Apply Coupon (e.g. SHARK10)"
                        className="min-h-10 flex-1 rounded-xl border border-black/15 bg-[#F2F0EB]/60 px-3 py-2 font-mono text-xs text-[#111111] uppercase placeholder:normal-case focus:border-[#FF5A1F] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-xl bg-[#111111] px-4 py-2 font-mono text-[11px] font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#FF5A1F]"
                      >
                        Apply
                      </button>
                    </form>

                    {activeCoupon ? (
                      <div className="mt-2.5 flex items-center justify-between rounded-xl bg-emerald-500/12 px-3 py-2 font-mono text-[11px] font-bold text-emerald-800">
                        <span className="inline-flex items-center gap-1.5">
                          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                          {activeCoupon.code} applied ({activeCoupon.discountPercent}% off)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            applyCouponCode(null);
                            setCouponFeedback({ type: "idle", message: "" });
                          }}
                          className="cursor-pointer underline hover:text-[#FF3B30]"
                        >
                          Remove
                        </button>
                      </div>
                    ) : couponFeedback.type === "error" ? (
                      <p
                        role="status"
                        className="mt-2 font-mono text-[11px] font-semibold text-[#FF3B30]"
                      >
                        {couponFeedback.message}
                      </p>
                    ) : null}
                  </div>

                  <dl className="mt-5 flex flex-col gap-3 border-t border-black/10 pt-5 font-mono text-xs">
                    <div className="flex items-center justify-between text-[#6B6B6B]">
                      <dt>Subtotal</dt>
                      <dd className="font-semibold text-[#111111]">
                        ₹{totalPrice.toLocaleString("en-IN")}
                      </dd>
                    </div>
                    {activeCoupon ? (
                      <div className="flex items-center justify-between text-emerald-700">
                        <dt>Discount ({activeCoupon.code})</dt>
                        <dd className="font-bold">
                          -₹{discountAmount.toLocaleString("en-IN")}
                        </dd>
                      </div>
                    ) : null}
                    <div className="flex items-center justify-between text-[#6B6B6B]">
                      <dt>Studio Shipping</dt>
                      <dd className="font-semibold text-[#111111]">
                        {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-t border-black/10 pt-3 text-base font-bold text-[#111111]">
                      <dt className="font-mono text-xs tracking-[0.2em] uppercase">
                        Total
                      </dt>
                      <dd className="text-2xl">
                        ₹{grandTotal.toLocaleString("en-IN")}
                      </dd>
                    </div>
                  </dl>
                </aside>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mock Razorpay / UPI Payment Gateway Native Modal */}
      <dialog
        ref={paymentDialogRef}
        aria-labelledby="gateway-title"
        onCancel={(event) => {
          if (gatewayPhase === "processing") {
            event.preventDefault();
          } else {
            handleCancelGateway();
          }
        }}
        className="m-auto w-[min(92vw,420px)] touch-none overflow-hidden rounded-3xl border border-white/15 bg-white p-0 text-[#111111] shadow-2xl backdrop:bg-slate-950/85 md:backdrop:bg-slate-950/75 md:backdrop:backdrop-blur-sm"
      >
        {/* Razorpay-inspired Top Merchant Header */}
        <div className="bg-[#0F172A] px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF3B30] font-display text-lg font-bold italic">
                SE
              </div>
              <div>
                <h1 id="gateway-title" className="text-sm font-bold tracking-wide">
                  Shark Edge Clothing
                </h1>
                <p className="font-mono text-[10px] tracking-wider text-slate-300 uppercase">
                  Razorpay Trusted Demo
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="font-mono text-[10px] text-slate-400 uppercase">
                Amount
              </p>
              <p className="font-mono text-lg font-bold">
                ₹{grandTotal.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/8 px-3.5 py-2 font-mono text-[11px] text-slate-200">
            <span>
              Method:{" "}
              {paymentMethod === "upi"
                ? "UPI (GPay / PhonePe)"
                : "Credit / Debit Card"}
            </span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
        </div>

        {/* Gateway Dynamic State */}
        <div className="flex min-h-[260px] flex-col items-center justify-center px-6 py-10 text-center">
          <AnimatePresence mode="wait">
            {gatewayPhase === "paid" ? (
              <motion.div
                key="gateway-paid"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                  <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-2xl font-bold tracking-tight text-[#111111] uppercase italic">
                  Payment Successful
                </p>
                <p className="mt-1.5 font-mono text-xs text-[#6B6B6B]">
                  Authorizing dispatch &amp; locking studio kit...
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="gateway-processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                <Loader2
                  className="h-12 w-12 animate-spin text-[#2563EB]"
                  aria-hidden="true"
                />
                <p className="mt-5 font-display text-2xl font-bold tracking-tight text-[#111111] uppercase italic">
                  Processing Payment...
                </p>
                <p className="mt-1.5 max-w-[260px] font-mono text-xs text-[#6B6B6B]">
                  Connecting securely to your{" "}
                  {paymentMethod === "upi" ? "UPI app" : "card issuer"}. Please
                  wait.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between border-t border-black/10 bg-[#F8FAFC] px-6 py-3 font-mono text-[10px] text-[#6B6B6B]">
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Secured by Razorpay Mock UI
          </span>
          <span>Demo Mode</span>
        </div>
      </dialog>
    </main>
  );
}
