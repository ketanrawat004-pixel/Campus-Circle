"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CAMPUS_CONFIG,
  DELIVERY_RESTAURANTS,
  DINEOUT_DAYS,
  DINEOUT_GROUP_SIZES,
  DINEOUT_RESTAURANTS,
  DINEOUT_TIME_SLOTS,
  Dish,
  DropSlot,
  INITIAL_DAY_ONE_DROPS,
  NEXT_DAY_DROPS_TEMPLATE,
  ORDER_STATUS_SEQUENCE,
  OrderStatus,
} from "@/data/sampleData";

const STORAGE_KEY = "campus_circle_state_v1";

export interface CartItem {
  dishId: string;
  name: string;
  price: number;
  isVeg: boolean;
  quantity: number;
}

export interface CartState {
  dropId: string | null;
  restaurantId: string | null;
  items: CartItem[];
}

export interface OrderRecord {
  id: string;
  week: number;
  day: number;
  dropId: string;
  dropTime: string;
  restaurantId: string;
  restaurantName: string;
  items: CartItem[];
  itemTotal: number;
  deliveryFee: number;
  taxAmount: number;
  totalAmount: number;
  studentsJoinedAtOrder: number;
  status: OrderStatus;
  creditAwarded: boolean;
  creditNote?: string;
}

export interface CreditEvent {
  id: string;
  week: number;
  day: number;
  orderId: string;
  restaurantName: string;
  dropTime: string;
  amount: number;
}

export type VoucherStatus = "locked" | "available" | "used";

export interface VoucherState {
  week: number;
  status: VoucherStatus;
  unlockedDay?: number;
  usedBookingId?: string;
}

export interface DineoutBooking {
  id: string;
  code: string;
  week: number;
  dayBookedOn: number;
  restaurantId: string;
  restaurantName: string;
  restaurantArea: string;
  day: string;
  time: string;
  groupSize: number;
  voucherLabel: string;
}

export interface AppState {
  currentWeek: number;
  currentDay: number;
  drops: DropSlot[];
  cart: CartState;
  orders: OrderRecord[];
  creditEvents: CreditEvent[];
  weeklyCredits: number;
  voucher: VoucherState;
  bookings: DineoutBooking[];
  vegOnly: boolean;
}

const EMPTY_CART: CartState = {
  dropId: null,
  restaurantId: null,
  items: [],
};

function cloneDrops(template: DropSlot[]): DropSlot[] {
  return template.map((d) => ({ ...d }));
}

function createInitialState(): AppState {
  return {
    currentWeek: 1,
    currentDay: 1,
    drops: cloneDrops(INITIAL_DAY_ONE_DROPS),
    cart: { ...EMPTY_CART, items: [] },
    orders: [],
    creditEvents: [],
    weeklyCredits: 0,
    voucher: {
      week: 1,
      status: "locked",
    },
    bookings: [],
    vegOnly: false,
  };
}

function isValidPersistedState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return (
    typeof candidate.currentWeek === "number" &&
    typeof candidate.currentDay === "number" &&
    Array.isArray(candidate.drops) &&
    candidate.drops.length === 3 &&
    Boolean(candidate.cart) &&
    Array.isArray(candidate.cart?.items) &&
    Array.isArray(candidate.orders) &&
    Array.isArray(candidate.creditEvents) &&
    typeof candidate.weeklyCredits === "number" &&
    Boolean(candidate.voucher) &&
    Array.isArray(candidate.bookings)
  );
}

export type AddToCartResult =
  | { ok: true }
  | { ok: false; reason: "closed_drop"; message: string }
  | {
      ok: false;
      reason: "cart_conflict";
      existingRestaurantName: string;
      existingDropTime: string;
    };

export type PlaceOrderResult =
  | { ok: true; orderId: string }
  | { ok: false; message: string };

export type BookDineoutResult =
  | { ok: true; booking: DineoutBooking }
  | { ok: false; message: string };

