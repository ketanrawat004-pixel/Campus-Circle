"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CAMPUS_CONFIG,
  DELIVERY_RESTAURANTS,
  DeliveryRestaurant,
} from "@/data/sampleData";
import { useAppState } from "@/lib/appState";
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  UsersIcon,
} from "@/components/Icons";

export default function HomePage() {
  const { state, hasEarnedTodayCredit } = useAppState();
  const [dropSheetRestaurant, setDropSheetRestaurant] =
    useState<DeliveryRestaurant | null>(null);

  const activeOrders = state.orders.filter(
    (order) => order.status !== "Collected"
  );
  const latestActiveOrder = activeOrders[0];

  return (
    <div className="space-y-5">
      {/* Weekly Credits & Dineout Reward Tracker */}
      <section
        aria-label="Weekly drop credits"
        className="rounded-xl border border-neutral-200 bg-white p-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-neutral-500">This week</p>
            <h1 className="mt-0.5 text-[18px] font-bold tabular-nums text-neutral-900">
              {state.weeklyCredits} of {CAMPUS_CONFIG.weeklyCreditGoal} drops
              this week
            </h1>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              state.voucher.status === "available"
                ? "bg-[#FF5200] text-white"
                : "border border-neutral-200 bg-neutral-50 text-neutral-700"
            }`}
          >
            {state.voucher.status === "available"
              ? "Voucher ready"
              : state.voucher.status === "used"
                ? "Voucher used"
                : `${CAMPUS_CONFIG.weeklyCreditGoal - state.weeklyCredits} left`}
          </span>
        </div>

        {/* 3-Step Milestone Track */}
        <div
          className="mt-3.5 flex items-center gap-2"
          role="progressbar"
          aria-valuenow={state.weeklyCredits}
          aria-valuemin={0}
          aria-valuemax={CAMPUS_CONFIG.weeklyCreditGoal}
        >
          {[1, 2, 3].map((step) => {
            const filled = step <= state.weeklyCredits;
            return (
              <div key={step} className="flex flex-1 items-center gap-1.5">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums ${
                    filled
                      ? "border-[#FF5200] bg-[#FF5200] text-white"
                      : "border-neutral-300 bg-white text-neutral-500"
                  }`}
                >
                  {filled ? <CheckIcon className="h-3.5 w-3.5" /> : step}
                </div>
                <div
                  className={`h-1.5 flex-1 rounded-full ${
                    filled ? "bg-[#FF5200]" : "bg-neutral-200"
                  }`}
                />
              </div>
            );
          })}
          <span className="shrink-0 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px] font-medium text-neutral-700">
            25% off
          </span>
        </div>

        {state.voucher.status === "available" ? (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#FF5200] bg-[#FFF8F5] p-3">
            <p className="text-xs font-medium text-neutral-800">
              Weekend Dineout voucher unlocked (
              {CAMPUS_CONFIG.voucherDiscountPercent}% off, max ₹
              {CAMPUS_CONFIG.voucherMaxDiscount}).
            </p>
            <Link
              href="/dineout"
              className="shrink-0 rounded-lg bg-[#FF5200] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e54900]"
            >
              Book table
            </Link>
          </div>
        ) : state.voucher.status === "used" ? (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            <p className="text-xs text-neutral-700">
              This week&apos;s Dineout voucher is used.
            </p>
            <Link
              href="/dineout"
              className="shrink-0 text-xs font-semibold text-[#FF5200]"
            >
              View booking
            </Link>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-2.5 text-xs">
            <span className="text-neutral-600">
              1 credit per day on collection. 3 unlock Dineout (max ₹
              {CAMPUS_CONFIG.voucherMaxDiscount}).
            </span>
            <span
              className={`shrink-0 font-medium ${
                hasEarnedTodayCredit ? "text-neutral-500" : "text-[#FF5200]"
              }`}
            >
              {hasEarnedTodayCredit
                ? "Today's credit: earned"
                : "Today's credit: available"}
            </span>
          </div>
        )}
      </section>

      {/* Active Order Live Strip */}
      {latestActiveOrder && (
        <Link
          href={`/orders?id=${encodeURIComponent(latestActiveOrder.id)}`}
          aria-label="Active order"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#FF5200] bg-[#FFF8F5] p-3.5"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#FF5200] px-2 py-0.5 text-[11px] font-semibold text-white">
                {latestActiveOrder.status}
              </span>
              <span className="text-xs text-neutral-600">
                {latestActiveOrder.dropTime} drop
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-semibold text-neutral-900">
              {latestActiveOrder.restaurantName}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#FF5200] px-3 py-2 text-xs font-semibold text-white">
            Track
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}

      {/* Section Divider */}
      <div className="-mx-4 h-2 bg-neutral-100" aria-hidden="true" />

      {/* Today's Gate Drops */}
      <section aria-label="Today's gate drops" className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-neutral-900">
            Today&apos;s gate drops
          </h2>
          <p className="text-xs text-neutral-500">
            Free delivery if {CAMPUS_CONFIG.freeDeliveryThreshold} or more
            students join
          </p>
        </div>

        <div className="space-y-3">
          {state.drops.map((drop) => {
            const needed = Math.max(
              0,
              CAMPUS_CONFIG.freeDeliveryThreshold - drop.studentsJoined
            );
            const isFree =
              drop.studentsJoined >= CAMPUS_CONFIG.freeDeliveryThreshold;
            const filledSegments = Math.min(
              CAMPUS_CONFIG.freeDeliveryThreshold,
              drop.studentsJoined
            );

            return (
              <Link
                key={drop.id}
                href={`/drop/${drop.id}`}
                className={`block rounded-xl border p-4 transition-colors ${
                  drop.isClosed
                    ? "border-neutral-200 bg-neutral-50"
                    : "border-neutral-200 bg-white hover:border-[#FF5200]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[17px] font-bold tabular-nums text-neutral-900">
                        {drop.time}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          drop.isClosed
                            ? "border border-neutral-300 bg-white text-neutral-500"
                            : "border border-[#FF5200] bg-[#FFF8F5] text-[#FF5200]"
                        }`}
                      >
                        {drop.isClosed ? "Closed" : "Open"}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-neutral-600">
                      <span>{drop.label}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <ClockIcon className="h-3.5 w-3.5 text-neutral-400" />
                        Cut-off {drop.cutoffTime}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`mt-0.5 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      drop.isClosed
                        ? "text-neutral-400"
                        : "bg-neutral-100 text-neutral-900"
                    }`}
                  >
                    {drop.isClosed ? "Closed" : "Order"}
                    <ChevronRightIcon className="h-3.5 w-3.5" />
                  </span>
                </div>

                {/* Free delivery progress meter */}
                <div className="mt-3 border-t border-neutral-100 pt-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium tabular-nums text-neutral-800">
                      <UsersIcon className="h-3.5 w-3.5 text-neutral-500" />
                      {drop.studentsJoined}{" "}
                      {drop.studentsJoined === 1 ? "student" : "students"}{" "}
                      joined
                    </span>
                    {drop.isClosed ? (
                      <span className="text-neutral-500">
                        Cut-off passed at {drop.cutoffTime}
                      </span>
                    ) : isFree ? (
                      <span className="font-semibold text-[#FF5200]">
                        Free delivery unlocked
                      </span>
                    ) : (
                      <span className="text-neutral-600">
                        ₹{CAMPUS_CONFIG.deliveryFee} delivery · {needed} more
                        for free
                      </span>
                    )}
                  </div>

                  {!drop.isClosed && (
                    <div className="mt-2 grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 rounded-full ${
                            idx <= filledSegments
                              ? "bg-[#FF5200]"
                              : "bg-neutral-200"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section Divider */}
      <div className="-mx-4 h-2 bg-neutral-100" aria-hidden="true" />

      {/* Kitchens Preview Rail */}
      <section aria-label="Kitchens delivering to gate" className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-neutral-900">
            Campus kitchens
          </h2>
          <p className="text-xs text-neutral-500">
            Tap a kitchen to pick an open drop
          </p>
        </div>

        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
          {DELIVERY_RESTAURANTS.map((restaurant) => {
            const minPrice = Math.min(...restaurant.dishes.map((d) => d.price));
            return (
              <button
                key={restaurant.id}
                type="button"
                onClick={() => setDropSheetRestaurant(restaurant)}
                className="w-[152px] shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-white text-left hover:border-[#FF5200]"
              >
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  width={152}
                  height={112}
                  className="h-28 w-full border-b border-neutral-100 object-cover"
                />
                <div className="p-2.5">
                  <p className="truncate text-[13px] font-semibold text-neutral-900">
                    {restaurant.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-neutral-500">
                    {restaurant.cuisine}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold tabular-nums text-neutral-800">
                    From ₹{minPrice}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Drop Picker Sheet when tapping a kitchen from Home */}
      {dropSheetRestaurant && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="choose-drop-sheet-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
        >
          <div className="w-full max-w-[390px] rounded-xl border border-neutral-200 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2
                  id="choose-drop-sheet-title"
                  className="text-base font-bold text-neutral-900"
                >
                  Choose a drop for {dropSheetRestaurant.name}
                </h2>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {dropSheetRestaurant.cuisine}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDropSheetRestaurant(null)}
                className="rounded-md border border-neutral-200 px-2 py-1 text-xs font-medium text-neutral-600"
              >
                Close
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {state.drops.map((drop) => {
                const isFree =
                  drop.studentsJoined >= CAMPUS_CONFIG.freeDeliveryThreshold;
                if (drop.isClosed) {
                  return (
                    <div
                      key={drop.id}
                      className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-500"
                    >
                      <span>
                        {drop.time} · Closed (cut-off {drop.cutoffTime})
                      </span>
                      <span className="font-medium">Closed</span>
                    </div>
                  );
                }

                return (
                  <Link
                    key={drop.id}
                    href={`/drop/${drop.id}/${dropSheetRestaurant.id}`}
                    onClick={() => setDropSheetRestaurant(null)}
                    className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-3 hover:border-[#FF5200]"
                  >
                    <div>
                      <p className="text-sm font-semibold tabular-nums text-neutral-900">
                        {drop.time} drop
                      </p>
                      <p className="text-xs text-neutral-600">
                        {drop.studentsJoined} joined ·{" "}
                        {isFree
                          ? "Free delivery"
                          : `₹${CAMPUS_CONFIG.deliveryFee} delivery`}
                      </p>
                    </div>
                    <span className="rounded-lg bg-[#FF5200] px-3 py-1.5 text-xs font-semibold text-white">
                      Menu
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
