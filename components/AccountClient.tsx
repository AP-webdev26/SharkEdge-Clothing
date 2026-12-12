"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  MapPin,
  Package,
  Plus,
  Truck,
  UserCheck,
} from "lucide-react";
import {
  useOrderStore,
  type OrderProgressStatus,
} from "@/lib/useOrderStore";

type AuthMode = "login" | "register";
type AccountTab = "profile" | "orders" | "addresses";

interface SavedAddress {
  id: string;
  label: string;
  recipient: string;
  line1: string;
  cityStatePin: string;
  phone: string;
  isDefault: boolean;
}

const INITIAL_ADDRESSES: SavedAddress[] = [
  {
    id: "addr-1",
    label: "Home · Bandra",
    recipient: "Aarav Sharma",
    line1: "402 Horizon Tower, Pali Hill, Bandra West",
    cityStatePin: "Mumbai, Maharashtra — 400050",
    phone: "+91 98765 43210",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Training Studio",
    recipient: "Aarav Sharma",
    line1: "Unit 14, Lower Parel Athletic Complex",
    cityStatePin: "Mumbai, Maharashtra — 400013",
    phone: "+91 98765 43210",
    isDefault: false,
  },
];

const ORDER_STEPS: OrderProgressStatus[] = [
  "Processing",
  "Shipped",
  "Delivered",
];

