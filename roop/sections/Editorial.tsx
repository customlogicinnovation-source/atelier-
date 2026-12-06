// src/templates/beauty/roop/sections/Editorial.tsx

"use client";

import React from "react";
import Link from "next/link";
import { Clock, Droplets, Palette, Feather, ArrowRight } from "lucide-react";

export function RoopEditorial({
  base,
  eyebrow = "BEAUTY THAT LASTS",
  heading = "Long Lasting. Smudge Proof.",
  emphasis = "Made For You.",
  body = "Formulated for rich Indian skin tones with weightless comfort, high-payoff color, and all-day stay.",
  image,
  ctaLabel = "EXPLORE FORMULA",
  ctaHref = "?page=products",
}: {
  base: string;
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
  body?: string;
  image?: string | null;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  const resolvedHref =
    ctaHref.startsWith("http") || ctaHref.startsWith("/")
      ? ctaHref
      : ctaHref.startsWith("?")
        ? `${base}${ctaHref}`
        : `${base}?page=${ctaHref}`;

  return (
    <section className="border-y border-rose-200/60 bg-[#FBF2F3]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-sm bg-[#F4DCE2]">
            {image ? (
              <img
                src={image}
                alt={heading}
                className="aspect-[16/10] w-full object-cover object-center"
              />
            ) : (
              <div className="flex aspect-[16/10] w-full items-center justify-center font-display text-2xl italic text-[#1E191B]">
                Velvet Pigment &amp; Shine
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
            {eyebrow}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#1E191B] sm:text-4xl">
            {heading}{" "}
            {emphasis && (
              <span className="block italic font-normal text-[#3B3034]">
                {emphasis}
              </span>
            )}
          </h2>
          {body && (
            <p className="mt-3 max-w-lg text-xs leading-relaxed text-[#5C4E53] sm:text-sm">
              {body}
            </p>
          )}

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="flex flex-col items-start gap-1.5">
              <Clock className="h-4 w-4 text-[#7D4F5D]" />
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#3B3034]">
                UP TO 12HRS WEAR
              </span>
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <Droplets className="h-4 w-4 text-[#7D4F5D]" />
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#3B3034]">
                TRANSFER PROOF
              </span>
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <Palette className="h-4 w-4 text-[#7D4F5D]" />
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#3B3034]">
                VIBRANT PIGMENT
              </span>
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <Feather className="h-4 w-4 text-[#7D4F5D]" />
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#3B3034]">
                LIGHTWEIGHT FEEL
              </span>
            </div>
          </div>

          <Link
            href={resolvedHref}
            className="mt-6 inline-flex items-center gap-1.5 rounded-sm bg-[#1E191B] px-5 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default RoopEditorial;