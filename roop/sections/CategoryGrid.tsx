// src/templates/beauty/roop/sections/CategoryGrid.tsx

"use client";

import React from "react";
import Link from "next/link";
import type { UICategory } from "@/lib/store-data";

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function RoopCategoryGrid({
  base,
  categories = [],
  eyebrow = "EXPLORE OUR COLLECTIONS",
  heading = "Glossy. Matte.",
  emphasis = "You.",
}: {
  base: string;
  categories?: UICategory[];
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
}) {
  const list = Array.isArray(categories) ? categories.slice(0, 4) : [];
  if (list.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
          {eyebrow}
        </p>
        <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1E191B] sm:text-4xl">
          {heading}{" "}
          {emphasis && (
            <span className="italic font-normal text-[#3B3034]">{emphasis}</span>
          )}
        </h2>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((cat: any) => {
          const slug = slugifyVal(cat?.slug || cat?.name || "");
          const href = `${base}?page=collection&category=${encodeURIComponent(slug)}`;

          return (
            <div
              key={cat?.id || slug || cat?.name}
              className="group flex flex-col justify-between overflow-hidden rounded-sm border border-rose-100 bg-white"
            >
              <div className="p-4 pb-3">
                <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#1E191B]">
                  {String(cat?.name || "").toUpperCase()}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[#6B5B60]">
                  {cat?.description || "Rich pigment. Effortless finish."}
                </p>
                <Link
                  href={href}
                  className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1E191B] transition hover:text-rose-800"
                >
                  <span>SHOP NOW</span>
                  <span>→</span>
                </Link>
              </div>

              <Link
                href={href}
                className="relative aspect-[4/3] w-full overflow-hidden bg-[#F8EAEC]"
              >
                {cat?.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] font-bold uppercase tracking-widest text-[#8D7A80]">
                    {cat?.name}
                  </div>
                )}
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default RoopCategoryGrid;