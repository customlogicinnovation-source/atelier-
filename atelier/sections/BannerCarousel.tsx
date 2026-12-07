// src/templates/fashion/atelier/sections/BannerCarousel.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════
type BannerItem = {
  id: string;
  url: string;
  altText?: string;
  link?: string;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  bgColor?: string;
  textColor?: string;
};

interface Props {
  store?: any;
  slug: string;
  page?: string;
  banners?: any[];
  /** ⭐ Support both — direct props OR props object (from HomePage) */
  props?: any;
}

// ═══════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════
function resolveBannerUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return "";
  const url = rawUrl.trim();
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  )
    return url;
  return url.startsWith("/") ? url : `/${url}`;
}

function resolveLink(link: string | undefined, slug: string): string {
  const base = `/store/${slug}`;
  if (!link) return `${base}?page=shop`;
  const l = link.trim();
  if (/^(https?:|mailto:|tel:)/i.test(l)) return l;
  if (l.startsWith("#")) return l;
  if (l.startsWith(base)) return l;

  const [path, query = ""] = l.split("?");
  const normalized = path.toLowerCase().replace(/\/+$/, "") || "/";
  const MAP: Record<string, string> = {
    "/": "home",
    "/home": "home",
    "/shop": "shop",
    "/products": "products",
    "/collections": "products",
    "/about": "about",
    "/contact": "contact",
    "/cart": "cart",
    "/account": "account",
  };
  const page = MAP[normalized];
  if (page === "home") return base;
  if (page) return `${base}?page=${page}${query ? `&${query}` : ""}`;
  return l.startsWith("/") ? l : `${base}?page=shop`;
}

function normalizeBanner(b: any, i: number): BannerItem {
  return {
    id: b.id || `banner-${i}`,
    url: resolveBannerUrl(b.url || b.image_url || b.imageUrl),
    altText: b.altText ?? b.alt_text ?? b.alt ?? undefined,
    link: b.link ?? b.link_url ?? b.linkUrl ?? b.href ?? undefined,
    title: b.title ?? b.heading ?? undefined,
    subtitle: b.subtitle ?? b.sub_heading ?? undefined,
    ctaText: b.ctaText ?? b.cta_text ?? b.cta ?? undefined,
    bgColor: b.bgColor ?? b.bg_color ?? b.background ?? "#000000",
    textColor: b.textColor ?? b.text_color ?? b.color ?? "#FFFFFF",
  };
}

