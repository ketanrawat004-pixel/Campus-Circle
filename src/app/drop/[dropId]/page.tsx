"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CAMPUS_CONFIG, DELIVERY_RESTAURANTS } from "@/data/sampleData";
import { useAppState } from "@/lib/appState";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  SearchIcon,
  UsersIcon,
} from "@/components/Icons";

export default function DropRestaurantsPage() {
  const params = useParams<{ dropId: string }>();
  const dropId = params?.dropId ?? "";
  const { state } = useAppState();
  const [query, setQuery] = useState("");

  const drop = state.drops.find((d) => d.id === dropId);

  if (!drop) {
    return (
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Back to drops
        </Link>
        <div className="rounded-xl border border-neutral-200 p-4">
          <h1 className="text-base font-bold text-neutral-900">
            Drop not found
          </h1>
          <p className="mt-1 text-xs text-neutral-600">
            This gate drop does not exist. Choose one of today&apos;s drops from
            Home.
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

  const isFree = drop.studentsJoined >= CAMPUS_CONFIG.freeDeliveryThreshold;
  const needed = Math.max(
    0,
    CAMPUS_CONFIG.freeDeliveryThreshold - drop.studentsJoined
  );
  const filledSegments = Math.min(
    CAMPUS_CONFIG.freeDeliveryThreshold,
    drop.studentsJoined
  );

  const normalizedQuery = query.trim().toLowerCase();
  const filteredRestaurants = DELIVERY_RESTAURANTS.filter((restaurant) => {
    if (!normalizedQuery) return true;
    const matchesRestaurant =
      restaurant.name.toLowerCase().includes(normalizedQuery) ||
      restaurant.cuisine.toLowerCase().includes(normalizedQuery);
    const matchesDish = restaurant.dishes.some((d) =>
      d.name.toLowerCase().includes(normalizedQuery)
    );
    return matchesRestaurant || matchesDish;
  });

  return (
    <div className="space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900"
      >
        <ChevronLeftIcon className="h-4 w-4" />
        All drops
      </Link>

      {/* Drop Banner */}
      <section className="rounded-xl border border-neutral-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-[18px] font-bold tabular-nums text-neutral-900">
              {drop.time} gate drop
            </h1>
            <p className="mt-0.5 flex items-center gap-2 text-xs text-neutral-600">
              <span>{drop.label}</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <ClockIcon className="h-3.5 w-3.5 text-neutral-400" />
                Cut-off {drop.cutoffTime}
              </span>
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              drop.isClosed
                ? "border border-neutral-300 bg-neutral-50 text-neutral-600"
                : "border border-[#FF5200] bg-[#FFF8F5] text-[#FF5200]"
            }`}
          >
            {drop.isClosed ? "Closed" : "Open"}
          </span>
        </div>

        <div className="mt-3 border-t border-neutral-100 pt-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium tabular-nums text-neutral-800">
              <UsersIcon className="h-3.5 w-3.5 text-neutral-500" />
              {drop.studentsJoined}{" "}
              {drop.studentsJoined === 1 ? "student" : "students"} joined
            </span>
            <span
              className={`font-medium ${
                drop.isClosed
                  ? "text-neutral-500"
                  : isFree
                    ? "font-semibold text-[#FF5200]"
                    : "text-neutral-700"
              }`}
            >
              {drop.isClosed
                ? `Closed at ${drop.cutoffTime}`
                : isFree
                  ? "Delivery is free (4+ joined)"
                  : `₹${CAMPUS_CONFIG.deliveryFee} delivery · ${needed} more for free`}
            </span>
          </div>
          {!drop.isClosed && (
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full ${
                    idx <= filledSegments ? "bg-[#FF5200]" : "bg-neutral-200"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {drop.isClosed ? (
        <section className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <h2 className="text-sm font-bold text-neutral-900">
            This drop is closed
          </h2>
          <p className="mt-1 text-xs text-neutral-600">
            The {drop.time} cut-off ({drop.cutoffTime}) has passed. Pick an open
            drop from Home to place an order.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-[#FF5200] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e54900]"
          >
            Choose another drop
          </Link>
        </section>
      ) : (
        <section className="space-y-3">
          {/* Search Input */}
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurants or dishes"
              aria-label="Search restaurants or dishes"
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-3 text-xs text-neutral-900 placeholder:text-neutral-500 focus:border-[#FF5200] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-neutral-900">
              Restaurants for {drop.time} drop
            </h2>
            <span className="text-xs text-neutral-500">
              {filteredRestaurants.length} available
            </span>
          </div>

          {filteredRestaurants.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-6 text-center">
              <p className="text-xs font-semibold text-neutral-900">
                No matching restaurants or dishes
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-2 text-xs font-semibold text-[#FF5200]"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRestaurants.map((restaurant) => {
                const minPrice = Math.min(
                  ...restaurant.dishes.map((d) => d.price)
                );
                const vegCount = restaurant.dishes.filter((d) => d.isVeg).length;
                const matchingDishes = normalizedQuery
                  ? restaurant.dishes.filter((d) =>
                      d.name.toLowerCase().includes(normalizedQuery)
                    )
                  : [];

                return (
                  <Link
                    key={restaurant.id}
                    href={`/drop/${drop.id}/${restaurant.id}`}
                    className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-3 hover:border-[#FF5200]"
                  >
                    <img
                      src={restaurant.image}
                      alt={restaurant.name}
                      width={88}
                      height={88}
                      className="h-[88px] w-[88px] shrink-0 rounded-xl border border-neutral-100 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-[15px] font-semibold text-neutral-900">
                          {restaurant.name}
                        </h3>
                        <ChevronRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-neutral-600">
                        {restaurant.cuisine}
                      </p>
                      <p className="mt-1 text-[11px] text-neutral-500">
                        {restaurant.area}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-600">
                        <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-medium tabular-nums text-neutral-800">
                          From ₹{minPrice}
                        </span>
                        <span>
                          {restaurant.dishes.length} dishes ({vegCount} veg)
                        </span>
                      </div>

                      {matchingDishes.length > 0 && (
                        <p className="mt-1.5 truncate text-[11px] font-medium text-[#FF5200]">
                          Matches:{" "}
                          {matchingDishes.map((d) => d.name).join(", ")}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
