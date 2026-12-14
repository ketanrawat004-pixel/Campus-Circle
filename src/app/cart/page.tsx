"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CAMPUS_CONFIG, DELIVERY_RESTAURANTS } from "@/data/sampleData";
import { useAppState } from "@/lib/appState";
import { MapPinIcon, NonVegMark, VegMark } from "@/components/Icons";

export default function CartPage() {
  const router = useRouter();
  const { state, updateCartQuantity, clearCart, placeOrder } = useAppState();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (state.cart.items.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-[18px] font-bold text-neutral-900">Cart</h1>
        <section className="rounded-xl border border-neutral-200 bg-white p-6 text-center">
          <p className="text-sm font-semibold text-neutral-900">
            Your cart is empty
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            Choose an open gate drop and add dishes to place an order.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-[#FF5200] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#e54900]"
          >
            Browse today&apos;s drops
          </Link>
        </section>
      </div>
    );
  }

  const drop = state.drops.find((d) => d.id === state.cart.dropId);
  const restaurant = DELIVERY_RESTAURANTS.find(
    (r) => r.id === state.cart.restaurantId
  );

  const itemTotal = state.cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const studentsJoined = drop?.studentsJoined ?? 0;
  const isFreeDelivery = studentsJoined >= CAMPUS_CONFIG.freeDeliveryThreshold;
  const deliveryFee = isFreeDelivery ? 0 : CAMPUS_CONFIG.deliveryFee;
  const taxAmount = Math.round(itemTotal * CAMPUS_CONFIG.taxRate);
  const totalAmount = itemTotal + deliveryFee + taxAmount;
  const isClosed = !drop || drop.isClosed;

  const handleConfirmOrder = () => {
    if (isSubmitting || isClosed) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    const res = placeOrder();
    if (res.ok) {
      router.push(`/orders?id=${encodeURIComponent(res.orderId)}`);
    } else {
      setErrorMsg(res.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[18px] font-bold text-neutral-900">Cart</h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-neutral-600 underline hover:text-neutral-900"
        >
          Clear cart
        </button>
      </div>

      {/* Closed Drop Warning */}
      {isClosed && (
        <section className="rounded-xl border border-neutral-300 bg-neutral-50 p-4">
          <p className="text-xs font-bold text-neutral-900">
            This drop is closed
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            {drop
              ? `Orders for the ${drop.time} drop closed at ${drop.cutoffTime}. Clear your cart and choose an open drop.`
              : "The selected drop is no longer available."}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={clearCart}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800"
            >
              Clear cart
            </button>
            <Link
              href="/"
              className="rounded-lg bg-[#FF5200] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Pick open drop
            </Link>
          </div>
        </section>
      )}

      {/* Delivery & Drop Banner */}
      {drop && restaurant && (
        <section className="rounded-xl border border-neutral-200 bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5200]" />
              <div>
                <p className="text-xs font-semibold text-neutral-900">
                  {CAMPUS_CONFIG.hostelGate}
                </p>
                <p className="mt-0.5 text-xs text-neutral-600">
                  {drop.time} gate drop · Cut-off {drop.cutoffTime}
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="shrink-0 text-xs font-semibold text-[#FF5200]"
            >
              Change
            </Link>
          </div>

          <div
            className={`mt-3 rounded-lg border p-2.5 text-xs ${
              isFreeDelivery
                ? "border-[#FF5200] bg-[#FFF8F5] text-neutral-800"
                : "border-neutral-200 bg-neutral-50 text-neutral-700"
            }`}
          >
            <span className="font-semibold tabular-nums">
              {drop.studentsJoined}{" "}
              {drop.studentsJoined === 1 ? "student" : "students"} joined
            </span>
            {" · "}
            {isFreeDelivery ? (
              <span className="font-semibold text-[#FF5200]">
                Free delivery unlocked (₹{CAMPUS_CONFIG.deliveryFee} saved)
              </span>
            ) : (
              <span>
                {CAMPUS_CONFIG.freeDeliveryThreshold - drop.studentsJoined} more
                needed for ₹0 delivery
              </span>
            )}
          </div>
        </section>
      )}

      {/* Restaurant & Cart Items */}
      {restaurant && drop && (
        <section className="rounded-xl border border-neutral-200 bg-white">
          <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
            <p className="text-sm font-bold text-neutral-900">
              {restaurant.name}
            </p>
            <Link
              href={`/drop/${drop.id}/${restaurant.id}`}
              className="text-xs font-semibold text-[#FF5200]"
            >
              + Add items
            </Link>
          </div>

          <div className="divide-y divide-neutral-100">
            {state.cart.items.map((item) => (
              <div
                key={item.dishId}
                className="flex items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {item.isVeg ? (
                      <VegMark className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <NonVegMark className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {item.name}
                    </p>
                  </div>
                  <p className="mt-0.5 pl-5 text-xs tabular-nums text-neutral-500">
                    ₹{item.price} each
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-lg border border-neutral-300 bg-white">
                    <button
                      type="button"
                      aria-label={`Remove one ${item.name}`}
                      onClick={() => updateCartQuantity(item.dishId, -1)}
                      className="px-2.5 py-1 text-xs font-bold text-[#FF5200] hover:bg-neutral-50"
                    >
                      -
                    </button>
                    <span className="min-w-[20px] text-center text-xs font-semibold tabular-nums text-neutral-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add one ${item.name}`}
                      disabled={isClosed}
                      onClick={() => updateCartQuantity(item.dishId, 1)}
                      className="px-2.5 py-1 text-xs font-bold text-[#FF5200] hover:bg-neutral-50 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  <span className="w-12 text-right text-sm font-semibold tabular-nums text-neutral-900">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Price Breakup */}
      <section
        aria-label="Price breakup"
        className="rounded-xl border border-neutral-200 bg-white p-4"
      >
        <h2 className="text-sm font-bold text-neutral-900">Price breakup</h2>
        <div className="mt-3 space-y-2.5 text-xs text-neutral-700">
          <div className="flex items-center justify-between">
            <span>Item total</span>
            <span className="font-medium tabular-nums text-neutral-900">
              ₹{itemTotal}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>
              Delivery fee ({studentsJoined}/
              {CAMPUS_CONFIG.freeDeliveryThreshold} joined)
            </span>
            <span className="flex items-center gap-1.5 font-medium tabular-nums">
              {isFreeDelivery ? (
                <>
                  <span className="text-neutral-400 line-through">
                    ₹{CAMPUS_CONFIG.deliveryFee}
                  </span>
                  <span className="font-semibold text-[#FF5200]">
                    ₹0 (Free)
                  </span>
                </>
              ) : (
                <span className="text-neutral-900">₹{deliveryFee}</span>
              )}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Taxes (5%)</span>
            <span className="font-medium tabular-nums text-neutral-900">
              ₹{taxAmount}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-dashed border-neutral-300 pt-2.5 text-sm font-bold tabular-nums text-neutral-900">
            <span>To pay</span>
            <span>₹{totalAmount}</span>
          </div>
        </div>
      </section>

      {errorMsg && (
        <p className="rounded-xl border border-neutral-300 bg-neutral-50 p-3 text-xs font-medium text-neutral-900">
          {errorMsg}
        </p>
      )}

      {/* Sticky Bottom Place Order Bar */}
      <div className="sticky bottom-16 z-10 rounded-xl border border-neutral-200 bg-white p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-base font-bold tabular-nums text-neutral-900">
              ₹{totalAmount}
            </p>
            <p className="text-[11px] text-neutral-500">
              No payment needed in prototype
            </p>
          </div>
          <button
            type="button"
            disabled={isClosed || isSubmitting}
            onClick={handleConfirmOrder}
            className="flex-1 rounded-lg bg-[#FF5200] px-4 py-3 text-sm font-semibold text-white hover:bg-[#e54900] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500"
          >
            {isSubmitting ? "Placing order..." : "Confirm order"}
          </button>
        </div>
      </div>
    </div>
  );
}
