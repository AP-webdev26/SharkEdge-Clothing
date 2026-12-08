"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2, X } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { GarmentSize } from "@/components/RightPanel";
import type { Product } from "@/lib/products";

export interface CartItem {
  key: string;
  product: Product;
  size: GarmentSize;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CartItem[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
}

export default function CartDrawer({
  open,
  onOpenChange,
  items,
  onUpdateQuantity,
  onRemoveItem,
}: CartDrawerProps) {
  const [checkedOut, setCheckedOut] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Drawer
      direction="right"
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setCheckedOut(false);
        onOpenChange(nextOpen);
      }}
    >
      <DrawerContent className="bg-white text-[#111111]">
        <DrawerHeader className="flex flex-row items-start justify-between border-b border-black/10">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#FF3B30] uppercase">
              Shark Edge Bag
            </p>
            <DrawerTitle className="mt-1">
              Your Kit ({totalCount})
            </DrawerTitle>
            <DrawerDescription className="mt-1 text-[#6B6B6B]">
              Curated studio pieces ready for dispatch.
            </DrawerDescription>
          </div>

          <DrawerClose asChild>
            <button
              type="button"
              aria-label="Close bag drawer"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-[#F2F0EB] text-[#111111] transition-colors hover:border-[#FF3B30] hover:bg-[#FF3B30] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </DrawerClose>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
              <p className="font-display text-2xl font-bold tracking-tight text-[#111111] uppercase italic">
                Bag Is Empty
              </p>
              <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-[#6B6B6B]">
                Explore the 3D runway ring and add any look to build your kit.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {items.map(({ key, product, size, quantity }) => (
                <li
                  key={key}
                  className="flex gap-4 rounded-xl border border-black/10 bg-[#F2F0EB]/70 p-3.5 shadow-sm"
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-white p-1.5">
                    <Image
                      src={product.image}
                      alt={`${product.brand} ${product.name}`}
                      fill
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.22em] text-[#FF3B30] uppercase">
                          {product.brand}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg font-bold tracking-tight text-[#111111] uppercase italic">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] text-[#6B6B6B]">
                          Size: {size}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => {
                          setCheckedOut(false);
                          onRemoveItem(key);
                        }}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6B6B6B] transition-colors hover:text-[#FF3B30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-black/10 bg-white">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${product.name}`}
                          onClick={() => {
                            setCheckedOut(false);
                            onUpdateQuantity(key, -1);
                          }}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-l-full text-[#111111] transition-colors hover:bg-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111111]"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-7 text-center font-mono text-xs font-semibold text-[#111111]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.name}`}
                          onClick={() => {
                            setCheckedOut(false);
                            onUpdateQuantity(key, 1);
                          }}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-r-full text-[#111111] transition-colors hover:bg-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111111]"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-semibold text-[#111111]">
                        ₹{(product.price * quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <DrawerFooter className="border-t border-black/10 bg-[#F2F0EB]/65">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-[0.25em] text-[#6B6B6B] uppercase">
              Total
            </span>
            <span className="font-mono text-2xl font-bold text-[#111111]">
              ₹{subtotal.toLocaleString("en-IN")}
            </span>
          </div>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => setCheckedOut(true)}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#FF3B30] px-6 py-3.5 text-xs font-bold tracking-[0.24em] text-white uppercase shadow-[0_12px_28px_rgba(255,59,48,0.28)] transition-colors hover:bg-[#e33227] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            Checkout Now
          </button>

          {checkedOut && items.length > 0 ? (
            <p
              role="status"
              className="text-center text-xs font-medium text-[#FF3B30]"
            >
              Checkout initiated — Shark Edge demo order locked.
            </p>
          ) : null}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
