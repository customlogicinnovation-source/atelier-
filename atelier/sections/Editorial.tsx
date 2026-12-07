// src/templates/fashion/atelier/sections/Editorial.tsx

"use client";

import Link from "next/link";
import { Leaf, Ruler, ShieldCheck, Truck } from "lucide-react";
import { Eyebrow } from "../ui/primitives";
import type { UIProduct, UIStore } from "@/lib/store-data";
import { formatMoney } from "@/lib/format";

export function AtelierEditorial({ store, base, products }: { store: UIStore; base: string; products: UIProduct[] }) {
  const look = products.slice(0, 3);
  const image = store.heroImageSecondary || products[1]?.image || store.heroImage;

  return (
    <section className="bg-ink text-white">
      <div className="grid lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:min-h-[820px]">
          {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent" />
          {look.map((p, i) => {
            const pos = [{ top: "28%", left: "58%" }, { top: "52%", left: "42%" }, { top: "76%", left: "60%" }][i];
            return (
              <Link key={p.id} href={`${base}?page=product&product=${p.slug}`} className="group absolute" style={pos}>
                <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                <span className="invisible absolute left-7 top-1/2 flex w-56 -translate-y-1/2 items-center gap-3 border border-white/10 bg-ink/90 p-2 opacity-0 backdrop-blur transition-all group-hover:visible group-hover:opacity-100">
                  {p.image && <img src={p.image} alt="" className="h-14 w-11 object-cover" />}
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">{p.name}</span>
                    <span className="block text-[11px] text-white/60">{formatMoney(p.price)}</span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col justify-center px-6 py-16 lg:px-20 lg:py-24">
          <Eyebrow light>03 — The philosophy</Eyebrow>
          <h2 className="mt-5 font-display text-[clamp(2.4rem,4.5vw,4.25rem)] font-medium leading-[1.02] tracking-[-0.02em]">
            Made slowly, <br />
            <em className="italic font-normal text-accent-2">worn</em> loudly.
          </h2>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/65">{store.about}</p>
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-8">
            {[
              { Icon: Leaf, t: "Deadstock & organic" },
              { Icon: Ruler, t: "Cut in Mumbai" },
              { Icon: Truck, t: "Ships in 24h" },
              { Icon: ShieldCheck, t: "Lifetime repairs" },
            ].map(({ Icon, t }) => (
              <div key={t} className="flex gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-accent-2" strokeWidth={1.6} />
                <p className="text-sm font-semibold">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AtelierLookbookStrip({ products, base }: { products: UIProduct[]; base: string }) {
  const items = products.filter((p) => p.image).slice(0, 7);
  if (items.length < 3) return null;
  return (
    <section className="overflow-hidden border-t border-line bg-bone py-20 lg:py-28">
      {/* <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <Eyebrow>04 — Lookbook</Eyebrow>
        <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.02em]">
          Studio <em className="italic font-normal text-accent">sessions</em>
        </h2>
      </div>
      <div className="no-scrollbar mt-12 flex gap-4 overflow-x-auto px-5 lg:px-10">
        {items.map((p) => (
          <Link key={p.id} href={`${base}?page=product&product=${p.slug}`} className="group relative shrink-0 overflow-hidden bg-bone-2 w-[260px] md:w-[360px] aspect-[3/4]">
            <img src={p.image as string} alt={p.name} className="absolute inset-0 h-full w-full object-cover transition group-hover:scale-105" />
          </Link>
        ))}
      </div> */}
    </section>
  );
}