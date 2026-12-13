"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CAMPUS_CONFIG,
  DINEOUT_DAYS,
  DINEOUT_GROUP_SIZES,
  DINEOUT_RESTAURANTS,
  DINEOUT_TIME_SLOTS,
} from "@/data/sampleData";
import { useAppState } from "@/lib/appState";

export default function DineoutPage() {
  const { state, bookDineout } = useAppState();

  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>("");
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedGroupSize, setSelectedGroupSize] = useState<number | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const usedBooking = state.voucher.usedBookingId
    ? state.bookings.find((b) => b.id === state.voucher.usedBookingId)
    : undefined;

  const canSubmit =
    state.voucher.status === "available" &&
    Boolean(selectedRestaurantId) &&
    Boolean(selectedDay) &&
    Boolean(selectedTime) &&
    selectedGroupSize !== null &&
    !isSubmitting;

  const handleConfirmBooking = () => {
    if (!canSubmit || selectedGroupSize === null) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    const res = bookDineout({
      restaurantId: selectedRestaurantId,
      day: selectedDay,
      time: selectedTime,
      groupSize: selectedGroupSize,
    });

    if (!res.ok) {
      setErrorMsg(res.message);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[18px] font-bold text-neutral-900">
          Weekend Dineout
        </h1>
        <p className="text-xs text-neutral-500">
          Unlock 1 weekend table voucher at 3 drop credits.
        </p>
      </div>

      {/* Voucher Ticket Card */}
      <section className="rounded-xl border border-neutral-200 bg-white">
        <div className="flex items-start justify-between gap-2 p-4">
          <div>
            <p className="text-xs text-neutral-500">
              Week {state.currentWeek} voucher
            </p>
            <h2 className="mt-0.5 text-[20px] font-bold tabular-nums text-neutral-900">
              {CAMPUS_CONFIG.voucherDiscountPercent}% off
            </h2>
            <p className="text-xs text-neutral-600">
              Maximum ₹{CAMPUS_CONFIG.voucherMaxDiscount} · Saturday or Sunday
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              state.voucher.status === "available"
                ? "bg-[#FF5200] text-white"
                : "border border-neutral-200 bg-neutral-50 text-neutral-700"
            }`}
          >
            {state.voucher.status === "available"
              ? "Unlocked"
              : state.voucher.status === "used"
                ? "Used"
                : "Locked"}
          </span>
        </div>

        <div className="border-t border-dashed border-neutral-300 px-4 py-3">
          {state.voucher.status === "locked" ? (
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-neutral-600">
                {state.weeklyCredits} of {CAMPUS_CONFIG.weeklyCreditGoal} drops
                collected.{" "}
                {CAMPUS_CONFIG.weeklyCreditGoal - state.weeklyCredits} more to
                unlock.
              </p>
              <Link
                href="/"
                className="shrink-0 text-xs font-semibold text-[#FF5200]"
              >
                Drops
              </Link>
            </div>
          ) : state.voucher.status === "available" ? (
            <p className="text-xs text-neutral-700">
              Ready to use. Pick a restaurant, day, time, and group size below.
            </p>
          ) : (
            <p className="text-xs text-neutral-600">
              Voucher used for Week {state.currentWeek}.
            </p>
          )}
        </div>
      </section>

      {/* Confirmed Booking Pass */}
      {state.voucher.status === "used" && usedBooking && (
        <section
          aria-label="Confirmed booking"
          className="rounded-xl border border-[#FF5200] bg-white p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-neutral-900">
              Booking confirmed
            </h2>
            <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
              Voucher used
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-3.5 text-center">
            <p className="text-xs text-neutral-500">Booking code</p>
            <p className="mt-1 text-lg font-bold tracking-wide tabular-nums text-neutral-900">
              {usedBooking.code}
            </p>
          </div>

          <dl className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-neutral-500">Restaurant</dt>
              <dd className="font-semibold text-neutral-900">
                {usedBooking.restaurantName} ({usedBooking.restaurantArea})
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-neutral-500">Day & time</dt>
              <dd className="font-semibold text-neutral-900">
                {usedBooking.day}, {usedBooking.time}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-neutral-500">Group size</dt>
              <dd className="font-semibold text-neutral-900">
                {usedBooking.groupSize} people
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-neutral-500">Voucher</dt>
              <dd className="font-semibold text-neutral-900">
                {usedBooking.voucherLabel} (Used)
              </dd>
            </div>
          </dl>

          <div className="mt-4 border-t border-neutral-100 pt-3">
            <Link
              href="/activity"
              className="text-xs font-semibold text-[#FF5200]"
            >
              View in My Activity
            </Link>
          </div>
        </section>
      )}

      {/* Booking Form (available state) */}
      {state.voucher.status === "available" && (
        <div className="space-y-4">
          {/* 1. Restaurant */}
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-neutral-900">
              1. Choose restaurant
            </h2>
            <div className="space-y-2">
              {DINEOUT_RESTAURANTS.map((restaurant) => {
                const selected = selectedRestaurantId === restaurant.id;
                return (
                  <button
                    key={restaurant.id}
                    type="button"
                    onClick={() => setSelectedRestaurantId(restaurant.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${
                      selected
                        ? "border-[#FF5200] bg-[#FFF8F5]"
                        : "border-neutral-200 bg-white hover:border-neutral-400"
                    }`}
                  >
                    <img
                      src={restaurant.image}
                      alt={restaurant.name}
                      width={72}
                      height={72}
                      className="h-[72px] w-[72px] shrink-0 rounded-lg border border-neutral-100 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-neutral-900">
                          {restaurant.name}
                        </span>
                        {selected && (
                          <span className="shrink-0 rounded-full bg-[#FF5200] px-2 py-0.5 text-[10px] font-semibold text-white">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-neutral-600">
                        {restaurant.cuisine} · {restaurant.area}
                      </p>
                      <p className="mt-1 text-[11px] text-neutral-500">
                        {restaurant.note}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Day */}
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-neutral-900">
              2. Choose day
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {DINEOUT_DAYS.map((day) => {
                const selected = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                      selected
                        ? "border-[#FF5200] bg-[#FF5200] text-white"
                        : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Time */}
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-neutral-900">
              3. Choose time
            </h2>
            <div className="flex flex-wrap gap-2">
              {DINEOUT_TIME_SLOTS.map((slot) => {
                const selected = selectedTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold tabular-nums ${
                      selected
                        ? "border-[#FF5200] bg-[#FF5200] text-white"
                        : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Group size */}
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-neutral-900">
              4. Choose group size
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {DINEOUT_GROUP_SIZES.map((size) => {
                const selected = selectedGroupSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedGroupSize(size)}
                    className={`rounded-xl border py-2.5 text-xs font-semibold tabular-nums ${
                      selected
                        ? "border-[#FF5200] bg-[#FF5200] text-white"
                        : "border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </section>

          {errorMsg && (
            <p className="rounded-xl border border-neutral-300 bg-neutral-50 p-3 text-xs font-medium text-neutral-900">
              {errorMsg}
            </p>
          )}

          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleConfirmBooking}
            className="w-full rounded-xl bg-[#FF5200] px-4 py-3 text-sm font-semibold text-white hover:bg-[#e54900] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500"
          >
            {isSubmitting ? "Confirming..." : "Confirm booking"}
          </button>
        </div>
      )}

      {/* Preview List when Locked */}
      {state.voucher.status === "locked" && (
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-neutral-900">
            Restaurants on Dineout
          </h2>
          <div className="space-y-2">
            {DINEOUT_RESTAURANTS.map((restaurant) => (
              <div
                key={restaurant.id}
                className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3"
              >
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  width={60}
                  height={60}
                  className="h-[60px] w-[60px] shrink-0 rounded-lg border border-neutral-200 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-neutral-800">
                    {restaurant.name}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {restaurant.cuisine} · {restaurant.area}
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    {restaurant.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
