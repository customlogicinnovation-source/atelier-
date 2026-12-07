// src/templates/fashion/luxe/sections/BannerCarousel.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from "lucide-react";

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
  if (!link) return `${base}?page=products`;
  const l = link.trim();
  if (/^(https?:|mailto:|tel:)/i.test(l)) return l;
  if (l.startsWith("#")) return l;
  if (l.startsWith(base)) return l;

  const [path, query = ""] = l.split("?");
  const normalized = path.toLowerCase().replace(/\/+$/, "") || "/";
  const MAP: Record<string, string> = {
    "/": "home",
    "/home": "home",
    "/shop": "products",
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
  return l.startsWith("/") ? l : `${base}?page=products`;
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
    bgColor: b.bgColor ?? b.bg_color ?? b.background ?? "#FAF7F2",
    textColor: b.textColor ?? b.text_color ?? b.color ?? "#1A1815",
  };
}

// ═══════════════════════════════════════════════════════════
// COMPONENT — Fashion Luxe (full-bleed editorial style)
// ═══════════════════════════════════════════════════════════
export function FashionLuxeBannerCarousel({
  store,
  slug,
  page,
  banners: dbBanners,
}: Props) {


  // ─── Data priority: DB table → sections → [] ───
  const sections: any[] = Array.isArray(store?.sections) ? store.sections : [];
  const bannerSection = sections.find((s: any) => s?.type === "banner");
  const headerSection = sections.find((s: any) => s?.type === "header");

  const source: any[] =
    Array.isArray(dbBanners) && dbBanners.length > 0
      ? dbBanners
      : bannerSection?.props?.banners ?? [];

  const banners: BannerItem[] = source.map((b, i) => normalizeBanner(b, i));

  const autoPlayMs = bannerSection?.props?.autoPlayMs ?? 5500;
  const accentColor = headerSection?.props?.accentColor ?? "#B8935A";

  const total = banners.length;

  const [index, setIndex] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(true);

  // ═══════════════════════════════════════════════════════════
  // ⭐ FIX #1: total change hone par index reset karo
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (total <= 1) {
      // Single banner → index 0, no transition
      setIndex(0);
      setIsTransitioning(false);
    } else {
      // Multi banner → index 1 (pehla real slide), transition on
      setIndex(1);
      setIsTransitioning(true);
    }
  }, [total]);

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


  if (!banners.length) {
    console.warn("🎨 [BannerCarousel] ⛔ Returning NULL — no banners!");
    return null;
  }

  return (
    <section className="w-full">
      <div className="group relative w-full overflow-hidden bg-[#1A1815]">
        {/* Slides track */}
        <div
          className="flex w-full"
          style={{
            // ⭐ FIX #2: single banner par transform reset
            transform:
              total <= 1 ? "translateX(0)" : `translateX(-${index * 100}%)`,
            transition: isTransitioning
              ? "transform 900ms cubic-bezier(0.65, 0, 0.35, 1)"
              : "none",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {slides.map((banner, i) => {
            // ⭐ FIX #3: single banner ke liye stable key
            const key =
              total <= 1
                ? `single-${banner.id}`
                : i === 0
                ? `clone-last-${banner.id}`
                : i === slides.length - 1
                ? `clone-first-${banner.id}`
                : `real-${banner.id}-${i}`;

            const hasUrl = banner.url && banner.url.length > 0;
            const href = resolveLink(banner.link, slug);

            return (
              <div key={key} className="relative w-full shrink-0">
                <Link href={href} className="block w-full">
                  <div
                    className="relative aspect-[16/9] w-full overflow-hidden sm:aspect-[21/9] lg:aspect-[24/9]"
                    style={{ backgroundColor: banner.bgColor }}
                  >
                    {/* Image */}
                    {hasUrl && (
                      <img
                        src={banner.url}
                        alt={banner.altText || `Banner ${i + 1}`}
                        className="absolute inset-0 h-full w-full object-cover"
                        onLoad={() => {
                          
                        }}
                        onError={(e) => {
                          
                        }}
                      />
                    )}

                    {/* Dark gradient overlay — luxe editorial */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />

                    {/* Text content — bottom-left (editorial style) */}
                    {(banner.title || banner.subtitle || banner.ctaText) && (
                      <div className="absolute inset-0 flex items-end">
                        <div className="w-full px-6 pb-10 sm:px-10 sm:pb-14 lg:px-16 lg:pb-20">
                          <div className="max-w-2xl">
                            {/* Eyebrow */}
                            <div className="mb-4 inline-flex items-center gap-2 border-b border-white/40 pb-2">
                              <Sparkles
                                className="h-3 w-3"
                                style={{ color: "#E8C89A" }}
                                strokeWidth={2.4}
                              />
                              <span
                                className="text-[10px] font-bold uppercase tracking-[0.32em]"
                                style={{ color: "#E8C89A" }}
                              >
                                Atelier Collection
                              </span>
                            </div>

                            {banner.title && (
                              <h2
                                className="font-[family-name:var(--store-display)] text-[clamp(1.75rem,5vw,4rem)] font-normal leading-[0.95] tracking-[-0.02em] text-white"
                                style={{ color: "#FFFFFF" }}
                              >
                                {banner.title}
                              </h2>
                            )}

                            {banner.subtitle && (
                              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                                {banner.subtitle}
                              </p>
                            )}

                            {banner.ctaText && (
                              <span className="group/cta mt-7 inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.32em] text-white">
                                <span
                                  className="relative pb-1"
                                  style={{
                                    borderBottom: `1px solid ${accentColor}`,
                                  }}
                                >
                                  {banner.ctaText}
                                </span>
                                <ArrowRight
                                  className="h-3.5 w-3.5 transition-transform group-hover/cta:translate-x-1"
                                  style={{ color: accentColor }}
                                  strokeWidth={2.4}
                                />
                              </span>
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

        {/* Arrows — Luxe minimal style */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous banner"
              className="absolute left-5 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/30 bg-black/40 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100 hover:border-white hover:bg-black/60 sm:left-8 sm:h-12 sm:w-12"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next banner"
              className="absolute right-5 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/30 bg-black/40 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100 hover:border-white hover:bg-black/60 sm:right-8 sm:h-12 sm:w-12"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
            </button>
          </>
        )}

        {/* Dots — bottom-right editorial */}
        {total > 1 && (
          <div className="absolute bottom-6 right-6 z-10 flex items-center gap-3 sm:bottom-8 sm:right-10 lg:bottom-10 lg:right-16">
            {banners.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setIsTransitioning(true);
                  setIndex(i + 1);
                }}
                aria-label={`Go to banner ${i + 1}`}
                className="transition-all duration-300"
                style={{
                  width: i === realIndex ? "2.5rem" : "0.5rem",
                  height: "1.5px",
                  background:
                    i === realIndex ? accentColor : "rgba(255,255,255,0.4)",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}