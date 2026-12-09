// src/templates/fashion/aakar/sections/Testimonials.tsx

"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Eyebrow, Stars } from "../ui/primitives";
import type { UIReview } from "@/lib/store-data";

export function AakarTestimonials({
  reviews = [],
}: {
  reviews: UIReview[];
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reviews.length <= 1) return;
    const t = setInterval(
      () => setActive((a) => (a + 1) % reviews.length),
      5000
    );
    return () => clearInterval(t);
  }, [paused, reviews.length]);

  if (reviews.length === 0) return null;

  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  const r = reviews[active];

  return (
    <section className="border-t border-line bg-bone-2/50 py-20 lg:py-28">
      <div
        className="mx-auto grid max-w-[1600px] gap-12 px-5 lg:grid-cols-12 lg:px-10"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="lg:col-span-4">
          <Eyebrow>05 — Word of mouth</Eyebrow>
          <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.025em]">
            Worn &amp; <em className="italic font-normal text-accent">loved</em>
          </h2>
          <div className="mt-8 flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-2xs">
            <p className="font-display text-5xl font-medium leading-none tabular-nums text-ink">
              {avg.toFixed(1)}
            </p>
            <div>
              <Stars rating={Math.round(avg)} />
              <p className="mt-1 text-xs text-stone">
                Based on {reviews.length} verified reviews
              </p>
            </div>
          </div>
          <div className="mt-6 flex gap-2.5">
            <button
              type="button"
              onClick={() =>
                setActive((active - 1 + reviews.length) % reviews.length)
              }
              aria-label="Previous testimonial"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white transition hover:border-ink hover:bg-ink hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActive((active + 1) % reviews.length)}
              aria-label="Next testimonial"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white transition hover:border-ink hover:bg-ink hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative rounded-3xl border border-line bg-white p-7 shadow-sm sm:p-10 lg:col-span-8">
          <Quote
            className="pointer-events-none absolute right-6 top-6 h-16 w-16 text-accent/15 sm:h-20 sm:w-20"
            strokeWidth={1}
          />
          <blockquote
            key={r.id}
            className="relative animate-[aakarPageReveal_360ms_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            <Stars rating={r.rating} />
            <p className="mt-6 font-display text-[clamp(1.5rem,2.8vw,2.5rem)] font-normal leading-[1.25] tracking-[-0.015em] text-ink">
              &ldquo;{r.body}&rdquo;
            </p>
            <footer className="mt-8 flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink font-display text-lg text-white">
                {r.authorName.charAt(0)}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {r.authorName}
                </p>
                <p className="text-xs text-stone">
                  {r.authorCity ? `${r.authorCity} · ` : ""}
                  {r.productName
                    ? `Purchased ${r.productName}`
                    : "Verified collector"}
                </p>
              </div>
            </footer>
          </blockquote>
          <div className="mt-8 flex gap-2">
            {reviews.map((rv, i) => (
              <button
                key={rv.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Select review ${i + 1}`}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${
                  i === active
                    ? "w-10 bg-accent"
                    : "w-4 bg-line hover:bg-stone"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}