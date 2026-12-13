"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CAMPUS_CONFIG,
  DELIVERY_RESTAURANTS,
  Dish,
} from "@/data/sampleData";
import { useAppState } from "@/lib/appState";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  NonVegMark,
  SearchIcon,
  VegMark,
} from "@/components/Icons";

interface ConflictDialogState {
  dish: Dish;
  existingRestaurantName: string;
  existingDropTime: string;
}

export default function RestaurantMenuPage() {
  const params = useParams<{ dropId: string; restaurantId: string }>();
  const dropId = params?.dropId ?? "";
  const restaurantId = params?.restaurantId ?? "";

  const { state, setVegOnly, addToCart, updateCartQuantity } = useAppState();
  const [conflict, setConflict] = useState<ConflictDialogState | null>(null);
  const [closedMessage, setClosedMessage] = useState<string | null>(null);
  const [dishQuery, setDishQuery] = useState("");

  const drop = state.drops.find((d) => d.id === dropId);
  const restaurant = DELIVERY_RESTAURANTS.find((r) => r.id === restaurantId);

  if (!drop || !restaurant) {
    return (
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Back to Home
        </Link>
        <div className="rounded-xl border border-neutral-200 p-4">
          <h1 className="text-base font-bold text-neutral-900">
            Menu unavailable
          </h1>
          <p className="mt-1 text-xs text-neutral-600">
            The selected drop or restaurant could not be found.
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

  const vegCount = restaurant.dishes.filter((d) => d.isVeg).length;
  const normalizedQuery = dishQuery.trim().toLowerCase();
  const visibleDishes = restaurant.dishes.filter((d) => {
    if (state.vegOnly && !d.isVeg) return false;
    if (
      normalizedQuery &&
      !d.name.toLowerCase().includes(normalizedQuery) &&
      !d.description.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  const isCartMatchingContext =
    state.cart.dropId === drop.id && state.cart.restaurantId === restaurant.id;

  const cartCount = state.cart.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const cartItemTotal = state.cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const isFree = drop.studentsJoined >= CAMPUS_CONFIG.freeDeliveryThreshold;

  const handleAddDish = (dish: Dish) => {
    setClosedMessage(null);
    const result = addToCart(drop.id, restaurant.id, dish, false);
    if (!result.ok) {
      if (result.reason === "closed_drop") {
        setClosedMessage(result.message);
      } else if (result.reason === "cart_conflict") {
        setConflict({
          dish,
          existingRestaurantName: result.existingRestaurantName,
          existingDropTime: result.existingDropTime,
        });
      }
    }
  };

  const handleConfirmReplace = () => {
    if (!conflict) return;
    addToCart(drop.id, restaurant.id, conflict.dish, true);
    setConflict(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Link
          href={`/drop/${drop.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Restaurants
        </Link>
        <Link href="/" className="text-xs font-semibold text-[#FF5200]">
          Switch drop
        </Link>
      </div>

      {/* Restaurant Header Card */}
      <section className="rounded-xl border border-neutral-200 bg-white p-4">
        <div className="flex items-start gap-3">
          <img
            src={restaurant.image}
            alt={restaurant.name}
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-xl border border-neutral-100 object-cover"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-[18px] font-bold text-neutral-900">
              {restaurant.name}
            </h1>
            <p className="mt-0.5 text-xs text-neutral-600">
              {restaurant.cuisine} · {restaurant.area}
            </p>
            <p className="mt-1 text-[11px] text-neutral-500">
              {restaurant.prepNote}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-xs">
          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-medium tabular-nums text-neutral-800">
            {drop.time} drop · Cut-off {drop.cutoffTime}
          </span>
          <span
            className={`font-medium ${
              isFree ? "font-semibold text-[#FF5200]" : "text-neutral-600"
            }`}
          >
            {drop.studentsJoined} joined ·{" "}
            {isFree
              ? "Free delivery"
              : `₹${CAMPUS_CONFIG.deliveryFee} delivery`}
          </span>
        </div>
      </section>

      {/* Closed Drop Guard */}
      {(drop.isClosed || closedMessage) && (
        <section className="rounded-xl border border-neutral-300 bg-neutral-50 p-4">
          <p className="text-xs font-bold text-neutral-900">Drop closed</p>
          <p className="mt-1 text-xs text-neutral-600">
            {closedMessage ??
              `The ${drop.time} drop closed at ${drop.cutoffTime}. Adding dishes is disabled.`}
          </p>
          <Link
            href="/"
            className="mt-3 inline-block rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800"
          >
            Pick an open drop
          </Link>
        </section>
      )}

      {/* Search + Veg Filter Controls */}
      <section className="space-y-3">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={dishQuery}
            onChange={(e) => setDishQuery(e.target.value)}
            placeholder="Search dishes"
            aria-label="Search dishes in menu"
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-xs text-neutral-900 placeholder:text-neutral-500 focus:border-[#FF5200] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Dietary filter"
            className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-1"
          >
            <button
              type="button"
              onClick={() => setVegOnly(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                !state.vegOnly
                  ? "border border-neutral-200 bg-white font-semibold text-neutral-900"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              All ({restaurant.dishes.length})
            </button>
            <button
              type="button"
              onClick={() => setVegOnly(true)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                state.vegOnly
                  ? "border border-neutral-200 bg-white font-semibold text-neutral-900"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <VegMark className="h-3 w-3" />
              Veg only ({vegCount})
            </button>
          </div>
          <span className="text-xs text-neutral-500">
            {visibleDishes.length}{" "}
            {visibleDishes.length === 1 ? "dish" : "dishes"}
          </span>
        </div>
      </section>

      {/* Menu Dish Rows */}
      {visibleDishes.length === 0 ? (
        <div className="rounded-xl border border-neutral-200 bg-white p-6 text-center">
          <p className="text-xs font-semibold text-neutral-900">
            No matching dishes found
          </p>
          <button
            type="button"
            onClick={() => {
              setDishQuery("");
              setVegOnly(false);
            }}
            className="mt-2 text-xs font-semibold text-[#FF5200]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <section className="divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
          {visibleDishes.map((dish) => {
            const itemInCart = isCartMatchingContext
              ? state.cart.items.find((item) => item.dishId === dish.id)
              : undefined;
            const qty = itemInCart?.quantity ?? 0;

            return (
              <div
                key={dish.id}
                className="flex items-start justify-between gap-4 py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {dish.isVeg ? (
                      <VegMark className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <NonVegMark className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <h2 className="text-sm font-semibold text-neutral-900">
                      {dish.name}
                    </h2>
                  </div>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-neutral-900">
                    ₹{dish.price}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                    {dish.description}
                  </p>
                </div>

                <div className="flex w-[108px] shrink-0 flex-col items-center justify-center">
                  {dish.image && (
                    <img
                      src={dish.image}
                      alt={dish.name}
                      width={104}
                      height={104}
                      className="h-[104px] w-[104px] rounded-xl border border-neutral-200 object-cover"
                    />
                  )}

                  <div className={dish.image ? "-mt-4 relative z-10" : "pt-2"}>
                    {qty > 0 ? (
                      <div className="inline-flex h-8 items-center rounded-lg border border-[#FF5200] bg-white">
                        <button
                          type="button"
                          aria-label={`Remove one ${dish.name}`}
                          onClick={() => updateCartQuantity(dish.id, -1)}
                          className="px-2.5 py-1 text-sm font-bold text-[#FF5200] hover:bg-neutral-50"
                        >
                          -
                        </button>
                        <span className="min-w-[20px] text-center text-xs font-bold tabular-nums text-[#FF5200]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one ${dish.name}`}
                          disabled={drop.isClosed}
                          onClick={() => handleAddDish(dish)}
                          className="px-2.5 py-1 text-sm font-bold text-[#FF5200] hover:bg-neutral-50 disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={drop.isClosed}
                        onClick={() => handleAddDish(dish)}
                        className="h-8 rounded-lg border border-neutral-300 bg-white px-6 text-xs font-semibold text-[#FF5200] hover:border-[#FF5200] disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-400"
                      >
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Cart Conflict Modal */}
      {conflict && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="replace-cart-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
        >
          <div className="w-full max-w-[390px] rounded-xl border border-neutral-200 bg-white p-4">
            <h2
              id="replace-cart-title"
              className="text-base font-bold text-neutral-900"
            >
              Replace cart items?
            </h2>
            <p className="mt-2 text-xs text-neutral-600">
              Your cart currently has items from{" "}
              <span className="font-semibold text-neutral-900">
                {conflict.existingRestaurantName}
              </span>{" "}
              ({conflict.existingDropTime} drop). Replace them with{" "}
              <span className="font-semibold text-neutral-900">
                {conflict.dish.name}
              </span>
              ?
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConflict(null)}
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
              >
                Keep current
              </button>
              <button
                type="button"
                onClick={handleConfirmReplace}
                className="rounded-lg bg-[#FF5200] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#e54900]"
              >
                Replace cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Cart Summary Bar */}
      {cartCount > 0 && (
        <div className="sticky bottom-16 z-10 rounded-xl bg-[#FF5200] px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold tabular-nums">
                {cartCount} {cartCount === 1 ? "item" : "items"} · ₹
                {cartItemTotal}
              </p>
              <p className="text-[11px] text-white/90">
                {isCartMatchingContext
                  ? isFree
                    ? "Free delivery unlocked for this drop"
                    : `₹${CAMPUS_CONFIG.deliveryFee} delivery (${drop.studentsJoined}/4 joined)`
                  : "Items from another restaurant in cart"}
              </p>
            </div>
            <Link
              href="/cart"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#FF5200]"
            >
              View cart
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
