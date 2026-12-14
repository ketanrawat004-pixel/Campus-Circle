"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CAMPUS_CONFIG } from "@/data/sampleData";
import { useAppState } from "@/lib/appState";
import { ChevronRightIcon } from "@/components/Icons";

type ActivityTab = "orders" | "credits" | "bookings";

export default function ActivityPage() {
  const { state, hasEarnedTodayCredit } = useAppState();
  const [activeTab, setActiveTab] = useState<ActivityTab>("orders");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[18px] font-bold text-neutral-900">My Activity</h1>
        <p className="text-xs tabular-nums text-neutral-500">
          {state.orders.length}{" "}
          {state.orders.length === 1 ? "order" : "orders"} ·{" "}
          {state.weeklyCredits} of {CAMPUS_CONFIG.weeklyCreditGoal} credits this
          week · {state.bookings.length}{" "}
          {state.bookings.length === 1 ? "booking" : "bookings"}
        </p>
      </div>

      {/* Tab Selector */}
      <div
        role="tablist"
        aria-label="Activity sections"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "orders"}
          onClick={() => setActiveTab("orders")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            activeTab === "orders"
              ? "border border-neutral-200 bg-white text-neutral-900"
              : "text-neutral-600 hover:text-neutral-900"
          }`}
        >
          Orders ({state.orders.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "credits"}
          onClick={() => setActiveTab("credits")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            activeTab === "credits"
              ? "border border-neutral-200 bg-white text-neutral-900"
              : "text-neutral-600 hover:text-neutral-900"
          }`}
        >
          Credits ({state.creditEvents.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "bookings"}
          onClick={() => setActiveTab("bookings")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            activeTab === "bookings"
              ? "border border-neutral-200 bg-white text-neutral-900"
              : "text-neutral-600 hover:text-neutral-900"
          }`}
        >
          Bookings ({state.bookings.length})
        </button>
      </div>

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <section className="space-y-3">
          {state.orders.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 text-center">
              <p className="text-sm font-semibold text-neutral-900">
                No orders yet
              </p>
              <p className="mt-1 text-xs text-neutral-600">
                Place an order from an open gate drop to see it here.
              </p>
              <Link
                href="/"
                className="mt-4 inline-block rounded-lg bg-[#FF5200] px-4 py-2 text-xs font-semibold text-white"
              >
                Browse drops
              </Link>
            </div>
          ) : (
            state.orders.map((order) => {
              const itemCount = order.items.reduce(
                (sum, i) => sum + i.quantity,
                0
              );
              return (
                <Link
                  key={order.id}
                  href={`/orders?id=${encodeURIComponent(order.id)}`}
                  className="block rounded-xl border border-neutral-200 bg-white p-4 hover:border-[#FF5200]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900">
                        {order.restaurantName}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-600">
                        Week {order.week}, Day {order.day} · {order.dropTime} drop
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        order.status === "Collected"
                          ? "border border-neutral-200 bg-neutral-50 text-neutral-700"
                          : "bg-[#FF5200] text-white"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-2.5 text-xs">
                    <span className="font-medium tabular-nums text-neutral-700">
                      {itemCount} {itemCount === 1 ? "item" : "items"} · ₹
                      {order.totalAmount}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-neutral-900">
                      {order.status !== "Collected"
                        ? "Update status"
                        : order.creditAwarded
                          ? "+1 credit"
                          : "0 credits"}
                      <ChevronRightIcon className="h-3.5 w-3.5 text-neutral-400" />
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </section>
      )}

      {/* Credits Tab */}
      {activeTab === "credits" && (
        <section className="space-y-3">
          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <p className="text-xs text-neutral-500">
              Week {state.currentWeek} progress
            </p>
            <p className="mt-1 text-base font-bold tabular-nums text-neutral-900">
              {state.weeklyCredits} of {CAMPUS_CONFIG.weeklyCreditGoal} drops
              this week
            </p>
            <p className="mt-1 text-xs text-neutral-600">
              Today (Day {state.currentDay}):{" "}
              {hasEarnedTodayCredit ? "Credit earned" : "Credit available"} ·
              Voucher:{" "}
              {state.voucher.status === "available"
                ? "Unlocked"
                : state.voucher.status === "used"
                  ? "Used"
                  : "Locked"}
            </p>
          </div>

          {state.creditEvents.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 text-center">
              <p className="text-sm font-semibold text-neutral-900">
                No credits earned yet
              </p>
              <p className="mt-1 text-xs text-neutral-600">
                Only orders marked &ldquo;Collected&rdquo; add 1 credit (max 1
                per day).
              </p>
            </div>
          ) : (
            state.creditEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-neutral-900">
                    {event.restaurantName}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-600">
                    Week {event.week}, Day {event.day} · {event.dropTime} drop
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    Order #{event.orderId}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-[#FF5200] bg-[#FFF8F5] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#FF5200]">
                  +{event.amount} credit
                </span>
              </div>
            ))
          )}
        </section>
      )}

      {/* Bookings Tab */}
      {activeTab === "bookings" && (
        <section className="space-y-3">
          {state.bookings.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 text-center">
              <p className="text-sm font-semibold text-neutral-900">
                No Dineout bookings yet
              </p>
              <p className="mt-1 text-xs text-neutral-600">
                Unlock a weekend Dineout voucher at 3 drop credits to book a
                table.
              </p>
            </div>
          ) : (
            state.bookings.map((booking) => (
              <div
                key={booking.id}
                className="rounded-xl border border-neutral-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      {booking.restaurantName}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-600">
                      {booking.day}, {booking.time} · Group of{" "}
                      {booking.groupSize}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      {booking.restaurantArea} · Week {booking.week}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-semibold tabular-nums text-neutral-900">
                    {booking.code}
                  </span>
                </div>
                <p className="mt-2.5 border-t border-neutral-100 pt-2 text-xs text-neutral-600">
                  Voucher applied: {booking.voucherLabel} (Used)
                </p>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
