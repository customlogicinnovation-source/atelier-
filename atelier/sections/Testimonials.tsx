// src/templates/fashion/atelier/sections/Testimonials.tsx

"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Eyebrow, Stars } from "../ui/primitives";
import type { UIReview } from "@/lib/store-data";

export function AtelierTestimonials({ reviews = [] }: { reviews: UIReview[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reviews.length <= 1) return;
    const t = setInterval(() => setActive((a) => (a + 1) % reviews.length), 5000);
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
          <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.02em]">
            From the <em className="italic font-normal text-accent">community</em>
          </h2>
          <div className="mt-8 flex items-center gap-4">
            <p className="font-display text-6xl font-medium leading-none">{avg.toFixed(1)}</p>
            <div>
              <Stars rating={Math.round(avg)} />
              <p className="mt-1 text-xs text-stone">Based on {reviews.length} reviews</p>
            </div>
          </div>
          <div className="mt-8 flex gap-2">
            <button onClick={() => setActive((active - 1 + reviews.length) % reviews.length)} className="flex h-11 w-11 items-center justify-center border border-line transition hover:border-ink hover:bg-ink hover:text-white">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => setActive((active + 1) % reviews.length)} className="flex h-11 w-11 items-center justify-center border border-line transition hover:border-ink hover:bg-ink hover:text-white">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative lg:col-span-8">
          <Quote className="absolute -left-2 -top-6 h-20 w-20 text-accent/15" strokeWidth={1} />
          <blockquote key={r.id}>
            <Stars rating={r.rating} />
            <p className="mt-6 font-display text-[clamp(1.6rem,3vw,2.75rem)] font-normal leading-[1.25] tracking-[-0.01em] text-ink">
              "{r.body}"
            </p>
            <footer className="mt-8 flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink font-display text-lg text-white">
                {r.authorName.charAt(0)}
              </span>
              <div>
                <p className="text-sm font-semibold">{r.authorName}</p>
                <p className="text-xs text-stone">
                  {r.authorCity ? `${r.authorCity} · ` : ""}
                  {r.productName ? `Purchased ${r.productName}` : "Verified customer"}
                </p>
              </div>
            </footer>
          </blockquote>
          <div className="mt-10 flex gap-2">
            {reviews.map((rv, i) => (
              <button key={rv.id} onClick={() => setActive(i)} className={`h-1 transition-all duration-500 ${i === active ? "w-10 bg-accent" : "w-4 bg-line hover:bg-stone"}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}