interface AppContextValue {
  state: AppState;
  isHydrated: boolean;
  setVegOnly: (vegOnly: boolean) => void;
  addToCart: (
    dropId: string,
    restaurantId: string,
    dish: Dish,
    forceReplace?: boolean
  ) => AddToCartResult;
  updateCartQuantity: (dishId: string, delta: number) => void;
  clearCart: () => void;
  placeOrder: () => PlaceOrderResult;
  advanceOrderStatus: (orderId: string, expectedStatus: OrderStatus) => void;
  bookDineout: (params: {
    restaurantId: string;
    day: string;
    time: string;
    groupSize: number;
  }) => BookDineoutResult;
  moveToNextDay: () => void;
  startNewWeek: () => void;
  addStudentToDrop: (dropId: string) => void;
  toggleDropClosed: (dropId: string) => void;
  resetDemo: () => void;
  hasEarnedTodayCredit: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function generateBookingCode(week: number, count: number): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CC-W${week}${String(count + 1).padStart(2, "0")}-${suffix}`;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createInitialState());
  const [isHydrated, setIsHydrated] = useState(false);

  // Synchronous guards against rapid double clicks before React re-renders
  const orderSubmitLockRef = useRef(false);
  const bookingSubmitLockRef = useRef(false);

  useEffect(() => {
    orderSubmitLockRef.current = false;
    bookingSubmitLockRef.current = false;
  }, [state.orders.length, state.bookings.length]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValidPersistedState(parsed)) {
          setState(parsed);
        }
      }
    } catch {
      // Ignore invalid JSON in localStorage and keep initial state
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, isHydrated]);

  const setVegOnly = useCallback((vegOnly: boolean) => {
    setState((prev) => ({ ...prev, vegOnly }));
  }, []);

  const addToCart = useCallback(
    (
      dropId: string,
      restaurantId: string,
      dish: Dish,
      forceReplace = false
    ): AddToCartResult => {
      const targetDrop = state.drops.find((d) => d.id === dropId);
      if (!targetDrop || targetDrop.isClosed) {
        return {
          ok: false,
          reason: "closed_drop",
          message: targetDrop
            ? `The ${targetDrop.time} drop closed at ${targetDrop.cutoffTime}.`
            : "This drop is unavailable.",
        };
      }

      const hasExistingItems = state.cart.items.length > 0;
      const isDifferentContext =
        state.cart.dropId !== dropId ||
        state.cart.restaurantId !== restaurantId;

      if (hasExistingItems && isDifferentContext && !forceReplace) {
        const existingRestaurant = DELIVERY_RESTAURANTS.find(
          (r) => r.id === state.cart.restaurantId
        );
        const existingDrop = state.drops.find(
          (d) => d.id === state.cart.dropId
        );
        return {
          ok: false,
          reason: "cart_conflict",
          existingRestaurantName:
            existingRestaurant?.name ?? "another restaurant",
          existingDropTime: existingDrop?.time ?? "another drop",
        };
      }

      setState((prev) => {
        const drop = prev.drops.find((d) => d.id === dropId);
        if (!drop || drop.isClosed) return prev;

        const sameContext =
          prev.cart.dropId === dropId && prev.cart.restaurantId === restaurantId;
        const baseItems = sameContext ? prev.cart.items : [];
        const existing = baseItems.find((item) => item.dishId === dish.id);

        const nextItems = existing
          ? baseItems.map((item) =>
              item.dishId === dish.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          : [
              ...baseItems,
              {
                dishId: dish.id,
                name: dish.name,
                price: dish.price,
                isVeg: dish.isVeg,
                quantity: 1,
              },
            ];

        return {
          ...prev,
          cart: {
            dropId,
            restaurantId,
            items: nextItems,
          },
        };
      });

      return { ok: true };
    },
    [state.cart, state.drops]
  );

  const updateCartQuantity = useCallback((dishId: string, delta: number) => {
    setState((prev) => {
      const nextItems = prev.cart.items
        .map((item) =>
          item.dishId === dishId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);

      if (nextItems.length === 0) {
        return {
          ...prev,
          cart: { ...EMPTY_CART, items: [] },
        };
      }

      return {
        ...prev,
        cart: {
          ...prev.cart,
          items: nextItems,
        },
      };
    });
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cart: { ...EMPTY_CART, items: [] },
    }));
  }, []);

  const placeOrder = useCallback((): PlaceOrderResult => {
    if (orderSubmitLockRef.current) {
      return { ok: false, message: "Order is already being placed." };
    }

    if (state.cart.items.length === 0 || !state.cart.dropId || !state.cart.restaurantId) {
      return { ok: false, message: "Your cart is empty." };
    }

    const drop = state.drops.find((d) => d.id === state.cart.dropId);
    if (!drop) {
      return { ok: false, message: "Selected drop was not found." };
    }
    if (drop.isClosed) {
      return {
        ok: false,
        message: `The ${drop.time} drop closed at ${drop.cutoffTime}. Choose an open drop.`,
      };
    }

    const restaurant = DELIVERY_RESTAURANTS.find(
      (r) => r.id === state.cart.restaurantId
    );
    if (!restaurant) {
      return { ok: false, message: "Selected restaurant was not found." };
    }

    orderSubmitLockRef.current = true;
    const orderId = `ORD-W${state.currentWeek}D${state.currentDay}-${String(
      state.orders.length + 1
    ).padStart(2, "0")}`;

    setState((prev) => {
      if (
        prev.cart.items.length === 0 ||
        !prev.cart.dropId ||
        !prev.cart.restaurantId
      ) {
        return prev;
      }
      const liveDrop = prev.drops.find((d) => d.id === prev.cart.dropId);
      if (!liveDrop || liveDrop.isClosed) return prev;
      const liveRestaurant = DELIVERY_RESTAURANTS.find(
        (r) => r.id === prev.cart.restaurantId
      );
      if (!liveRestaurant) return prev;

      const itemTotal = prev.cart.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const isFreeDelivery =
        liveDrop.studentsJoined >= CAMPUS_CONFIG.freeDeliveryThreshold;
      const deliveryFee = isFreeDelivery ? 0 : CAMPUS_CONFIG.deliveryFee;
      const taxAmount = Math.round(itemTotal * CAMPUS_CONFIG.taxRate);
      const totalAmount = itemTotal + deliveryFee + taxAmount;

      const newOrder: OrderRecord = {
        id: orderId,
        week: prev.currentWeek,
        day: prev.currentDay,
        dropId: liveDrop.id,
        dropTime: liveDrop.time,
        restaurantId: liveRestaurant.id,
        restaurantName: liveRestaurant.name,
        items: prev.cart.items.map((item) => ({ ...item })),
        itemTotal,
        deliveryFee,
        taxAmount,
        totalAmount,
        studentsJoinedAtOrder: liveDrop.studentsJoined,
        status: "Placed",
        creditAwarded: false,
      };

      return {
        ...prev,
        drops: prev.drops.map((d) =>
          d.id === liveDrop.id
            ? { ...d, studentsJoined: d.studentsJoined + 1 }
            : d
        ),
        cart: { ...EMPTY_CART, items: [] },
        orders: [newOrder, ...prev.orders],
      };
    });

    return { ok: true, orderId };
  }, [state.cart, state.currentDay, state.currentWeek, state.drops, state.orders.length]);

  const advanceOrderStatus = useCallback(
    (orderId: string, expectedStatus: OrderStatus) => {
      setState((prev) => {
        const targetOrder = prev.orders.find((o) => o.id === orderId);
        if (!targetOrder || targetOrder.status !== expectedStatus) {
          return prev;
        }

        const currentIdx = ORDER_STATUS_SEQUENCE.indexOf(targetOrder.status);
        if (currentIdx === -1 || currentIdx >= ORDER_STATUS_SEQUENCE.length - 1) {
          return prev;
        }

        const nextStatus = ORDER_STATUS_SEQUENCE[currentIdx + 1];

        if (nextStatus !== "Collected") {
          return {
            ...prev,
            orders: prev.orders.map((o) =>
              o.id === orderId ? { ...o, status: nextStatus } : o
            ),
          };
        }

        // Transitioning to "Collected" — enforce 1 credit per day and max 3 per week
        const alreadyEarnedToday = prev.creditEvents.some(
          (ev) => ev.week === prev.currentWeek && ev.day === prev.currentDay
        );
        const weekAlreadyComplete =
          prev.weeklyCredits >= CAMPUS_CONFIG.weeklyCreditGoal;

        let creditAwarded = false;
        let creditNote = "";
        let nextWeeklyCredits = prev.weeklyCredits;
        let nextCreditEvents = prev.creditEvents;
        let nextVoucher = prev.voucher;

        if (alreadyEarnedToday) {
          creditNote = "No credit added. Daily limit is 1 credit per day.";
        } else if (weekAlreadyComplete) {
          creditNote = `No credit added. You already reached ${CAMPUS_CONFIG.weeklyCreditGoal} of ${CAMPUS_CONFIG.weeklyCreditGoal} drops this week.`;
        } else {
          creditAwarded = true;
          nextWeeklyCredits = prev.weeklyCredits + 1;
          creditNote = `1 credit added (${nextWeeklyCredits} of ${CAMPUS_CONFIG.weeklyCreditGoal} this week).`;
          nextCreditEvents = [
            {
              id: `CRD-W${prev.currentWeek}D${prev.currentDay}-${orderId}`,
              week: prev.currentWeek,
              day: prev.currentDay,
              orderId,
              restaurantName: targetOrder.restaurantName,
              dropTime: targetOrder.dropTime,
              amount: 1,
            },
            ...prev.creditEvents,
          ];

          if (nextWeeklyCredits === CAMPUS_CONFIG.weeklyCreditGoal) {
            nextVoucher = {
              week: prev.currentWeek,
              status: "available",
              unlockedDay: prev.currentDay,
            };
          }
        }

        return {
          ...prev,
          weeklyCredits: nextWeeklyCredits,
          creditEvents: nextCreditEvents,
          voucher: nextVoucher,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: "Collected",
                  creditAwarded,
                  creditNote,
                }
              : o
          ),
        };
      });
    },
    []
  );

  const bookDineout = useCallback(
    (params: {
      restaurantId: string;
      day: string;
      time: string;
      groupSize: number;
    }): BookDineoutResult => {
      if (bookingSubmitLockRef.current) {
        return { ok: false, message: "Booking is already in progress." };
      }

      if (state.voucher.status === "locked") {
        return {
          ok: false,
          message: "Collect 3 drop credits this week to unlock this voucher.",
        };
      }

      if (state.voucher.status === "used") {
        return {
          ok: false,
          message: "This week's Dineout voucher has already been used.",
        };
      }

      const restaurant = DINEOUT_RESTAURANTS.find(
        (r) => r.id === params.restaurantId
      );
      if (!restaurant) {
        return { ok: false, message: "Choose a valid Dineout restaurant." };
      }
      if (!DINEOUT_DAYS.includes(params.day as (typeof DINEOUT_DAYS)[number])) {
        return { ok: false, message: "Choose Saturday or Sunday." };
      }
      if (
        !DINEOUT_TIME_SLOTS.includes(
          params.time as (typeof DINEOUT_TIME_SLOTS)[number]
        )
      ) {
        return { ok: false, message: "Choose a valid time slot." };
      }
      if (
        !DINEOUT_GROUP_SIZES.includes(
          params.groupSize as (typeof DINEOUT_GROUP_SIZES)[number]
        )
      ) {
        return { ok: false, message: "Choose a valid group size." };
      }

      bookingSubmitLockRef.current = true;

      const booking: DineoutBooking = {
        id: `BKG-W${state.currentWeek}-${String(
          state.bookings.length + 1
        ).padStart(2, "0")}`,
        code: generateBookingCode(state.currentWeek, state.bookings.length),
        week: state.currentWeek,
        dayBookedOn: state.currentDay,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantArea: restaurant.area,
        day: params.day,
        time: params.time,
        groupSize: params.groupSize,
        voucherLabel: `${CAMPUS_CONFIG.voucherDiscountPercent}% off, max ₹${CAMPUS_CONFIG.voucherMaxDiscount}`,
      };

      setState((prev) => {
        if (prev.voucher.status !== "available") return prev;
        return {
          ...prev,
          voucher: {
            ...prev.voucher,
            status: "used",
            usedBookingId: booking.id,
          },
          bookings: [booking, ...prev.bookings],
        };
      });

      return { ok: true, booking };
    },
    [state.bookings.length, state.currentDay, state.currentWeek, state.voucher.status]
  );

  const moveToNextDay = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentDay: prev.currentDay + 1,
      drops: cloneDrops(NEXT_DAY_DROPS_TEMPLATE),
      cart: { ...EMPTY_CART, items: [] },
    }));
  }, []);

  const startNewWeek = useCallback(() => {
    setState((prev) => {
      const nextWeek = prev.currentWeek + 1;
      return {
        ...prev,
        currentWeek: nextWeek,
        currentDay: 1,
        drops: cloneDrops(NEXT_DAY_DROPS_TEMPLATE),
        cart: { ...EMPTY_CART, items: [] },
        weeklyCredits: 0,
        voucher: {
          week: nextWeek,
          status: "locked",
        },
      };
    });
  }, []);

  const addStudentToDrop = useCallback((dropId: string) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) =>
        d.id === dropId && !d.isClosed
          ? { ...d, studentsJoined: d.studentsJoined + 1 }
          : d
      ),
    }));
  }, []);

  const toggleDropClosed = useCallback((dropId: string) => {
    setState((prev) => ({
      ...prev,
      drops: prev.drops.map((d) =>
        d.id === dropId ? { ...d, isClosed: !d.isClosed } : d
      ),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setState(createInitialState());
  }, []);

  const hasEarnedTodayCredit = useMemo(
    () =>
      state.creditEvents.some(
        (ev) => ev.week === state.currentWeek && ev.day === state.currentDay
      ),
    [state.creditEvents, state.currentDay, state.currentWeek]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      isHydrated,
      setVegOnly,
      addToCart,
      updateCartQuantity,
      clearCart,
      placeOrder,
      advanceOrderStatus,
      bookDineout,
      moveToNextDay,
      startNewWeek,
      addStudentToDrop,
      toggleDropClosed,
      resetDemo,
      hasEarnedTodayCredit,
    }),
    [
      state,
      isHydrated,
      setVegOnly,
      addToCart,
      updateCartQuantity,
      clearCart,
      placeOrder,
      advanceOrderStatus,
      bookDineout,
      moveToNextDay,
      startNewWeek,
      addStudentToDrop,
      toggleDropClosed,
      resetDemo,
      hasEarnedTodayCredit,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return ctx;
}
