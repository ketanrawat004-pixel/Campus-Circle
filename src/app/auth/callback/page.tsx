import React from "react";
import Link from "next/link";

export default function AuthCallbackPage() {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <h1 className="text-base font-bold text-neutral-900">
        Sign-in callback. Swiggy MCP not yet connected.
      </h1>
      <p className="mt-2 text-xs text-neutral-600">
        This prototype uses local sample data only.
      </p>
      <Link
        href="/"
        className="mt-4 inline-block rounded-lg bg-[#FF5200] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e54900]"
      >
        Back to Home
      </Link>
    </div>
  );
}
