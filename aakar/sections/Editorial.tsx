// src/templates/fashion/aakar/sections/Editorial.tsx

"use client";

import Link from "next/link";
import { Leaf, Ruler, ShieldCheck, Truck } from "lucide-react";
import { Eyebrow } from "../ui/primitives";
import type { UIProduct, UIStore } from "@/lib/store-data";
import { formatMoney } from "@/lib/format";

export function AakarEditorial({
  store,
  base,
  products,
}: {
  store: UIStore;
  base: string;
  products: UIProduct[];
}) {
  const look = products.slice(0, 3);
  const image =
    store.heroImageSecondary || products[1]?.image || store.heroImage;

  return (
    <section className="overflow-hidden bg-ink text-white">
      <div className="grid lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden bg-black/40 lg:aspect-auto lg:min-h-[780px]">
          {image && (
            <img
              src={image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-out hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/15 to-transparent" />
          {look.map((p, i) => {
            const pos = [
              { top: "28%", left: "58%" },
              { top: "52%", left: "42%" },
              { top: "76%", left: "60%" },
            ][i];
            return (
              <Link
                key={p.id}
                href={`${base}?page=product&product=${p.slug || p.id}`}
                className="group absolute z-10 cursor-pointer"
                style={pos}
              >
                <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-white/50 bg-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                  <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                </span>
                <span className="invisible absolute left-8 top-1/2 flex w-60 -translate-y-1/2 items-center gap-3 rounded-2xl border border-white/15 bg-ink/95 p-2.5 opacity-0 shadow-2xl backdrop-blur-md transition-all duration-300 group-hover:visible group-hover:translate-x-1 group-hover:opacity-100">
                  {p.image && (
                    <img
                      src={p.image}
                      alt=""
                      className="h-14 w-11 shrink-0 rounded-xl object-cover"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-white">
                      {p.name}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium text-accent tabular-nums">
                      {formatMoney(p.price)}
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col justify-center px-6 py-16 sm:px-10 lg:px-20 lg:py-24">
          <Eyebrow light>03 — Craft & Form</Eyebrow>
          <h2 className="mt-5 font-display text-[clamp(2.4rem,4.5vw,4.25rem)] font-medium leading-[1.02] tracking-[-0.025em]">
            Sculpted in <br />
            <em className="italic font-normal text-accent">quiet</em> luxury.
          </h2>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/70">
            {store.about}
          </p>
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-2 sm:gap-6">
            {[
              { Icon: Leaf, t: "Handloom & fine weaves" },
              { Icon: Ruler, t: "Tailored Indian silhouettes" },
              { Icon: Truck, t: "Pan-India insured dispatch" },
              { Icon: ShieldCheck, t: "Atelier care & longevity" },
            ].map(({ Icon, t }) => (
              <div
                key={t}
                className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.06]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent transition-transform duration-300 group-hover:scale-105">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <p className="text-sm font-semibold text-white/90">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AakarLookbookStrip({
  products,
  base,
}: {
  products: UIProduct[];
  base: string;
}) {
  const items = products.filter((p) => p.image).slice(0, 7);
  if (items.length < 3) return null;
  return (
    <section className="overflow-hidden border-t border-line bg-bone py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <Eyebrow>04 — Lookbook</Eyebrow>
        <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.025em]">
          Aakar <em className="italic font-normal text-accent">study</em>
        </h2>
      </div>
      <div className="no-scrollbar mt-12 flex gap-4 overflow-x-auto px-5 lg:px-10">
        {items.map((p) => (
          <Link
            key={p.id}
            href={`${base}?page=product&product=${p.slug || p.id}`}
            className="group relative aspect-[3/4] w-[260px] shrink-0 overflow-hidden rounded-2xl border border-line/70 bg-bone-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg md:w-[340px]"
          >
            <img
              src={p.image as string}
              alt={p.name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}