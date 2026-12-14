"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CAMPUS_CONFIG,
  ORDER_STATUS_SEQUENCE,
  OrderStatus,
} from "@/data/sampleData";
import { useAppState } from "@/lib/appState";
import { CheckIcon, ChevronLeftIcon } from "@/components/Icons";

const NEXT_STEP_LABEL: Record<string, string> = {
  Placed: "Mark as Preparing",
  Preparing: "Mark as At hostel gate",
  "At hostel gate": "Confirm Collected",
};

const STATUS_SUBTITLE: Record<OrderStatus, string> = {
  Placed: "Order placed for this gate drop",
  Preparing: "Kitchen is preparing your order",
  "At hostel gate": `Drop arrived at ${CAMPUS_CONFIG.hostelGate}`,
  Collected: "Picked up at hostel gate",
};

function OrderStatusContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id") ?? "";
  const { state, advanceOrderStatus } = useAppState();

  const order = state.orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Back to Home
        </Link>
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <h1 className="text-base font-bold text-neutral-900">
            Order not found
          </h1>
          <p className="mt-1 text-xs text-neutral-600">
            {orderId
              ? `We could not find order ${orderId} in saved activity.`
              : "No order ID was provided."}
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-[#FF5200] px-4 py-2 text-xs font-semibold text-white"
          >
            Go to Home
          </Link>
        </div>
      </div>
    );
  }

  const currentIdx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
  const isCollected = order.status === "Collected";
  const nextLabel = NEXT_STEP_LABEL[order.status];

  return (
    <div className="space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900"
      >
        <ChevronLeftIcon className="h-4 w-4" />
        Back to Home
      </Link>

      {/* Live Status Hero */}
      <section className="rounded-xl border border-neutral-200 bg-white p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-neutral-500">Order #{order.id}</p>
            <h1 className="mt-1 text-[18px] font-bold text-neutral-900">
              {order.status}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-600">
              {STATUS_SUBTITLE[order.status]}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium tabular-nums ${
              isCollected
                ? "border border-neutral-300 bg-neutral-100 text-neutral-800"
                : "bg-[#FF5200] text-white"
            }`}
          >
            {order.dropTime} drop
          </span>
        </div>

        <div className="mt-3 border-t border-neutral-100 pt-2.5 text-xs text-neutral-600">
          <span className="font-semibold text-neutral-900">
            {order.restaurantName}
          </span>{" "}
          · Week {order.week}, Day {order.day}
        </div>
      </section>

      {/* Connected 4-Stage Status Timeline */}
      <section
        aria-label="Order status timeline"
        className="rounded-xl border border-neutral-200 bg-white p-4"
      >
        <h2 className="text-sm font-bold text-neutral-900">Order status</h2>

        <ol className="mt-4">
          {ORDER_STATUS_SEQUENCE.map((step, index) => {
            const reached = index <= currentIdx;
            const isCurrent = index === currentIdx;
            const isLast = index === ORDER_STATUS_SEQUENCE.length - 1;
            return (
              <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-3 top-6 h-[calc(100%-24px)] w-0.5 ${
                      index < currentIdx ? "bg-[#FF5200]" : "bg-neutral-200"
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${
                    reached
                      ? "border-[#FF5200] bg-[#FF5200] text-white"
                      : "border-neutral-300 bg-white text-neutral-400"
                  }`}
                >
                  {reached ? <CheckIcon className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pt-0.5">
                  <p
                    className={`text-sm ${
                      isCurrent
                        ? "font-bold text-neutral-900"
                        : reached
                          ? "font-medium text-neutral-800"
                          : "text-neutral-400"
                    }`}
                  >
                    {step}
                  </p>
                  {isCurrent && (
                    <span className="rounded bg-[#FFF8F5] px-2 py-0.5 text-[11px] font-semibold text-[#FF5200]">
                      Current
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {!isCollected && nextLabel && (
          <div className="mt-4 border-t border-neutral-100 pt-4">
            <button
              type="button"
              onClick={() => advanceOrderStatus(order.id, order.status)}
              className="w-full rounded-lg bg-[#FF5200] px-4 py-3 text-sm font-semibold text-white hover:bg-[#e54900]"
            >
              {nextLabel}
            </button>
          </div>
        )}
      </section>

      {/* Credit Status Box */}
      <section
        aria-label="Drop credit status"
        className={`rounded-xl border p-4 ${
          order.creditAwarded
            ? "border-[#FF5200] bg-[#FFF8F5]"
            : "border-neutral-200 bg-neutral-50"
        }`}
      >
        <h2 className="text-xs font-semibold text-neutral-700">Drop credit</h2>
        {!isCollected ? (
          <p className="mt-1 text-xs text-neutral-600">
            0 credits added yet. Only &ldquo;Collected&rdquo; adds 1 credit (max
            1 credit per day).
          </p>
        ) : (
          <div className="mt-1 space-y-2">
            <p className="text-sm font-semibold text-neutral-900">
              {order.creditAwarded
                ? "+1 credit added"
                : "Collected (0 credits added)"}
            </p>
            <p className="text-xs text-neutral-700">
              {order.creditNote ??
                `${state.weeklyCredits} of ${CAMPUS_CONFIG.weeklyCreditGoal} drops this week.`}
            </p>
            {state.voucher.status === "available" && (
              <div className="pt-1">
                <Link
                  href="/dineout"
                  className="inline-block rounded-lg bg-[#FF5200] px-3 py-2 text-xs font-semibold text-white hover:bg-[#e54900]"
                >
                  Use weekend Dineout voucher
                </Link>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Order Summary */}
      <section className="rounded-xl border border-neutral-200 bg-white p-4">
        <h2 className="text-sm font-bold text-neutral-900">Order summary</h2>
        <div className="mt-3 space-y-2 text-xs text-neutral-700">
          {order.items.map((item) => (
            <div key={item.dishId} className="flex justify-between gap-2">
              <span className="font-medium">
                {item.quantity} x {item.name}
              </span>
              <span className="font-medium tabular-nums text-neutral-900">
                ₹{item.price * item.quantity}
              </span>
            </div>
          ))}
          <div className="border-t border-neutral-100 pt-2">
            <div className="flex justify-between">
              <span>Item total</span>
              <span className="tabular-nums">₹{order.itemTotal}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span>
                Delivery fee ({order.studentsJoinedAtOrder} joined)
              </span>
              <span
                className={`tabular-nums ${
                  order.deliveryFee === 0 ? "font-semibold text-[#FF5200]" : ""
                }`}
              >
                {order.deliveryFee === 0 ? "₹0 (Free)" : `₹${order.deliveryFee}`}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span>Taxes (5%)</span>
              <span className="tabular-nums">₹{order.taxAmount}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-dashed border-neutral-300 pt-2 text-sm font-bold tabular-nums text-neutral-900">
              <span>Total</span>
              <span>₹{order.totalAmount}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/"
          className="rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-center text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
        >
          Back to Home
        </Link>
        <Link
          href="/activity"
          className="rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-center text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
        >
          My Activity
        </Link>
      </div>
    </div>
  );
}

export default function OrderStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-24 rounded-xl border border-neutral-200 bg-neutral-50" />
          <div className="h-44 rounded-xl border border-neutral-200 bg-neutral-50" />
        </div>
      }
    >
      <OrderStatusContent />
    </Suspense>
  );
}