function getStepIndex(status: OrderProgressStatus): number {
  const idx = ORDER_STEPS.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export default function AccountClient() {
  const orders = useOrderStore((state) => state.orders);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<AccountTab>("orders");

  // Mock user profile state
  const [userName, setUserName] = useState("Aarav Sharma");
  const [userEmail, setUserEmail] = useState("aarav@sharkedge.in");
  const [userPhone, setUserPhone] = useState("+91 98765 43210");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Addresses state
  const [addresses, setAddresses] = useState<SavedAddress[]>(INITIAL_ADDRESSES);
  const [addingAddress, setAddingAddress] = useState(false);
  const [newAddrLabel, setNewAddrLabel] = useState("");
  const [newAddrLine, setNewAddrLine] = useState("");
  const [newAddrCityPin, setNewAddrCityPin] = useState("");

  function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");

    if (!userEmail.trim() || !password.trim()) {
      setAuthError("Please enter your email and password.");
      return;
    }

    if (authMode === "register" && !userName.trim()) {
      setAuthError("Please enter your full name to register.");
      return;
    }

    setIsLoggedIn(true);
    setPassword("");
  }

  function handleSetDefaultAddress(id: string) {
    setAddresses((prev) =>
      prev.map((addr) => ({ ...addr, isDefault: addr.id === id })),
    );
  }

  function handleAddAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newAddrLabel.trim() || !newAddrLine.trim() || !newAddrCityPin.trim()) {
      return;
    }
    const created: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: newAddrLabel.trim(),
      recipient: userName,
      line1: newAddrLine.trim(),
      cityStatePin: newAddrCityPin.trim(),
      phone: userPhone,
      isDefault: false,
    };
    setAddresses((prev) => [...prev, created]);
    setNewAddrLabel("");
    setNewAddrLine("");
    setNewAddrCityPin("");
    setAddingAddress(false);
  }

  const inputClass =
    "min-h-12 w-full rounded-xl border border-black/15 bg-[#F2F0EB]/60 px-4 py-3 text-base text-[#111111] placeholder:text-[#6B6B6B]/70 transition-colors focus:border-[#FF5A1F] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F]";

  if (!isLoggedIn) {
    return (
      <main className="mx-auto max-w-xl px-6 py-12 sm:px-8 lg:py-16">
        <div className="rounded-3xl border border-black/10 bg-white p-7 shadow-sm sm:p-10">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#FF5A1F] uppercase">
            Shark Edge Club
          </p>
          <h1 className="mt-2 font-display text-5xl leading-none font-bold tracking-tight uppercase italic">
            {authMode === "login" ? "Member Sign In" : "Create Account"}
          </h1>
          <p className="mt-2 text-sm text-[#6B6B6B]">
            Track limited drop dispatches, manage saved studio addresses, and
            access your order history.
          </p>

          {/* Login / Register Toggle */}
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-black/10 bg-[#F2F0EB]/70 p-1.5">
            <button
              type="button"
              aria-pressed={authMode === "login"}
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
              className={`min-h-10 cursor-pointer rounded-xl font-mono text-xs font-bold tracking-widest uppercase transition-colors ${
                authMode === "login"
                  ? "bg-[#111111] text-white shadow-sm"
                  : "text-[#6B6B6B] hover:text-[#111111]"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              aria-pressed={authMode === "register"}
              onClick={() => {
                setAuthMode("register");
                setAuthError("");
              }}
              className={`min-h-10 cursor-pointer rounded-xl font-mono text-xs font-bold tracking-widest uppercase transition-colors ${
                authMode === "register"
                  ? "bg-[#111111] text-white shadow-sm"
                  : "text-[#6B6B6B] hover:text-[#111111]"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 flex flex-col gap-4">
            {authMode === "register" ? (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="auth-name"
                  className="font-mono text-xs font-bold tracking-[0.18em] uppercase"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className={inputClass}
                />
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-email"
                className="font-mono text-xs font-bold tracking-[0.18em] uppercase"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="aarav@sharkedge.in"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-password"
                className="font-mono text-xs font-bold tracking-[0.18em] uppercase"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    authMode === "login" ? "current-password" : "new-password"
                  }
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter any demo password"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#6B6B6B] hover:text-[#111111]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {authError ? (
              <p
                role="alert"
                className="font-mono text-xs font-semibold text-[#FF3B30]"
              >
                {authError}
              </p>
            ) : null}

            <button
              type="submit"
              className="mt-2 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#FF5A1F] px-6 py-3 font-mono text-xs font-bold tracking-[0.22em] text-white uppercase shadow-[0_12px_28px_rgba(255,90,31,0.28)] transition-colors hover:bg-[#e54b12]"
            >
              {authMode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="mt-5 border-t border-black/10 pt-5 text-center">
            <button
              type="button"
              onClick={() => setIsLoggedIn(true)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-[#F2F0EB]/70 px-5 py-2 font-mono text-xs font-bold tracking-widest text-[#111111] uppercase transition-colors hover:border-[#111111]"
            >
              <UserCheck className="h-4 w-4 text-[#FF5A1F]" aria-hidden="true" />
              <span>Instant Demo Member Login</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 sm:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-black/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#111111] font-display text-2xl font-bold text-white italic">
            {userName
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.26em] text-[#FF5A1F] uppercase">
              Apex Member
            </p>
            <h1 className="mt-1 font-display text-4xl leading-none font-bold tracking-tight uppercase italic sm:text-5xl">
              {userName}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#6B6B6B]">
              {userEmail}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsLoggedIn(false)}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 self-start rounded-full border border-black/15 bg-white px-5 py-2 font-mono text-xs font-bold tracking-widest text-[#111111] uppercase transition-colors hover:border-[#FF3B30] hover:text-[#FF3B30] md:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Accessible Tablist */}
      <div
        role="tablist"
        aria-label="Account sections"
        className="mt-6 flex gap-6 overflow-x-auto border-b border-black/10"
      >
        {(
          [
            { id: "orders", label: `Order History (${orders.length})` },
            { id: "profile", label: "Profile" },
            { id: "addresses", label: `Saved Addresses (${addresses.length})` },
          ] as { id: AccountTab; label: string }[]
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`relative min-h-11 shrink-0 cursor-pointer px-1 pb-3 font-mono text-xs font-bold tracking-[0.2em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A1F] ${
                selected
                  ? "text-[#FF5A1F] after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-[#FF5A1F]"
                  : "text-[#6B6B6B] hover:text-[#111111]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="mt-8">
        {/* Order History Panel */}
        <div
          role="tabpanel"
          aria-labelledby="tab-orders"
          hidden={activeTab !== "orders"}
        >
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-black/10 bg-white p-10 text-center shadow-sm">
              <p className="font-display text-3xl font-bold uppercase italic">
                No Orders Placed Yet
              </p>
              <p className="mt-2 text-sm text-[#6B6B6B]">
                Complete a mock checkout to see live order tracking here.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#FF5A1F] px-7 py-2.5 font-mono text-xs font-bold tracking-widest text-white uppercase"
              >
                Shop Collection
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {orders.map((order) => {
                const currentIdx = getStepIndex(order.status);
                const progressWidth =
                  currentIdx === 0 ? "18%" : currentIdx === 1 ? "58%" : "100%";

                return (
                  <article
                    key={order.id}
                    className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h2 className="font-display text-2xl font-bold uppercase italic">
                            Order {order.id}
                          </h2>
                          <span
                            className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase ${
                              order.status === "Delivered"
                                ? "bg-emerald-500/12 text-emerald-700"
                                : order.status === "Shipped"
                                  ? "bg-blue-500/12 text-blue-700"
                                  : "bg-[#FF5A1F]/12 text-[#FF5A1F]"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-xs text-[#6B6B6B]">
                          Placed on {order.createdAt} · Est. Delivery:{" "}
                          {order.estimatedDelivery}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-mono text-[10px] font-bold tracking-widest text-[#6B6B6B] uppercase">
                          {order.paymentStatus}
                        </p>
                        <p className="mt-0.5 font-mono text-xl font-bold text-[#111111]">
                          ₹{order.total.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {/* Progress Bar (Processing -> Shipped -> Delivered) */}
                    <div className="mt-6 rounded-2xl border border-black/10 bg-[#F2F0EB]/60 p-5">
                      <div className="relative mb-3 h-2 w-full overflow-hidden rounded-full bg-black/10">
                        <div
                          style={{ width: progressWidth }}
                          className="h-full rounded-full bg-[#FF5A1F] transition-all duration-500"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {ORDER_STEPS.map((stepName, idx) => {
                          const reached = idx <= currentIdx;
                          return (
                            <div
                              key={stepName}
                              className={`flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase ${
                                idx === 1
                                  ? "justify-center"
                                  : idx === 2
                                    ? "justify-end"
                                    : "justify-start"
                              } ${reached ? "text-[#111111]" : "text-[#6B6B6B]/60"}`}
                            >
                              {idx === 0 ? (
                                <Package
                                  className={`h-3.5 w-3.5 ${
                                    reached ? "text-[#FF5A1F]" : ""
                                  }`}
                                  aria-hidden="true"
                                />
                              ) : idx === 1 ? (
                                <Truck
                                  className={`h-3.5 w-3.5 ${
                                    reached ? "text-[#FF5A1F]" : ""
                                  }`}
                                  aria-hidden="true"
                                />
                              ) : (
                                <CheckCircle2
                                  className={`h-3.5 w-3.5 ${
                                    reached ? "text-emerald-600" : ""
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                              <span>{stepName}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Order Items */}
                    <ul className="mt-5 flex flex-col gap-3">
                      {order.items.map(({ product, selectedSize, quantity }) => (
                        <li
                          key={`${order.id}-${product.id}-${selectedSize}`}
                          className="flex items-center justify-between gap-4 rounded-2xl border border-black/8 bg-[#F7F6F3] p-3"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-white p-1">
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
                              <p className="font-mono text-[10px] font-bold tracking-widest text-[#6B6B6B] uppercase">
                                {product.brand}
                              </p>
                              <Link
                                href={`/product/${product.id}`}
                                className="font-display text-lg font-bold text-[#111111] uppercase italic hover:text-[#FF5A1F]"
                              >
                                {product.name}
                              </Link>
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
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Profile Panel */}
        <div
          role="tabpanel"
          aria-labelledby="tab-profile"
          hidden={activeTab !== "profile"}
        >
          <div className="max-w-2xl rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-2xl font-bold uppercase italic">
              Profile Details
            </h2>
            <p className="mt-1 text-sm text-[#6B6B6B]">
              Update your Shark Edge contact and drop-alert preferences.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profile-name"
                  className="font-mono text-xs font-bold tracking-wider uppercase"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profile-phone"
                  className="font-mono text-xs font-bold tracking-wider uppercase"
                >
                  Phone
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="profile-email"
                  className="font-mono text-xs font-bold tracking-wider uppercase"
                >
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-black/10 bg-[#F2F0EB]/65 p-4 font-mono text-xs text-[#6B6B6B]">
              Membership Tier:{" "}
              <span className="font-bold text-[#FF5A1F]">
                APEX CLUB · Early Limited Drop Access
              </span>
            </div>
          </div>
        </div>

        {/* Saved Addresses Panel */}
        <div
          role="tabpanel"
          aria-labelledby="tab-addresses"
          hidden={activeTab !== "addresses"}
        >
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {addresses.map((addr) => (
                <article
                  key={addr.id}
                  className={`flex flex-col justify-between rounded-3xl border bg-white p-6 shadow-sm ${
                    addr.isDefault ? "border-[#FF5A1F]" : "border-black/10"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-[#111111] uppercase">
                        <MapPin
                          className="h-3.5 w-3.5 text-[#FF5A1F]"
                          aria-hidden="true"
                        />
                        {addr.label}
                      </span>
                      {addr.isDefault ? (
                        <span className="rounded-full bg-[#FF5A1F]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FF5A1F] uppercase">
                          Default
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-4 font-display text-xl font-bold uppercase italic">
                      {addr.recipient}
                    </p>
                    <p className="mt-1 text-sm text-[#6B6B6B]">{addr.line1}</p>
                    <p className="text-sm text-[#6B6B6B]">
                      {addr.cityStatePin}
                    </p>
                    <p className="mt-2 font-mono text-xs text-[#111111]">
                      {addr.phone}
                    </p>
                  </div>

                  {!addr.isDefault ? (
                    <button
                      type="button"
                      onClick={() => handleSetDefaultAddress(addr.id)}
                      className="mt-5 inline-flex min-h-9 w-fit cursor-pointer items-center rounded-full border border-black/15 px-4 py-1.5 font-mono text-[11px] font-bold tracking-wider uppercase transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
                    >
                      Set as Default
                    </button>
                  ) : null}
                </article>
              ))}
            </div>

            {addingAddress ? (
              <form
                onSubmit={handleAddAddress}
                className="max-w-2xl rounded-3xl border border-black/10 bg-white p-6 shadow-sm"
              >
                <h3 className="font-display text-2xl font-bold uppercase italic">
                  Add New Address
                </h3>
                <div className="mt-4 flex flex-col gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Label (e.g., Gym Locker / Parents Home)"
                    value={newAddrLabel}
                    onChange={(e) => setNewAddrLabel(e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Street Address"
                    value={newAddrLine}
                    onChange={(e) => setNewAddrLine(e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    required
                    placeholder="City, State — Pincode"
                    value={newAddrCityPin}
                    onChange={(e) => setNewAddrCityPin(e.target.value)}
                    className={inputClass}
                  />
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="inline-flex min-h-10 cursor-pointer items-center rounded-xl bg-[#FF5A1F] px-5 py-2 font-mono text-xs font-bold tracking-widest text-white uppercase"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingAddress(false)}
                      className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-black/15 px-5 py-2 font-mono text-xs font-bold tracking-widest uppercase"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => setAddingAddress(true)}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-5 py-2 font-mono text-xs font-bold tracking-widest uppercase shadow-sm transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add New Address</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
