// src/templates/fashion/aakar/sections/BannerCarousel.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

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
  props?: any;
}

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
    bgColor: b.bgColor ?? b.bg_color ?? b.background ?? "#FAF7F2",
    textColor: b.textColor ?? b.text_color ?? b.color ?? "#141210",
  };
}

export function FashionAakarBannerCarousel({
  store: storeProp,
  slug: slugProp,
  banners: bannersProp,
  props: propsObj,
}: Props) {
  const store = storeProp || propsObj?.data?.store || propsObj?.store;
  const slug = slugProp || propsObj?.slug || propsObj?.data?.slug || "";

  const directBanners =
    bannersProp || propsObj?.banners || propsObj?.data?.banners;

  const sections: any[] = Array.isArray(store?.sections) ? store.sections : [];
  const bannerSection = sections.find((s: any) => s?.type === "banner");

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

  const realIndex = total > 0 ? (((index - 1) % total) + total) % total : 0;

  if (!banners.length) return null;

  const activeBanner = banners[realIndex] || banners[0];
  const activeHref = resolveLink(activeBanner.link, slug);

  return (
    <section
      className="relative overflow-hidden border-b border-line bg-[#FAF7F2] py-6 sm:py-10 lg:py-14"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        {/* ASYMMETRIC SPLIT EDITORIAL STAGE */}
        <div className="grid items-center gap-6 rounded-3xl border border-line/80 bg-white p-4 shadow-[0_20px_60px_-28px_rgba(20,18,16,0.16)] sm:p-6 lg:grid-cols-12 lg:gap-10 lg:p-10">
          {/* LEFT 5 COLS: Editorial Story & Controls */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-[#FAF7F2] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-stone">
                <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                Aakar Runway
              </span>

              {total > 1 && (
                <span className="font-mono text-xs font-bold tabular-nums text-stone">
                  {String(realIndex + 1).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>
              )}
            </div>

            <div
              key={activeBanner.id + "-" + realIndex}
              className="mt-6 animate-[aakarPageReveal_420ms_cubic-bezier(0.22,1,0.36,1)_both] lg:mt-8"
            >
              {activeBanner.title && (
                <h2 className="font-display text-[clamp(2rem,4.2vw,3.6rem)] font-medium leading-[1.03] tracking-[-0.025em] text-ink">
                  {activeBanner.title}
                </h2>
              )}

              {activeBanner.subtitle && (
                <p className="mt-4 max-w-md text-sm leading-relaxed text-graphite sm:text-[15px]">
                  {activeBanner.subtitle}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={activeHref}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.18em] text-white shadow-sm transition-all duration-300 hover:bg-accent"
                >
                  <span>{activeBanner.ctaText || "Discover edit"}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>

                {total > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={prev}
                      aria-label="Previous slide"
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-[#FAF7F2] text-ink transition hover:border-ink hover:bg-ink hover:text-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={next}
                      aria-label="Next slide"
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-[#FAF7F2] text-ink transition hover:border-ink hover:bg-ink hover:text-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {total > 1 && (
              <div className="mt-8 flex items-center gap-2 border-t border-line/70 pt-5">
                {banners.map((b, i) => (
                  <button
                    key={b.id || i}
                    type="button"
                    onClick={() => {
                      setIsTransitioning(true);
                      setIndex(i + 1);
                    }}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${
                      i === realIndex
                        ? "w-10 bg-accent"
                        : "w-3 bg-line hover:bg-stone"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT 7 COLS: Framed Lookbook Visual Track */}
          <div className="relative overflow-hidden rounded-2xl border border-line/70 bg-bone-2 lg:col-span-7">
            <div
              className="flex w-full"
              style={{
                transform: `translateX(-${index * 100}%)`,
                transition: isTransitioning
                  ? "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)"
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
                const href = resolveLink(banner.link, slug);

                return (
                  <Link
                    key={key}
                    href={href}
                    className="group relative aspect-[16/10] w-full shrink-0 overflow-hidden sm:aspect-[16/9]"
                  >
                    {banner.url ? (
                      <img
                        src={banner.url}
                        alt={banner.altText || banner.title || "Lookbook"}
                        className="h-full w-full object-cover object-center transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-ink text-xs uppercase tracking-[0.25em] text-white/50">
                        {banner.title || "Aakar Edit"}
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}