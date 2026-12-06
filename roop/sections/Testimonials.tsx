// src/templates/beauty/roop/sections/Testimonials.tsx

"use client";

import React from "react";
import { Star } from "lucide-react";

export interface TestimonialItem {
  id?: string | number;
  name: string;
  shade?: string;
  quote: string;
  rating?: number;
}

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 1,
    name: "Ananya S.",
    shade: "Nude Charm Lipstick",
    quote:
      "Glides on like butter and stays put through coffee and work calls without drying out my lips.",
    rating: 5,
  },
  {
    id: 2,
    name: "Meera K.",
    shade: "Rosé Glow Gloss",
    quote:
      "Zero stickiness and the softest glass-like shine. Looks flattering in natural daylight.",
    rating: 5,
  },
  {
    id: 3,
    name: "Riya P.",
    shade: "Berry Blast Matte",
    quote:
      "One swipe gives rich, true-to-tube pigment that feels weightless all evening.",
    rating: 5,
  },
];

export function RoopTestimonials({
  items = DEFAULT_TESTIMONIALS,
  eyebrow = "REAL BEAUTY STORIES",
  heading = "Loved By",
  emphasis = "Thousands",
}: {
  items?: TestimonialItem[];
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
}) {
  const list = Array.isArray(items) && items.length > 0 ? items : DEFAULT_TESTIMONIALS;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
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

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {list.map((t, idx) => {
          const stars = Math.max(1, Math.min(5, Number(t.rating) || 5));
          return (
            <article
              key={t.id || idx}
              className="flex flex-col justify-between rounded-sm border border-rose-200/70 bg-[#FBF2F3]/60 p-6"
            >
              <div>
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < stars
                          ? "fill-amber-400 text-amber-400"
                          : "text-rose-200"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#3B3034] sm:text-sm">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div className="mt-4 border-t border-rose-200/60 pt-3">
                <p className="text-xs font-bold text-[#1E191B]">{t.name}</p>
                {t.shade && (
                  <p className="text-[10.5px] font-medium text-[#7D4F5D]">
                    Verified Shade · {t.shade}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default RoopTestimonials;