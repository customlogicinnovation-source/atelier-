// src/templates/beauty/glow/pages/AboutPage.tsx

"use client";

import Link from "next/link";
import {
  Leaf,
  Heart,
  ShieldCheck,
  FlaskConical,
  ArrowRight,
  Star,
  Sparkles,
  TrendingUp,
  Users,
  Award,
} from "lucide-react";

export function BeautyAboutPage({ slug, store }: any) {
  return (
    <div className="bg-gradient-to-b from-pink-50/30 via-white to-purple-50/20">
      {/* ═══════════════════════════════════════════════════
          HERO
          ═══════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-pink-200/50 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-purple-200/50 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-200/30 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-[1100px] px-6 py-16 text-center lg:py-24">
          {/* Eyebrow */}
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/80 px-4 py-1.5 backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-pink-500" strokeWidth={2.5} />
            <span className="text-[10px] font-black uppercase tracking-[0.28em] text-pink-600">
              Our Story
            </span>
          </span>

          {/* Title */}
          <h1 className="mx-auto mt-6 max-w-3xl font-serif text-[clamp(2.4rem,5.5vw,4rem)] font-medium leading-[1.02] tracking-tight text-[#2A2438]">
            About{" "}
            <span className="italic text-pink-500">
              {store?.name || "us"}
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-[15px] leading-relaxed text-[#2A2438]/70">
            {store?.about ||
              "We believe in clean, conscious beauty. Every formula is crafted with clinically-proven ingredients — vegan, cruelty-free, and made for real skin."}
          </p>

          {/* Ratings */}
          <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-pink-100 bg-white/90 px-5 py-2.5 shadow-sm backdrop-blur-sm">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <div className="h-4 w-px bg-pink-200" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2A2438]/70">
              4.8 · 42,000+ reviews
            </span>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          STATS
          ═══════════════════════════════════════════════════ */}
      <section className="mx-auto max-w-[1100px] px-6">
        <div className="grid grid-cols-2 gap-3 rounded-[2rem] border border-pink-100 bg-white p-6 shadow-[0_24px_60px_-20px_rgba(236,72,153,0.15)] sm:grid-cols-4 lg:-mt-12 lg:gap-4 lg:p-8">
          {[
            { v: "120+", l: "Clean products", Icon: Sparkles },
            { v: "42K+", l: "Happy customers", Icon: Users },
            { v: "4.8★", l: "Average rating", Icon: Star },
            { v: "100%", l: "Vegan", Icon: Leaf },
          ].map(({ v, l, Icon }) => (
            <div
              key={l}
              className="group flex flex-col items-center text-center"
            >
              <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 transition group-hover:scale-110 group-hover:bg-pink-100">
                <Icon
                  className="h-4 w-4 text-pink-500"
                  strokeWidth={2.2}
                />
              </span>
              <p className="font-serif text-[clamp(1.5rem,3vw,2rem)] font-bold leading-none text-[#2A2438]">
                {v}
              </p>
              <p className="mt-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-pink-600">
                {l}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          VALUES
          ═══════════════════════════════════════════════════ */}
      <section className="mx-auto max-w-[1100px] px-6 py-16 lg:py-20">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-4 py-1.5">
            <Heart className="h-3 w-3 text-pink-500" strokeWidth={2.5} />
            <span className="text-[10px] font-black uppercase tracking-[0.28em] text-pink-600">
              What we stand for
            </span>
          </span>
          <h2 className="mx-auto mt-5 max-w-2xl font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-medium leading-[1.1] tracking-tight text-[#2A2438]">
            Built on{" "}
            <span className="italic text-pink-500">conscious beauty</span>
          </h2>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              Icon: Leaf,
              title: "Clean Formulas",
              desc: "No parabens, sulfates, mineral oil or harsh chemicals. Ever.",
              color: "from-emerald-400 to-green-500",
            },
            {
              Icon: Heart,
              title: "Cruelty-Free",
              desc: "PETA certified. Never tested on animals — always.",
              color: "from-pink-400 to-rose-500",
            },
            {
              Icon: ShieldCheck,
              title: "Derma Tested",
              desc: "Clinically proven on Indian skin tones & types.",
              color: "from-blue-400 to-indigo-500",
            },
            {
              Icon: FlaskConical,
              title: "Proven Actives",
              desc: "Effective %s, transparent INCI, real results.",
              color: "from-purple-400 to-fuchsia-500",
            },
          ].map(({ Icon, title, desc, color }) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-[1.75rem] border border-pink-100 bg-white p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-pink-200 hover:shadow-[0_24px_50px_-20px_rgba(236,72,153,0.25)]"
            >
              {/* Hover gradient line */}
              <span
                className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r ${color} transition-transform duration-500 group-hover:scale-x-100`}
              />

              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${color} shadow-lg shadow-pink-500/20 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6`}
              >
                <Icon className="h-6 w-6 text-white" strokeWidth={1.9} />
              </div>

              <h3 className="mt-5 text-center font-serif text-lg text-[#2A2438]">
                {title}
              </h3>
              <p className="mt-2 text-center text-[13px] leading-relaxed text-[#2A2438]/60">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          TIMELINE
          ═══════════════════════════════════════════════════ */}
      <section className="mx-auto max-w-[1100px] px-6 pb-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2A2438] via-[#3D2E52] to-[#2A2438] p-8 sm:p-12">
          {/* Decorative blobs */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-pink-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />

          <div className="relative text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 backdrop-blur">
              <TrendingUp
                className="h-3 w-3 text-pink-300"
                strokeWidth={2.5}
              />
              <span className="text-[10px] font-black uppercase tracking-[0.28em] text-pink-300">
                Our journey
              </span>
            </span>

            <h3 className="mt-5 font-serif text-[clamp(1.5rem,3vw,2.25rem)] font-medium leading-tight text-white">
              From{" "}
              <span className="italic text-pink-300">idea</span> to{" "}
              <span className="italic text-pink-300">icon</span>
            </h3>
          </div>

          <div className="relative mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3 sm:gap-5">
            {[
              {
                y: "2022",
                t: "The Idea",
                d: "Two chemists, one kitchen lab, zero compromises.",
                Icon: FlaskConical,
              },
              {
                y: "2024",
                t: "42K Community",
                d: "Bestsellers sell out in days. Clinically validated.",
                Icon: Users,
              },
              {
                y: "2026",
                t: "The Ritual Era",
                d: "120+ formulas, 6 concern lines, 1 promise: real skin first.",
                Icon: Award,
              },
            ].map(({ y, t, d, Icon }) => (
              <div
                key={y}
                className="group relative rounded-2xl border border-white/10 bg-white/5 p-5 text-center backdrop-blur transition hover:border-pink-400/40 hover:bg-white/10"
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500/30 to-purple-500/30 backdrop-blur">
                  <Icon className="h-5 w-5 text-pink-300" strokeWidth={1.9} />
                </div>

                <p className="mt-4 font-serif text-2xl font-bold text-pink-300">
                  {y}
                </p>
                <p className="mt-1 text-sm font-black uppercase tracking-wider text-white">
                  {t}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-white/60">
                  {d}
                </p>
              </div>
            ))}
          </div>

          <div className="relative mt-10 text-center">
            <Link
              href={`/store/${slug}?page=shop`}
              className="group inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-[11px] font-black uppercase tracking-[0.18em] text-[#2A2438] shadow-xl shadow-black/10 transition hover:bg-pink-500 hover:text-white"
            >
              Shop our story
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                strokeWidth={2.6}
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}