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
  Play,
  Crown,
  Check,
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
  const safeProducts = Array.isArray(products) ? products : [];
  const safeCategories = Array.isArray(categories) ? categories : [];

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
    <div className="luxe-bg relative min-h-screen overflow-hidden bg-[#F7F2E9] text-[#14110D]">
      {/* Ambient Radial Glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-48 right-[-10%] z-0 h-[620px] w-[620px] rounded-full bg-[#B8935A]/18 blur-[150px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-[38%] left-[-12%] z-0 h-[520px] w-[520px] rounded-full bg-[#D9C29A]/25 blur-[130px]"
      />

      <div className="relative z-10">
        {/* 1. Split Editorial + Floating Glass Hero */}
        <EditorialHeroSection
          base={base}
          products={safeProducts}
          store={store}
          banners={banners}
        />

        {/* 2. Luxury Atelier Ticker Bar */}
        <AtelierMarqueeStrip store={store} />

        {/* 3. Bento / Asymmetric Category Showcase */}
        {safeCategories.length > 0 && (
          <BentoCategorySection
            base={base}
            categories={safeCategories}
            products={safeProducts}
          />
        )}

        {/* 4. Interactive Filtered Featured Collection */}
        {safeProducts.length > 0 && (
          <CuratedCollectionSection
            base={base}
            products={safeProducts}
            categories={safeCategories}
            stockMap={stockMap}
          />
        )}

        {/* 5. Signature Atelier Spotlight Banner */}
        <AtelierCraftSpotlight base={base} store={store} products={safeProducts} />

        {/* 6. Client Testimonials */}
        {dynamicReviews.length > 0 && (
          <TestimonialsSection reviews={dynamicReviews} base={base} />
        )}

        {/* 7. Private Access Newsletter */}
        <NewsletterCTA store={store} />
      </div>
    </div>
  );
}

/* ─── Scroll Reveal Hook ─── */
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
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

/* ─── Section Eyebrow ─── */
function SectionLabel({
  children,
  centered = false,
}: {
  children: React.ReactNode;
  centered?: boolean;
}) {
  return (
    <p
      className={`flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.32em] text-[#9E7B44] ${
        centered ? "justify-center" : ""
      }`}
    >
      <span className="h-px w-8 bg-[#B8935A]/70" />
      <span>{children}</span>
      {centered && <span className="h-px w-8 bg-[#B8935A]/70" />}
    </p>
  );
}

/* ═══════════════════════════════════════════════════════════
   1. EDITORIAL HERO SECTION (UPDATED ARCHITECTURE)
   ═══════════════════════════════════════════════════════════ */
