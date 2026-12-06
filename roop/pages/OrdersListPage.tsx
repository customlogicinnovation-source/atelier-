"use client";

import Link from "next/link";
import { ArrowRight, Package, Truck, CheckCircle2, Clock } from "lucide-react";

const STATUS_STYLE: Record<string, { bg: string; Icon: any }> = {
  processing: { bg: "bg-amber-50 text-amber-700", Icon: Clock },
  shipped: { bg: "bg-blue-50 text-blue-700", Icon: Truck },
  delivered: { bg: "bg-green-50 text-green-700", Icon: CheckCircle2 },
  cancelled: { bg: "bg-red-50 text-red-600", Icon: Clock },
};

export function BeautyOrdersListPage({ slug, store, customer, orders }: any) {
  const base = `/store/${slug}`;
  const list = orders || [];

  if (!customer) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pink-50">
          <Package className="h-7 w-7 text-pink-500" strokeWidth={1.8} />
        </div>
        <h1 className="mt-6 font-serif text-3xl text-[#2A2438]">Sign in to see orders</h1>
        <p className="mt-2 text-sm text-[#2A2438]/60">Your order history lives in your account.</p>
        <Link href={`${base}?page=account`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2A2438] px-7 py-3.5 text-[11px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-pink-500">
          Login <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.6} />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/40 via-white to-white">
      <div className="mx-auto max-w-4xl px-5 py-12 lg:px-8">
        <div className="text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.32em] text-pink-500">My Account</p>
          <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] tracking-tight text-[#2A2438]">
            My <span className="italic text-pink-500">orders</span>
          </h1>
          <p className="mt-2 text-sm text-[#2A2438]/60">{list.length} {list.length === 1 ? "order" : "orders"} placed</p>
        </div>

        {list.length === 0 ? (
          <div className="mt-10 rounded-[2rem] border-2 border-dashed border-pink-200 bg-white/60 py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-pink-300" strokeWidth={1.5} />
            <p className="mt-4 font-black text-[#2A2438]">No orders yet</p>
            <p className="mt-1 text-sm text-[#2A2438]/60">Your glow journey starts with one click.</p>
            <Link href={`${base}?page=shop`} className="mt-5 inline-block rounded-full bg-[#2A2438] px-6 py-3 text-[11px] font-black uppercase tracking-wider text-white hover:bg-pink-500">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {list.map((o: any) => {
              const st = String(o.fulfillmentStatus || o.status || "processing").toLowerCase();
              const style = STATUS_STYLE[st] || STATUS_STYLE.processing;
              const items = Array.isArray(o.items) ? o.items : [];
              return (
                <Link
                  key={o.id}
                  href={`${base}?page=order&order=${o.orderNumber || o.id}`}
                  className="group block overflow-hidden rounded-[1.6rem] border border-pink-100 bg-white transition hover:-translate-y-0.5 hover:border-pink-300 hover:shadow-xl"
                >
                  <div className="flex flex-wrap items-center gap-4 p-5 sm:p-6">
                    <div className="flex -space-x-3">
                      {items.slice(0, 3).map((it: any, i: number) => (
                        <span key={i} className="h-12 w-12 overflow-hidden rounded-full border-2 border-white bg-pink-50 shadow">
                          {it.image ? <img src={it.image} alt="" className="h-full w-full object-cover" /> : null}
                        </span>
                      ))}
                      {items.length === 0 && (
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pink-50">
                          <Package className="h-5 w-5 text-pink-400" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-pink-500">
                        Order #{o.orderNumber || o.id}
                      </p>
                      <p className="mt-1 truncate text-sm font-bold text-[#2A2438]">
                        {items.length} item{items.length === 1 ? "" : "s"}
                        {items[0]?.name ? ` · ${items[0].name}` : ""}
                      </p>
                      <p className="mt-0.5 text-xs text-[#2A2438]/50">
                        {o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""}
                        {" · "}
                        {(o.paymentMethod || "COD").toUpperCase()} · {(o.paymentStatus || "pending").toUpperCase()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-serif text-xl tabular-nums text-[#2A2438]">
                          ₹{Number(o.total || 0).toLocaleString("en-IN")}
                        </p>
                        <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${style.bg}`}>
                          <style.Icon className="h-3 w-3" strokeWidth={2.6} /> {st}
                        </span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#2A2438]/30 transition group-hover:translate-x-1 group-hover:text-pink-500" strokeWidth={2.4} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
