// src/templates/beauty/roop/sections/Hero.tsx

"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Leaf, Clock, HeartHandshake, ShieldCheck } from "lucide-react";

export function RoopHeroSection({
  base,
  eyebrow = "SHINE. SLAY. REPEAT.",
  title = "Lips That Speak",
  emphasis = "Confidence.",
  description = "Discover our curated range of lip glosses, matte lipsticks, and creamy pigments crafted for every Indian skin tone with long-lasting comfort.",
  primaryCta = { label: "SHOP LIPGLOSSES", href: "?page=products&q=gloss" },
  secondaryCta = { label: "SHOP LIPSTICKS", href: "?page=products&q=lipstick" },
  image,
  imageAlt = "Roop Beauty Hero",
}: {
  base: string;
  eyebrow?: string;
  title?: string;
  emphasis?: string;
  description?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  image?: string | null;
  imageAlt?: string;
}) {
  const resolveLink = (href: string) => {
    if (!href) return base || "/";
    if (href.startsWith("http") || href.startsWith("/")) return href;
    if (href.startsWith("?")) return `${base}${href}`;
    return `${base}?page=${href}`;
  };

  return (
    <section
      className="relative overflow-hidden border-b border-rose-200/60"
      style={{
        background:
          "linear-gradient(105deg, #FBF2F3 0%, #F7E1E6 48%, #ECC8D1 100%)",
      }}
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:px-10 lg:py-16">
        <div className="lg:col-span-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7D5E66]">
            — {eyebrow} —
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#1E191B] sm:text-5xl lg:text-[56px]">
            {title}{" "}
            {emphasis && (
              <span className="block italic font-normal text-[#2D2125]">
                {emphasis}
              </span>
            )}
          </h1>
          <p className="mt-4 max-w-md text-xs leading-relaxed text-[#5C4E53] sm:text-sm">
            {description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {primaryCta && (
              <Link
                href={resolveLink(primaryCta.href)}
                className="inline-flex items-center gap-2 rounded-sm bg-[#1E191B] px-5 py-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900"
              >
                <span>{primaryCta.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {secondaryCta && (
              <Link
                href={resolveLink(secondaryCta.href)}
                className="inline-flex items-center gap-2 rounded-sm border border-[#1E191B]/35 bg-white/80 px-5 py-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#1E191B] transition hover:border-[#1E191B] hover:bg-white"
              >
                <span>{secondaryCta.label}</span>
              </Link>
            )}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-rose-900/15 pt-5 sm:grid-cols-4">
            <div className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#3B3034]">
              <Leaf className="h-4 w-4 shrink-0 text-[#7D4F5D]" />
              <span>VEGAN FORMULA</span>
            </div>
            <div className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#3B3034]">
              <Clock className="h-4 w-4 shrink-0 text-[#7D4F5D]" />
              <span>LONG LASTING WEAR</span>
            </div>
            <div className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#3B3034]">
              <HeartHandshake className="h-4 w-4 shrink-0 text-[#7D4F5D]" />
              <span>CRUELTY FREE</span>
            </div>
            <div className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#3B3034]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#7D4F5D]" />
              <span>DERM TESTED</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative mx-auto flex max-w-[540px] items-center justify-center overflow-hidden rounded-lg bg-[#F5DCE2]/70">
            {image ? (
              <img
                src={image}
                alt={imageAlt}
                className="aspect-[4/3] w-full object-cover object-center"
              />
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center p-8 text-center">
                <span className="font-display text-2xl italic text-[#1E191B]">
                  {title} {emphasis}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default RoopHeroSection;