function EditorialHeroSection({
  base,
  products,
  store,
  banners,
}: {
  base: string;
  products: any[];
  store: any;
  banners?: any[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  const heroSlides = useMemo(() => {
    const productSlides = products.filter((p) => p?.image).slice(0, 4);
    if (productSlides.length > 0) return productSlides;
    if (Array.isArray(banners) && banners.length > 0) {
      return banners.map((b, idx) => ({
        id: b.id || `banner-${idx}`,
        name: b.title || store?.name || "Signature Edit",
        image: b.image || b.imageUrl,
        price: b.price,
        category: b.subtitle || "Atelier Release",
      }));
    }
    return [];
  }, [products, banners, store?.name]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentItem = heroSlides[activeIndex] || products[0];

  return (
    <section className="relative pt-6 pb-16 sm:pt-10 lg:pb-24">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="grid items-center gap-10 rounded-[32px] border border-[#E2D6C1] bg-gradient-to-br from-[#FCF9F3] via-[#F6EFE2] to-[#EDE2CF] p-6 shadow-[0_24px_70px_-30px_rgba(20,17,13,0.18)] sm:p-10 lg:grid-cols-[1.1fr_0.95fr] lg:p-14">
          {/* Left Editorial Column */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#B8935A]/35 bg-white/80 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#8E6C38] shadow-sm backdrop-blur-md">
                <Crown className="h-3.5 w-3.5 text-[#B8935A]" />
                {store?.season || "Atelier Edition • 2026"}
              </div>

              <h1
                className="mt-7 text-[clamp(2.5rem,5.2vw,4.6rem)] font-normal leading-[0.95] tracking-[-0.03em] text-[#14110D]"
                style={{ fontFamily: "var(--store-display, inherit)" }}
              >
                {store?.name ? (
                  <>
                    Elevated Silhouettes <br />
                    by <span className="italic text-[#B8935A]">{store.name}</span>
                  </>
                ) : (
                  <>
                    Modern Craft &amp; <br />
                    <span className="italic text-[#B8935A]">Timeless Form</span>
                  </>
                )}
              </h1>

              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#5E554B]">
                {store?.tagline ||
                  store?.about ||
                  "Architectural tailoring, breathable natural textiles, and small-batch finishes designed to move effortlessly from day to evening."}
              </p>

              {/* CTA Row */}
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href={`${base}?page=products`}
                  className="group inline-flex items-center gap-3 rounded-full bg-[#14110D] px-8 py-4 text-[11px] font-bold uppercase tracking-[0.22em] text-[#F7F1E6] shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B8935A] hover:text-[#14110D]"
                  style={{ transitionTimingFunction: LUXE_EASE }}
                >
                  Explore Collection
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <Link
                  href={`${base}?page=products&sort=newest`}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#14110D]/20 bg-white/70 px-6 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#14110D] backdrop-blur-md transition hover:border-[#B8935A] hover:bg-white"
                >
                  <Play className="h-3 w-3 fill-current text-[#B8935A]" />
                  New Lookbook
                </Link>
              </div>
            </div>

            {/* Bottom Metrics + Trust Strip */}
            <div className="mt-12 grid grid-cols-3 gap-4 border-t border-[#14110D]/10 pt-6">
              <div>
                <p
                  className="text-2xl font-semibold text-[#14110D] sm:text-3xl"
                  style={{ fontFamily: "var(--store-display, inherit)" }}
                >
                  {products.length > 0 ? `${products.length}+` : "Limited"}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#7D7265]">
                  Curated Pieces
                </p>
              </div>
              <div>
                <p
                  className="text-2xl font-semibold text-[#14110D] sm:text-3xl"
                  style={{ fontFamily: "var(--store-display, inherit)" }}
                >
                  100%
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#7D7265]">
                  Authentic Craft
                </p>
              </div>
              <div>
                <p
                  className="text-2xl font-semibold text-[#14110D] sm:text-3xl"
                  style={{ fontFamily: "var(--store-display, inherit)" }}
                >
                  48h
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#7D7265]">
                  Express Dispatch
                </p>
              </div>
            </div>
          </div>

          {/* Right Framed Showcase Card */}
          <div className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[26px] border border-[#D8C9B0] bg-[#E5DAC7] shadow-[0_28px_60px_-24px_rgba(20,17,13,0.35)]">
              {heroSlides.length > 0 ? (
                <>
                  {heroSlides.map((item: any, idx: number) => (
                    <img
                      key={item.id || idx}
                      src={item.image}
                      alt={item.name || "Featured Look"}
                      className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1200ms] ${
                        idx === activeIndex
                          ? "scale-100 opacity-100"
                          : "scale-105 opacity-0"
                      }`}
                      style={{ transitionTimingFunction: LUXE_EASE }}
                    />
                  ))}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110D]/70 via-transparent to-[#14110D]/10" />
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E9DEC9] to-[#C8B28E]">
                  <Sparkles className="h-10 w-10 text-[#14110D]/40" />
                </div>
              )}

              {/* Top Slide Counter Pill */}
              {heroSlides.length > 1 && (
                <div className="absolute top-5 right-5 z-20 flex items-center gap-1.5 rounded-full border border-white/25 bg-black/40 px-3.5 py-1.5 backdrop-blur-md">
                  {heroSlides.map((_: any, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === activeIndex
                          ? "w-6 bg-[#E5C68D]"
                          : "w-1.5 bg-white/50 hover:bg-white"
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* Floating Glass Product Spotlight Card */}
              {currentItem && (
                <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-4 rounded-2xl border border-white/25 bg-[#14110D]/70 p-4 text-white backdrop-blur-xl sm:inset-x-6 sm:bottom-6">
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#E5C68D]">
                      {currentItem.category || "Featured Piece"}
                    </p>
                    <p
                      className="mt-0.5 truncate text-base font-medium sm:text-lg"
                      style={{ fontFamily: "var(--store-display, inherit)" }}
                    >
                      {currentItem.name}
                    </p>
                  </div>

                  {currentItem.id && (
                    <Link
                      href={`${base}?page=product&product=${currentItem.id}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E5C68D] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#14110D] transition hover:bg-white"
                    >
                      View
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   2. ATELIER VALUE STRIP
   ═══════════════════════════════════════════════════════════ */
function AtelierMarqueeStrip({ store }: { store: any }) {
  const perks = [
    { icon: Truck, label: "Complimentary Express Delivery" },
    { icon: Shield, label: "100% Secure Encrypted Checkout" },
    { icon: RefreshCw, label: "Effortless 14-Day Returns" },
    { icon: Sparkles, label: store?.name ? `${store.name} Exclusive` : "Small-Batch Atelier Craft" },
  ];

  return (
    <div className="border-y border-[#DFD2BC] bg-[#14110D] py-4 text-[#F7F1E6]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-5 lg:px-10">
        {perks.map((perk, idx) => {
          const Icon = perk.icon;
          return (
            <div
              key={idx}
              className="flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E8DEC8]"
            >
              <Icon className="h-3.5 w-3.5 text-[#D8B476]" strokeWidth={1.75} />
              <span>{perk.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   3. BENTO CATEGORY SHOWCASE
   ═══════════════════════════════════════════════════════════ */
function BentoCategorySection({
  base,
  categories,
  products,
}: {
  base: string;
  categories: any[];
  products: any[];
}) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>();
  const topCategories = categories.slice(0, 4);

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel>Curated Departments</SectionLabel>
            <h2
              className="mt-3 text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight tracking-[-0.025em] text-[#14110D]"
              style={{ fontFamily: "var(--store-display, inherit)" }}
            >
              Shop by <span className="italic text-[#B8935A]">Category</span>
            </h2>
          </div>
          <Link
            href={`${base}?page=products`}
            className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#14110D] underline decoration-[#B8935A] underline-offset-8 transition hover:text-[#B8935A]"
          >
            Browse Full Catalog
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div
          ref={ref}
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 transition-all duration-700 ${
            visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
          style={{ transitionTimingFunction: LUXE_EASE }}
        >
          {topCategories.map((cat: any, i: number) => {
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

            const isFeaturedTile = i === 0 && topCategories.length >= 3;

            return (
              <Link
                key={cat.id || cat.slug || i}
                href={`${base}?page=collection&category=${cat.slug}`}
                className={`group relative overflow-hidden rounded-[24px] border border-[#DFD2BC] bg-[#E6DBC8] shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgba(20,17,13,0.28)] ${
                  isFeaturedTile
                    ? "aspect-[4/5] sm:col-span-2 lg:col-span-2 lg:aspect-[16/10]"
                    : "aspect-[4/5]"
                }`}
                style={{ transitionTimingFunction: LUXE_EASE }}
              >
                {catImage && (
                  <img
                    src={catImage}
                    alt={cat.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] group-hover:scale-105"
                    style={{ transitionTimingFunction: LUXE_EASE }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#14110D]/90 via-[#14110D]/25 to-transparent" />

                <div className="absolute top-4 left-4 rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.2em] text-white/90 backdrop-blur-md">
                  0{i + 1} • {count} {count === 1 ? "Item" : "Items"}
                </div>

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                  <div>
                    <h3
                      className="text-xl font-semibold text-white sm:text-2xl"
                      style={{ fontFamily: "var(--store-display, inherit)" }}
                    >
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-[10.5px] uppercase tracking-[0.2em] text-[#E5C68D]">
                      Discover Edit
                    </p>
                  </div>

                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all duration-300 group-hover:bg-[#E5C68D] group-hover:text-[#14110D]">
                    <ArrowUpRight className="h-4 w-4" />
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
   4. CURATED COLLECTION WITH CATEGORY FILTER TABS
   ═══════════════════════════════════════════════════════════ */
function CuratedCollectionSection({
  base,
  products,
  categories,
  stockMap = {},
}: {
  base: string;
  products: any[];
  categories: any[];
  stockMap?: Record<string, number>;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  const filterTabs = useMemo(() => {
    const names = categories
      .map((c: any) => c?.name)
      .filter((n: any): n is string => typeof n === "string" && n.trim() !== "");
    return ["ALL", ...Array.from(new Set(names)).slice(0, 5)];
  }, [categories]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "ALL") {
      return products.slice(0, 8);
    }
    return products
      .filter((p: any) => p.category === selectedCategory)
      .slice(0, 8);
  }, [products, selectedCategory]);

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="mb-10 flex flex-col items-center text-center">
          <SectionLabel centered>New Season Arrivals</SectionLabel>
          <h2
            className="mt-3 text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight tracking-[-0.025em] text-[#14110D]"
            style={{ fontFamily: "var(--store-display, inherit)" }}
          >
            Signature <span className="italic text-[#B8935A]">Pieces</span>
          </h2>

          {/* Interactive Filter Pills */}
          {filterTabs.length > 1 && (
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              {filterTabs.map((tab) => {
                const active = selectedCategory === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedCategory(tab)}
                    className={`rounded-full px-5 py-2 text-[10.5px] font-bold uppercase tracking-[0.2em] transition-all duration-300 ${
                      active
                        ? "bg-[#14110D] text-[#F7F1E6] shadow-md"
                        : "border border-[#DFD2BC] bg-white/70 text-[#5C5349] hover:border-[#B8935A] hover:text-[#14110D]"
                    }`}
                  >
                    {tab === "ALL" ? "All Pieces" : tab}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          ref={ref}
          className={`grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 transition-all duration-700 ${
            visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
          style={{ transitionTimingFunction: LUXE_EASE }}
        >
          {filteredProducts.map((product: any) => (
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
            className="group inline-flex items-center gap-3 rounded-full border border-[#14110D] bg-transparent px-8 py-4 text-[11px] font-bold uppercase tracking-[0.22em] text-[#14110D] transition-all duration-300 hover:bg-[#14110D] hover:text-[#F7F1E6]"
          >
            View All Products ({products.length})
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   5. ATELIER CRAFT SPOTLIGHT
   ═══════════════════════════════════════════════════════════ */
function AtelierCraftSpotlight({
  base,
  store,
  products,
}: {
  base: string;
  store: any;
  products: any[];
}) {
  const spotlightImg = products[1]?.image || products[0]?.image;

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="grid overflow-hidden rounded-[30px] border border-[#2C251D] bg-[#14110D] text-[#F7F1E6] lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <SectionLabel>The Atelier Standard</SectionLabel>
            <h2
              className="mt-4 text-[clamp(1.75rem,3.4vw,2.85rem)] leading-[1.05] tracking-[-0.02em]"
              style={{ fontFamily: "var(--store-display, inherit)" }}
            >
              Designed for longevity, <br />
              <span className="italic text-[#D8B476]">finished by hand.</span>
            </h2>
            <p className="mt-5 max-w-md text-[14.5px] leading-relaxed text-[#C7BFA9]">
              {store?.about ||
                "Every garment is cut in measured runs using thoughtfully sourced textiles, reinforced seams, and timeless proportions."}
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                "Small-Batch Quality Control",
                "Breathable Natural Weaves",
                "Tailored Modern Drape",
                "Priority Doorstep Delivery",
              ].map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-2.5 text-xs text-[#EAE2D0]"
                >
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#B8935A]/25 text-[#D8B476]">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="mt-9">
              <Link
                href={`${base}?page=products`}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#D8B476] px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#14110D] transition hover:bg-white"
              >
                Shop the Edit
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[340px] bg-[#211C16] lg:min-h-[480px]">
            {spotlightImg ? (
              <img
                src={spotlightImg}
                alt="Atelier Craft"
                className="h-full w-full object-cover opacity-90"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2A231B] to-[#14110D]">
                <Sparkles className="h-12 w-12 text-[#D8B476]/40" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#14110D] via-transparent to-transparent lg:block hidden" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   6. TESTIMONIALS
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
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="mb-12 text-center">
          <SectionLabel centered>Verified Client Notes</SectionLabel>
          <h2
            className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-tight tracking-[-0.025em] text-[#14110D]"
            style={{ fontFamily: "var(--store-display, inherit)" }}
          >
            Worn &amp; <span className="italic text-[#B8935A]">Loved</span>
          </h2>
        </div>

        <div
          ref={ref}
          className={`grid gap-5 md:grid-cols-3 transition-all duration-700 ${
            visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
          style={{ transitionTimingFunction: LUXE_EASE }}
        >
          {reviews.map((r, i) => {
            const rating = Number(r.rating) || 5;
            const author = r.author || "Verified Buyer";
            const comment = r.comment || r.body || r.review || "Exceptional finish and fit.";
            const title = r.title || "";

            return (
              <figure
                key={i}
                className="flex flex-col justify-between rounded-[24px] border border-[#DFD2BC] bg-white/85 p-7 shadow-sm backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-[#B8935A]/50 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Quote className="h-6 w-6 text-[#B8935A]/50" strokeWidth={1.3} />
                    <div className="flex gap-0.5 text-[#B8935A]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= rating
                              ? "fill-current"
                              : "fill-neutral-200 text-neutral-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {title && (
                    <p className="mt-4 text-sm font-bold text-[#14110D]">{title}</p>
                  )}

                  <blockquote className="mt-2.5 text-[13.5px] leading-relaxed text-[#3E372F] line-clamp-4">
                    &ldquo;{comment}&rdquo;
                  </blockquote>
                </div>

                <figcaption className="mt-6 flex items-center justify-between border-t border-[#EAE0CE] pt-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#14110D]">
                      {author}
                    </p>
                    <p className="mt-0.5 max-w-[170px] truncate text-[9.5px] uppercase tracking-[0.2em] text-[#8A7F72]">
                      {r.productName}
                    </p>
                  </div>
                  <Link
                    href={`${base}?page=product&product=${r.productId}`}
                    className="grid h-9 w-9 place-items-center rounded-full bg-[#F5EFE4] text-[#14110D] transition hover:bg-[#14110D] hover:text-white"
                  >
                    <ArrowUpRight className="h-4 w-4" />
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
   7. PRIVATE ACCESS NEWSLETTER
   ═══════════════════════════════════════════════════════════ */
function NewsletterCTA({ store }: { store: any }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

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
    <section className="relative overflow-hidden border-t border-[#2A231B] bg-[#14110D] py-20 text-center text-white sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-36 left-1/2 h-[380px] w-[580px] -translate-x-1/2 rounded-full bg-[#B8935A]/20 blur-[120px]"
      />

      <div className="relative mx-auto max-w-xl px-5">
        <SectionLabel centered>Private List</SectionLabel>

        <h2
          className="mt-4 text-[clamp(1.75rem,3.8vw,2.75rem)] leading-tight tracking-[-0.025em]"
          style={{ fontFamily: "var(--store-display, inherit)" }}
        >
          First access to {store?.name || "our"} <br />
          <span className="italic text-[#D8B476]">limited drops</span>
        </h2>

        {submitted ? (
          <div className="mx-auto mt-8 flex max-w-sm items-center justify-center gap-2.5 rounded-full border border-[#B8935A]/40 bg-[#B8935A]/15 px-5 py-3.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D8B476] text-[11px] font-bold text-[#14110D]">
              ✓
            </span>
            <p className="text-sm font-semibold text-white">
              You&apos;re on the private list.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full border border-white/20 bg-white/5 p-1.5 backdrop-blur-md"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[#D8B476] px-6 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#14110D] transition hover:bg-white"
            >
              Join
            </button>
          </form>
        )}

        <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-white/40">
          Private previews &amp; seasonal invitations only
        </p>
      </div>
    </section>
  );
}

export default FashionHomePage;
