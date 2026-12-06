// src/templates/beauty/roop/pages/OrderPage.tsx

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Package, Search, ArrowRight, CheckCircle2 } from "lucide-react";
import { formatMoney, formatDate } from "@/lib/format";
import { EmptyState } from "../ui/primitives";

export function RoopOrderPage({
  base,
  slug,
  order,
  orders = [],
}: {
  base: string;
  slug?: string;
  order?: any | null;
  orders?: any[];
}) {
  const [orderLookup, setOrderLookup] = useState("");
  const [lookupResult, setLookupResult] = useState<any | null>(order || null);
  const [lookupError, setLookupError] = useState("");
  const [searching, setSearching] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = orderLookup.trim();
    if (!q) return;

    setLookupError("");
    setSearching(true);
    try {
      const localMatch = (orders || []).find(
        (o: any) =>
          String(o?.orderNumber || "").toLowerCase() === q.toLowerCase() ||
          String(o?.id || "").toLowerCase() === q.toLowerCase()
      );
      if (localMatch) {
        setLookupResult(localMatch);
        return;
      }

      const res = await fetch(
        `/api/orders?slug=${encodeURIComponent(slug || "")}&orderNumber=${encodeURIComponent(q)}`,
        { cache: "no-store" }
      );
      const data = await res.json().catch(() => ({}));
      const found = data?.order || data?.orders?.[0] || null;
      if (!found) {
        setLookupError("No order found with that order number.");
        setLookupResult(null);
      } else {
        setLookupResult(found);
      }
    } catch {
      setLookupError("Unable to fetch order right now.");
    } finally {
      setSearching(false);
    }
  };

  const displayOrder = lookupResult || order;

  return (
    <section className="min-h-screen bg-white px-4 py-10 text-[#1E191B] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1100px]">
        <div className="border-b border-rose-100 pb-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
            ROOP ORDER TRACKING
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E191B]">
            Your Orders
          </h1>
        </div>

        {/* Lookup Form */}
        <form
          onSubmit={handleLookup}
          className="mt-6 flex flex-col gap-2.5 rounded-sm border border-rose-200/80 bg-[#FBF2F3] p-4 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D4F5D]" />
            <input
              type="text"
              value={orderLookup}
              onChange={(e) => setOrderLookup(e.target.value)}
              placeholder="Enter Order Number (e.g. ORD-1024)"
              className="h-10 w-full rounded-sm border border-rose-200 bg-white pl-10 pr-3 text-xs text-[#1E191B] outline-none focus:border-[#1E191B]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="h-10 cursor-pointer rounded-sm bg-[#1E191B] px-5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900 disabled:opacity-40"
          >
            {searching ? "Checking..." : "Track Order"}
          </button>
        </form>

        {lookupError && (
          <p className="mt-3 text-xs font-semibold text-rose-800">
            {lookupError}
          </p>
        )}

        {displayOrder ? (
          <div className="mt-6 rounded-sm border border-rose-200/80 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-100 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A6D75]">
                  ORDER NUMBER
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-[#1E191B]">
                  {displayOrder.orderNumber || displayOrder.id}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF2F3] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-900">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {displayOrder.status || displayOrder.paymentStatus || "Confirmed"}
                </span>
                <span className="font-display text-lg font-bold tabular-nums text-[#1E191B]">
                  {formatMoney(Number(displayOrder.totalAmount || displayOrder.total) || 0)}
                </span>
              </div>
            </div>

            {displayOrder.createdAt && (
              <p className="mt-3 text-xs text-[#6B5B60]">
                Placed on {formatDate(displayOrder.createdAt)}
              </p>
            )}

            {Array.isArray(displayOrder.items) && displayOrder.items.length > 0 && (
              <ul className="mt-4 divide-y divide-rose-100">
                {displayOrder.items.map((it: any, idx: number) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1E191B]">
                        {it.name} × {it.qty || 1}
                      </p>
                      {it.variant && (
                        <p className="text-[11px] text-[#6B5B60]">
                          {it.variant}
                        </p>
                      )}
                    </div>
                    <span className="font-bold tabular-nums text-[#1E191B]">
                      {formatMoney((Number(it.price) || 0) * (Number(it.qty) || 1))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : orders.length > 0 ? (
          <div className="mt-6 space-y-3">
            {orders.map((o: any) => (
              <div
                key={o.id || o.orderNumber}
                onClick={() => setLookupResult(o)}
                className="flex cursor-pointer items-center justify-between rounded-sm border border-rose-100 bg-[#FBF2F3]/50 p-4 transition hover:border-rose-300"
              >
                <div>
                  <p className="font-mono text-xs font-bold text-[#1E191B]">
                    {o.orderNumber || o.id}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B5B60]">
                    {o.status || "Confirmed"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold tabular-nums text-[#1E191B]">
                    {formatMoney(Number(o.totalAmount || o.total) || 0)}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#7D4F5D]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              icon={<Package className="h-7 w-7" strokeWidth={1.5} />}
              title="Track your beauty order"
              body="Enter your order number above to check live status and delivery updates."
              action={{ label: "Continue Shopping", href: `${base}?page=products` }}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default RoopOrderPage;