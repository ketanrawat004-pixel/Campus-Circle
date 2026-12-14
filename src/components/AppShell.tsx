"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CAMPUS_CONFIG } from "@/data/sampleData";
import { useAppState } from "@/lib/appState";
import { DemoControls } from "@/components/DemoControls";
import {
  ActivityIcon,
  CartIcon,
  DineoutIcon,
  HomeIcon,
  MapPinIcon,
} from "@/components/Icons";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, isHydrated } = useAppState();

  const isAuthCallback = pathname?.startsWith("/auth/callback");

  if (isAuthCallback) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col border-x border-neutral-200 bg-white">
        <header className="flex items-center gap-2.5 border-b border-neutral-200 px-4 py-3.5">
          <img
            src="/images/swiggy-logo.png"
            alt="Swiggy"
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 rounded-lg object-cover"
          />
          <Link href="/" className="text-[17px] font-bold text-neutral-900">
            {CAMPUS_CONFIG.appName}
          </Link>
        </header>
        <main className="flex-1 px-4 py-6">{children}</main>
        <footer className="border-t border-neutral-200 px-4 py-4 text-center text-xs text-neutral-500">
          {CAMPUS_CONFIG.footerText}
        </footer>
      </div>
    );
  }

  const cartCount = state.cart.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const navItems = [
    {
      href: "/",
      label: "Home",
      active:
        pathname === "/" ||
        pathname?.startsWith("/drop") ||
        pathname?.startsWith("/orders"),
      icon: HomeIcon,
    },
    {
      href: "/cart",
      label: "Cart",
      active: pathname === "/cart",
      icon: CartIcon,
      badge: cartCount > 0 ? cartCount : undefined,
    },
    {
      href: "/dineout",
      label: "Dineout",
      active: pathname === "/dineout",
      icon: DineoutIcon,
      dot: state.voucher.status === "available",
    },
    {
      href: "/activity",
      label: "My Activity",
      active: pathname === "/activity",
      icon: ActivityIcon,
    },
  ];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col border-x border-neutral-200 bg-white">
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link href="/" className="shrink-0">
              <img
                src="/images/swiggy-logo.png"
                alt="Swiggy"
                width={34}
                height={34}
                className="h-[34px] w-[34px] rounded-lg object-cover"
              />
            </Link>
            <div className="min-w-0">
              <Link
                href="/"
                className="block truncate text-[17px] font-bold leading-tight text-neutral-900"
              >
                {CAMPUS_CONFIG.appName}
              </Link>
              <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-neutral-500">
                <MapPinIcon className="h-3 w-3 shrink-0 text-[#FF5200]" />
                <span className="truncate">{CAMPUS_CONFIG.hostelGate}</span>
              </p>
            </div>
          </div>
          <div className="shrink-0 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium tabular-nums text-neutral-700">
            Week {state.currentWeek} · Day {state.currentDay}
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-4">
        {!isHydrated ? (
          <div className="space-y-4 py-2">
            <div className="h-24 rounded-xl border border-neutral-200 bg-neutral-50" />
            <div className="h-28 rounded-xl border border-neutral-200 bg-neutral-50" />
            <div className="h-28 rounded-xl border border-neutral-200 bg-neutral-50" />
          </div>
        ) : (
          children
        )}
      </main>

      {isHydrated && <DemoControls />}

      <footer className="border-t border-neutral-200 px-4 py-3 text-center text-xs text-neutral-500">
        {CAMPUS_CONFIG.footerText}
      </footer>

      <nav
        aria-label="Main navigation"
        className="sticky bottom-0 z-20 grid grid-cols-4 border-t border-neutral-200 bg-white"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 text-[11px] ${
                item.active
                  ? "font-semibold text-[#FF5200]"
                  : "font-medium text-neutral-600 hover:text-neutral-900"
              }`}
            >
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-8 rounded-b bg-[#FF5200]"
                />
              )}
              <span className="relative inline-flex">
                <Icon className="h-5 w-5" />
                {item.badge !== undefined && (
                  <span className="absolute -right-2.5 -top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-[#FF5200] px-1 text-[10px] font-semibold leading-4 tabular-nums text-white">
                    {item.badge}
                  </span>
                )}
                {item.dot && (
                  <span
                    aria-label="Voucher unlocked"
                    className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-[#FF5200]"
                  />
                )}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