// ═══════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════
export function FashionAtelierBannerCarousel({
  store: storeProp,
  slug: slugProp,
  page: pageProp,
  banners: bannersProp,
  props: propsObj,
}: Props) {
  // ⭐ SUPPORT BOTH: direct props OR props object from HomePage
  const store = storeProp || propsObj?.data?.store || propsObj?.store;
  const slug = slugProp || propsObj?.slug || propsObj?.data?.slug || "";
  const page = pageProp || propsObj?.page;

  // ⭐ Banners from multiple sources:
  // 1. Direct `banners` prop
  // 2. `props.banners` (HomePage pattern)
  // 3. `props.data.banners`
  // 4. Store sections fallback
  const directBanners = bannersProp || propsObj?.banners || propsObj?.data?.banners;

  const sections: any[] = Array.isArray(store?.sections) ? store.sections : [];
  const bannerSection = sections.find((s: any) => s?.type === "banner");
  const headerSection = sections.find((s: any) => s?.type === "header");

  const source: any[] =
    Array.isArray(directBanners) && directBanners.length > 0
      ? directBanners
      : bannerSection?.props?.banners ?? [];

  const banners: BannerItem[] = source.map((b, i) => normalizeBanner(b, i));

  const autoPlayMs = bannerSection?.props?.autoPlayMs ?? 6000;
  const total = banners.length;

  const [index, setIndex] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(true);

  // ⭐ FIX: single banner → no clones
  const slides =
    total <= 1 ? banners : [banners[total - 1], ...banners, banners[0]];

  const next = useCallback(() => {
    if (total <= 1) return;
    setIsTransitioning(true);
    setIndex((i) => i + 1);
  }, [total]);

  const prev = useCallback(() => {
    if (total <= 1) return;
    setIsTransitioning(true);
    setIndex((i) => i - 1);
  }, [total]);

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const t = setInterval(next, autoPlayMs);
    return () => clearInterval(t);
  }, [isPaused, next, autoPlayMs, total]);

  const handleTransitionEnd = () => {
    if (total <= 1) return;
    if (index === total + 1) {
      setIsTransitioning(false);
      setIndex(1);
    }
    if (index === 0) {
      setIsTransitioning(false);
      setIndex(total);
    }
  };

  useEffect(() => {
    if (!isTransitioning) {
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsTransitioning(true));
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [isTransitioning]);

  const realIndex = total > 0 ? ((index - 1) % total + total) % total : 0;

  // ⭐ FIX: agar banners nahi hain to render mat karo
  if (!banners.length) return null;

  // ⭐ FIX: single banner — simple static image
  if (total === 1) {
    const banner = banners[0];
    const href = resolveLink(banner.link, slug);
    const hasUrl = banner.url && banner.url.length > 0;

    return (
      <section className="w-full bg-black">
        <Link href={href} className="group block w-full">
          <div
            className="relative aspect-[16/9] w-full overflow-hidden sm:aspect-[21/9] lg:aspect-[24/9]"
            style={{ backgroundColor: banner.bgColor }}
          >
            {hasUrl && (
              <img
                src={banner.url}
                alt={banner.altText || "Banner"}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-black/10" />

            {/* Top-right: Collection tag */}
            <div className="absolute right-5 top-5 z-10 sm:right-8 sm:top-8 lg:right-14 lg:top-12">
              <span className="border border-white/30 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.28em] text-white/80 backdrop-blur-sm">
                Atelier · New Drop
              </span>
            </div>

            {/* Bottom-left: Content */}
            {(banner.title || banner.subtitle || banner.ctaText) && (
              <div className="absolute inset-x-0 bottom-0 z-10">
                <div className="w-full px-5 pb-8 sm:px-8 sm:pb-12 lg:px-14 lg:pb-16">
                  <div className="max-w-3xl">
                    {banner.title && (
                      <h2
                        className="font-[family-name:var(--store-display)] text-[clamp(2rem,6vw,5rem)] font-bold uppercase leading-[0.92] tracking-[-0.03em] text-white"
                        style={{ color: banner.textColor || "#FFFFFF" }}
                      >
                        {banner.title}
                      </h2>
                    )}

                    {banner.subtitle && (
                      <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                        {banner.subtitle}
                      </p>
                    )}

                    {banner.ctaText && (
                      <div className="mt-8 inline-flex items-center gap-3 border-b-2 border-white pb-1 transition-all group-hover:gap-5">
                        <span className="text-[11px] font-bold uppercase tracking-[0.32em] text-white">
                          {banner.ctaText}
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 text-white transition-transform group-hover:rotate-45"
                          strokeWidth={2.4}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Link>
      </section>
    );
  }

  // ⭐ MULTIPLE BANNERS — full carousel
  return (
    <section className="w-full bg-black">
      <div
        className="group relative w-full overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Slides track */}
        <div
          className="flex w-full"
          style={{
            transform: `translateX(-${index * 100}%)`,
            transition: isTransitioning
              ? "transform 1000ms cubic-bezier(0.77, 0, 0.175, 1)"
              : "none",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {slides.map((banner, i) => {
            const key =
              i === 0
                ? `clone-last-${banner.id}`
                : i === slides.length - 1
                ? `clone-first-${banner.id}`
                : `real-${banner.id}-${i}`;

            const hasUrl = banner.url && banner.url.length > 0;
            const href = resolveLink(banner.link, slug);

            const realIdx =
              i === 0 ? total : i === slides.length - 1 ? 1 : i;
            const counter = `${String(realIdx).padStart(2, "0")} / ${String(
              total
            ).padStart(2, "0")}`;

            return (
              <div key={key} className="relative w-full shrink-0">
                <Link href={href} className="block w-full">
                  <div
                    className="relative aspect-[16/9] w-full overflow-hidden sm:aspect-[21/9] lg:aspect-[24/9]"
                    style={{ backgroundColor: banner.bgColor }}
                  >
                    {hasUrl && (
                      <img
                        src={banner.url}
                        alt={banner.altText || `Banner ${i + 1}`}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute inset-0 bg-black/10" />

                    {/* Top-left: Index counter */}
                    <div className="absolute left-5 top-5 z-10 flex items-center gap-3 sm:left-8 sm:top-8 lg:left-14 lg:top-12">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-white/70">
                        {counter}
                      </span>
                      <span className="h-px w-8 bg-white/40 sm:w-12" />
                    </div>

                    {/* Top-right: Tag */}
                    <div className="absolute right-5 top-5 z-10 sm:right-8 sm:top-8 lg:right-14 lg:top-12">
                      <span className="border border-white/30 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.28em] text-white/80 backdrop-blur-sm">
                        Atelier · New Drop
                      </span>
                    </div>

                    {/* Bottom-left: Content */}
                    {(banner.title || banner.subtitle || banner.ctaText) && (
                      <div className="absolute inset-x-0 bottom-0 z-10">
                        <div className="w-full px-5 pb-8 sm:px-8 sm:pb-12 lg:px-14 lg:pb-16">
                          <div className="max-w-3xl">
                            {banner.title && (
                              <h2
                                className="font-[family-name:var(--store-display)] text-[clamp(2rem,6vw,5rem)] font-bold uppercase leading-[0.92] tracking-[-0.03em] text-white"
                                style={{ color: banner.textColor || "#FFFFFF" }}
                              >
                                {banner.title}
                              </h2>
                            )}

                            {banner.subtitle && (
                              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                                {banner.subtitle}
                              </p>
                            )}

                            {banner.ctaText && (
                              <div className="mt-8 inline-flex items-center gap-3 border-b-2 border-white pb-1 transition-all group-hover:gap-5">
                                <span className="text-[11px] font-bold uppercase tracking-[0.32em] text-white">
                                  {banner.ctaText}
                                </span>
                                <ArrowUpRight
                                  className="h-4 w-4 text-white transition-transform group-hover:rotate-45"
                                  strokeWidth={2.4}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous banner"
          className="absolute left-0 top-1/2 z-20 flex h-14 w-10 -translate-y-1/2 items-center justify-center bg-black/60 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-black sm:h-16 sm:w-12"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next banner"
          className="absolute right-0 top-1/2 z-20 flex h-14 w-10 -translate-y-1/2 items-center justify-center bg-black/60 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-black sm:h-16 sm:w-12"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
        </button>

        {/* Dots */}
        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 sm:bottom-8 sm:right-8 lg:bottom-12 lg:right-14">
          {banners.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setIsTransitioning(true);
                setIndex(i + 1);
              }}
              aria-label={`Go to banner ${i + 1}`}
              className="h-[2px] transition-all duration-300"
              style={{
                width: i === realIndex ? "2.5rem" : "1rem",
                background:
                  i === realIndex ? "#FFFFFF" : "rgba(255,255,255,0.35)",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}