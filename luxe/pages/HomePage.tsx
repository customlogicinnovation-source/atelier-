// src/templates/fashion/luxe/pages/HomePage.tsx
"use client";

import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  ArrowRight,
  Sparkles,
  Truck,
  Shield,
  RefreshCw,
  Star,
  Quote,
  ArrowUpRight,
} from "lucide-react";
import { LuxeProductCard } from "../ui/ProductCard";

interface FashionHomePageProps {
  slug: string;
  store: any;
  products: any[];
  categories: any[];
  banners?: any[];
  stockMap?: Record<string, number>;
}

const LUXE_EASE = "cubic-bezier(0.19, 1, 0.22, 1)";

export function FashionHomePage({
  slug,
  store,
  products,
  categories,
  banners = [],
  stockMap = {},
}: FashionHomePageProps) {
  const base = `/store/${slug}`;
  const safeProducts = products || [];
  const safeCategories = categories || [];

  // Dynamic reviews from actual products
  const dynamicReviews = useMemo(() => {
    const allReviews: any[] = [];
    safeProducts.forEach((p) => {
      if (Array.isArray(p.reviews)) {
        p.reviews.forEach((r: any) => {
          allReviews.push({
            ...r,
            productName: p.name,
            productId: p.id,
          });
        });
      }
    });
    return allReviews.slice(0, 3);
  }, [safeProducts]);

  return (
    <div className="luxe-bg relative overflow-hidden">
      {/* TEMPORARY BUNDLE / CSS CHECK BANNER — remove after verification */}
      <div className="relative z-20 border-b border-amber-400/50 bg-amber-300 px-4 py-2 text-center text-[11px] font-extrabold uppercase tracking-[0.2em] text-zinc-950">
        TEMP CHECK: LUXE REMOTE BUNDLE &amp; CSS ACTIVE ({slug || "store"})
      </div>

      {/* Ambient orbs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 z-0 h-[560px] w-[560px] rounded-full bg-[#B8935A]/15 blur-[140px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-[45%] -left-48 z-0 h-[480px] w-[480px] rounded-full bg-[#D9C29A]/25 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[8%] right-[10%] z-0 h-[420px] w-[420px] rounded-full bg-[#B8935A]/12 blur-[110px]"
      />

      <div className="relative z-10">
        <HeroSection
          base={base}
          heroProduct={safeProducts[0]}
          products={safeProducts}
          store={store}
        />

        {safeCategories.length > 0 && (
          <CategoryTiles
            base={base}
            categories={safeCategories}
            products={safeProducts}
          />
        )}

        {safeProducts.length > 0 && (
          <FeaturedProducts
            base={base}
            products={safeProducts.slice(0, 8)}
            stockMap={stockMap}
          />
        )}

        {dynamicReviews.length > 0 && (
          <TestimonialsSection reviews={dynamicReviews} base={base} />
        )}

        <NewsletterCTA />
      </div>
    </div>
  );
}

/* ─── Scroll reveal hook ─── */
function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

/* ─── Section Label ─── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B8935A]">
      <span className="h-px w-8 bg-[#B8935A]/60" />
      {children}
    </p>
  );
}

/* ═══════════════════════════════════════════════════════════
   HERO SECTION
   ═══════════════════════════════════════════════════════════ */
function HeroSection({
  base,
  heroProduct,
  products,
  store,
}: {
  base: string;
  heroProduct: any;
  products: any[];
  store: any;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const heroImages = products.slice(0, 3).filter((p) => p.image);

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const timer = setInterval(
      () => setCurrentIndex((i) => (i + 1) % heroImages.length),
      5200
    );
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const activeProduct = heroImages[currentIndex] || heroProduct;

  return (
    <section className="relative">
      <div className="mx-auto grid max-w-[1600px] gap-0 lg:grid-cols-[1.05fr_1fr]">
        {/* LEFT: Editorial copy */}
        <div className="flex flex-col justify-center px-5 py-16 sm:px-8 lg:px-16 lg:py-28 xl:px-20">
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#B8935A]/30 bg-white/60 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.28em] text-[#B8935A] backdrop-blur-md">
            <Sparkles className="h-3 w-3" />
            {store?.season || "New Collection"}
          </div>

          <h1
            className="mt-7 text-[clamp(2.4rem,5.5vw,4.75rem)] leading-[0.96] tracking-[-0.03em] text-[#14110D]"
            style={{ fontFamily: "var(--store-display, inherit)" }}
          >
            {store?.name ? (
              <>
                Welcome to <br />
                <span className="italic text-[#B8935A]">{store.name}</span>
              </>
            ) : (
              <>
                The Art of <br />
                <span className="italic text-[#B8935A]">Quiet Luxury</span>
              </>
            )}
          </h1>

          <p className="mt-6 max-w-md text-[14.5px] leading-relaxed text-[#6A6156]">
            {store?.tagline ||
              store?.about ||
              "Hand-finished silhouettes, natural fibers, and considered detailing — crafted in limited runs at our atelier."}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href={`${base}?page=products`}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#14110D] px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#F7F1E6] shadow-md transition-all duration-300 hover:bg-[#B8935A] hover:shadow-lg active:scale-[0.98]"
              style={{ transitionTimingFunction: LUXE_EASE }}
            >
              Shop Collection
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>

            {store?.about && (
              <Link
                href={`${base}?page=about`}
                className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#14110D] underline decoration-[#B8935A]/40 underline-offset-8 transition hover:decoration-[#B8935A]"
              >
                Our Story
              </Link>
            )}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-5 border-t border-[#14110D]/10 pt-5 text-[10px] uppercase tracking-[0.18em] text-[#8A7F72]">
            <span className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#B8935A]" strokeWidth={1.6} />
              Express Shipping
            </span>
            <span className="flex items-center gap-1.5">
              <RefreshCw className="h-3.5 w-3.5 text-[#B8935A]" strokeWidth={1.6} />
              14-day returns
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-[#B8935A]" strokeWidth={1.6} />
              Secure checkout
            </span>
          </div>
        </div>

        {/* RIGHT: Image carousel */}
        <div className="relative min-h-[420px] overflow-hidden sm:min-h-[520px] lg:min-h-[700px]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-6 z-10 rounded-[32px] border border-[#B8935A]/25 lg:inset-10"
          />

          {heroImages.length > 0 ? (
            <>
              {heroImages.map((p: any, i: number) => (
                <img
                  key={p.id || i}
                  src={p.image}
                  alt={p.name || "Featured"}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ${
                    i === currentIndex
                      ? "scale-100 opacity-100"
                      : "scale-105 opacity-0"
                  }`}
                  style={{ transitionTimingFunction: LUXE_EASE }}
                />
              ))}

              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110D]/40 via-transparent to-transparent"
              />

              {heroImages.length > 1 && (
                <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-2">
                  {heroImages.map((_: any, i: number) => (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i)}
                      aria-label={`View ${i + 1}`}
                      className={`h-1 rounded-full transition-all duration-500 ${
                        i === currentIndex
                          ? "w-8 bg-white"
                          : "w-2 bg-white/50 hover:bg-white/80"
                      }`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#EDE4D3] to-[#C9B79A]" />
          )}

          {activeProduct?.name && (
            <Link
              href={`${base}?page=product&product=${activeProduct.id}`}
              className="absolute bottom-8 right-8 z-20 hidden items-center gap-2.5 rounded-full border border-white/30 bg-black/35 px-4 py-2.5 text-white backdrop-blur-md transition hover:bg-black/55 lg:flex"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
                {activeProduct.name}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   CATEGORY TILES
   ═══════════════════════════════════════════════════════════ */
function CategoryTiles({
  base,
  categories,
  products,
}: {
  base: string;
  categories: any[];
  products: any[];
}) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="mb-12 flex items-end justify-between gap-4">
          <div>
            <SectionLabel>Shop by Category</SectionLabel>
            <h2
              className="mt-3 text-[clamp(1.65rem,3.2vw,2.5rem)] leading-tight tracking-[-0.025em] text-[#14110D]"
              style={{ fontFamily: "var(--store-display, inherit)" }}
            >
              Curated <span className="italic text-[#B8935A]">Edits</span>
            </h2>
          </div>
          <Link
            href={`${base}?page=products`}
            className="hidden text-[10px] font-bold uppercase tracking-[0.2em] text-[#14110D] underline decoration-[#B8935A]/40 underline-offset-8 transition hover:decoration-[#B8935A] md:inline"
          >
            View all
          </Link>
        </div>

        <div
          ref={ref}
          className={`grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 transition-all duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
          style={{ transitionTimingFunction: LUXE_EASE }}
        >
          {categories.slice(0, 4).map((cat: any, i: number) => {
            const catImage =
              cat.image ||
              products.find(
                (p: any) =>
                  p.category === cat.name || p.categorySlug === cat.slug
              )?.image;

            const count = products.filter(
              (p: any) =>
                p.category === cat.name || p.categorySlug === cat.slug
            ).length;

            return (
              <Link
                key={cat.id || cat.slug || i}
                href={`${base}?page=collection&category=${cat.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-[20px] border border-[#E2D8C5] bg-[#E8DFD0] shadow-[0_1px_2px_rgba(20,17,13,0.04)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgba(20,17,13,0.25)]"
                style={{ transitionTimingFunction: LUXE_EASE }}
              >
                {catImage && (
                  <img
                    src={catImage}
                    alt={cat.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-[1.07]"
                    style={{ transitionTimingFunction: LUXE_EASE }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#14110D]/85 via-[#14110D]/20 to-transparent transition-opacity duration-500 group-hover:from-[#14110D]/95" />

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[9.5px] uppercase tracking-[0.24em] text-white/60">
                    0{i + 1} — {count} {count === 1 ? "piece" : "pieces"}
                  </p>
                  <p
                    className="mt-1.5 text-lg font-semibold text-white sm:text-xl"
                    style={{ fontFamily: "var(--store-display, inherit)" }}
                  >
                    {cat.name}
                  </p>
                  <span className="mt-2 inline-flex translate-y-1.5 items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    Explore <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   FEATURED PRODUCTS
   ═══════════════════════════════════════════════════════════ */
function FeaturedProducts({
  base,
  products,
  stockMap = {},
}: {
  base: string;
  products: any[];
  stockMap?: Record<string, number>;
}) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="mb-12 text-center">
          <SectionLabel>
            <span className="mx-auto flex items-center gap-3">
              <span className="h-px w-8 bg-[#B8935A]/60" />
              New Arrivals
              <span className="h-px w-8 bg-[#B8935A]/60" />
            </span>
          </SectionLabel>
          <h2
            className="mt-3 text-[clamp(1.65rem,3.2vw,2.5rem)] leading-tight tracking-[-0.025em] text-[#14110D]"
            style={{ fontFamily: "var(--store-display, inherit)" }}
          >
            The <span className="italic text-[#B8935A]">Latest</span> Pieces
          </h2>
        </div>

        <div
          ref={ref}
          className={`grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 transition-all duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
          style={{ transitionTimingFunction: LUXE_EASE }}
        >
          {products.map((product: any) => (
            <LuxeProductCard
              key={product.id}
              product={product}
              base={base}
              stock={stockMap[String(product.id)] ?? product.stock}
            />
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            href={`${base}?page=products`}
            className="group inline-flex items-center gap-2.5 rounded-full border border-[#14110D] px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#14110D] transition-all duration-300 hover:bg-[#14110D] hover:text-[#F7F1E6] active:scale-[0.98]"
            style={{ transitionTimingFunction: LUXE_EASE }}
          >
            View all products
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   TESTIMONIALS
   ═══════════════════════════════════════════════════════════ */
function TestimonialsSection({
  reviews,
  base,
}: {
  reviews: any[];
  base: string;
}) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  return (
    <section className="relative border-y border-[#E2D8C5]/70 bg-[#FAF5EB]/60 py-20 backdrop-blur-sm sm:py-24">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="mb-12 text-center">
          <SectionLabel>
            <span className="mx-auto flex items-center gap-3">
              <span className="h-px w-8 bg-[#B8935A]/60" />
              Client Words
              <span className="h-px w-8 bg-[#B8935A]/60" />
            </span>
          </SectionLabel>
          <h2
            className="mt-3 text-[clamp(1.65rem,3.2vw,2.5rem)] leading-tight tracking-[-0.025em] text-[#14110D]"
            style={{ fontFamily: "var(--store-display, inherit)" }}
          >
            Loved by <span className="italic text-[#B8935A]">many</span>
          </h2>
        </div>

        <div
          ref={ref}
          className={`grid gap-4 sm:gap-5 md:grid-cols-3 transition-all duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
          style={{ transitionTimingFunction: LUXE_EASE }}
        >
          {reviews.map((r, i) => {
            const rating = Number(r.rating) || 5;
            const author = r.author || "Verified Buyer";
            const comment = r.comment || r.body || r.review || "Beautiful product!";
            const title = r.title || "";

            return (
              <figure
                key={i}
                className="group relative overflow-hidden rounded-[20px] border border-[#E2D8C5] bg-white p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#B8935A]/40 hover:shadow-[0_24px_48px_-20px_rgba(20,17,13,0.18)] sm:p-7"
                style={{ transitionTimingFunction: LUXE_EASE }}
              >
                <Quote
                  className="h-6 w-6 text-[#B8935A]/45"
                  strokeWidth={1.25}
                />
                <div className="mt-3 flex gap-0.5 text-[#B8935A]">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3.5 w-3.5 ${
                        s <= rating ? "fill-current" : "fill-neutral-200 text-neutral-200"
                      }`}
                    />
                  ))}
                </div>

                {title && (
                  <p className="mt-3 text-sm font-bold text-[#14110D]">{title}</p>
                )}

                <blockquote className="mt-2 text-[13.5px] leading-relaxed text-[#3A342C] line-clamp-4">
                  "{comment}"
                </blockquote>

                <figcaption className="mt-5 flex items-center justify-between border-t border-[#E2D8C5] pt-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#14110D]">
                      {author}
                    </p>
                    <p className="mt-0.5 max-w-[150px] truncate text-[9px] uppercase tracking-[0.2em] text-[#8A7F72]">
                      {r.productName}
                    </p>
                  </div>
                  <Link
                    href={`${base}?page=product&product=${r.productId}`}
                    className="grid h-8 w-8 place-items-center rounded-full bg-[#FAF5EB] text-[#14110D] transition hover:bg-[#14110D] hover:text-white"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   NEWSLETTER CTA
   ═══════════════════════════════════════════════════════════ */
function NewsletterCTA() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail("");
    }, 3000);
  };

  return (
    <section className="relative overflow-hidden bg-[#14110D] py-20 text-center text-white sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[600px] -translate-x-1/2 rounded-full bg-[#B8935A]/20 blur-[120px]"
      />

      <div
        ref={ref}
        className={`relative mx-auto max-w-xl px-5 transition-all duration-700 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
        }`}
        style={{ transitionTimingFunction: LUXE_EASE }}
      >
        <SectionLabel>
          <span className="mx-auto flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#B8935A]/60" />
            Join the atelier
            <span className="h-px w-8 bg-[#B8935A]/60" />
          </span>
        </SectionLabel>

        <h2
          className="mt-4 text-[clamp(1.65rem,3.8vw,2.75rem)] leading-tight tracking-[-0.025em]"
          style={{ fontFamily: "var(--store-display, inherit)" }}
        >
          Get first access to
          <br />
          <span className="italic text-[#B8935A]">new collections</span>
        </h2>

        {submitted ? (
          <div className="mx-auto mt-8 flex max-w-sm items-center justify-center gap-2.5 rounded-full border border-[#B8935A]/35 bg-[#B8935A]/10 px-5 py-3.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B8935A] text-[11px] text-[#14110D]">
              ✓
            </span>
            <p className="text-sm font-semibold text-white">
              Thanks! You're on the list.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-sm items-center gap-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="w-full rounded-full border border-white/20 bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#B8935A] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[#B8935A] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#14110D] transition-all duration-300 hover:bg-white active:scale-[0.98]"
              style={{ transitionTimingFunction: LUXE_EASE }}
            >
              Join
            </button>
          </form>
        )}

        <p className="mt-3.5 text-[10px] uppercase tracking-[0.2em] text-white/35">
          No spam — unsubscribe anytime
        </p>
      </div>
    </section>
  );
}

export default FashionHomePage;
