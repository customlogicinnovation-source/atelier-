// src/templates/fashion/aakar/layout/Header.tsx

"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Menu,
  X,
  Search,
  ShoppingBag,
  User,
  Heart,
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
  Package,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import type { UICategory, UISubcategory } from "@/lib/store-data";

const DEFAULT_HEADER = {
  brandText: "Aakar",
  logoUrl: "",
  bgColor: "#FAF7F2",
  textColor: "#141210",
  accentColor: "#B86B35",
  navLinks: [
    { label: "Shop", href: "?page=products" },
    { label: "About", href: "?page=about" },
    { label: "Contact", href: "?page=contact" },
  ],
  showCart: true,
  showSearch: true,
  showAccount: true,
  showWishlist: true,
  announcement: "",
  announcementBg: "#141210",
  announcementText: "#FAF7F2",
};

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeName(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

function isActiveEntity(item: any): boolean {
  if (!item || typeof item !== "object") return false;
  if (item.isActive === false || item.active === false) return false;
  if (item.data?.isActive === false || item.data?.active === false) return false;

  const rawStatus =
    item.status !== undefined &&
    item.status !== null &&
    String(item.status).trim() !== ""
      ? String(item.status).trim().toLowerCase()
      : item.data?.status !== undefined &&
          item.data?.status !== null &&
          String(item.data.status).trim() !== ""
        ? String(item.data.status).trim().toLowerCase()
        : "";

  if (rawStatus) {
    return rawStatus === "active";
  }
  return true;
}

function getLogoInfo(url: string) {
  if (!url) return { hasTransparency: false, isVector: false };
  const clean = url.split("?")[0].split("#")[0];
  const ext = clean.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, { hasTransparency: boolean; isVector: boolean }> = {
    png: { hasTransparency: true, isVector: false },
    webp: { hasTransparency: true, isVector: false },
    svg: { hasTransparency: true, isVector: true },
    gif: { hasTransparency: true, isVector: false },
    avif: { hasTransparency: true, isVector: false },
    jpg: { hasTransparency: false, isVector: false },
    jpeg: { hasTransparency: false, isVector: false },
    bmp: { hasTransparency: false, isVector: false },
    ico: { hasTransparency: true, isVector: false },
  };
  if (url.startsWith("data:image/")) {
    if (url.includes("svg")) return { hasTransparency: true, isVector: true };
    if (url.includes("png")) return { hasTransparency: true, isVector: false };
    if (url.includes("jpeg") || url.includes("jpg"))
      return { hasTransparency: false, isVector: false };
    if (url.includes("webp")) return { hasTransparency: true, isVector: false };
    return { hasTransparency: true, isVector: false };
  }
  return map[ext] || { hasTransparency: false, isVector: false };
}

function isColorDark(color: string): boolean {
  const hex = color.replace("#", "");
  if (hex.length === 3) {
    const r = parseInt(hex[0] + hex[0], 16);
    const g = parseInt(hex[1] + hex[1], 16);
    const b = parseInt(hex[2] + hex[2], 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
  }
  if (hex.length === 6) {
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
  }
  return false;
}

function scrollToCollectionTop() {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function LogoImage({
  src,
  alt,
  bgColor,
  textColor,
}: {
  src: string;
  alt: string;
  bgColor: string;
  textColor: string;
}) {
  const info = getLogoInfo(src);
  const [error, setError] = useState(false);
  const isDarkBg = isColorDark(bgColor);

  if (error) {
    return (
      <span
        className="font-display text-base font-bold uppercase tracking-[0.28em] sm:text-xl lg:text-2xl"
        style={{ color: textColor }}
      >
        {alt}
      </span>
    );
  }

  const cls =
    "h-7 w-auto max-w-[120px] object-contain sm:h-8 sm:max-w-[145px] lg:h-9 lg:max-w-[170px]";

  if (info.isVector || info.hasTransparency) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setError(true)}
        className={cls}
      />
    );
  }

  if (!info.hasTransparency && isDarkBg) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setError(true)}
        className={cls}
        style={{ mixBlendMode: "screen" }}
      />
    );
  }

  return (
    <div className="flex items-center justify-center rounded-xl bg-white px-2.5 py-1 shadow-2xs">
      <img
        src={src}
        alt={alt}
        onError={() => setError(true)}
        className="h-6 w-auto max-w-[105px] object-contain sm:h-7 sm:max-w-[130px]"
      />
    </div>
  );
}

export function AakarHeader({
  props: dbProps,
  base,
  customer,
  resolveHref,
  categories = [],
  subcategories = [],
  products = [],
}: {
  props?: any;
  base: string;
  customer: { id: number; name: string; email: string } | null;
  resolveHref: (href: string) => string;
  categories?: UICategory[];
  subcategories?: UISubcategory[];
  products?: any[];
}) {
  const { count, hydrated } = useCart();
  const wish = useWishlist();
  const searchParams = useSearchParams();
  const activePageParam = searchParams?.get("page") || "";
  const activeCategoryParam = searchParams?.get("category") || "";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [desktopSearchExpanded, setDesktopSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);

  const p = { ...DEFAULT_HEADER, ...(dbProps || {}) };
  const isDarkBg = isColorDark(p.bgColor);

  const border = isDarkBg ? "rgba(255,255,255,0.1)" : "rgba(20,18,16,0.08)";
  const subtleSurface = isDarkBg
    ? "rgba(255,255,255,0.06)"
    : "rgba(20,18,16,0.04)";

  const safeCategories = useMemo(
    () => (Array.isArray(categories) ? categories.filter(isActiveEntity) : []),
    [categories]
  );

  const safeProducts = useMemo(
    () =>
      Array.isArray(products)
        ? products.filter((prod: any) => isActiveEntity(prod))
        : [],
    [products]
  );

  const allCategories = useMemo(
    () =>
      safeCategories.map((c: UICategory) => {
        const label = String(c.name || "Collection").trim();
        const urlSlug = slugifyVal(c.slug || label);
        return {
          id: c.id || label,
          label,
          nameKey: normalizeName(label),
          slug: urlSlug,
          image: c.image || null,
          href: `?page=collection&category=${urlSlug}`,
        };
      }),
    [safeCategories]
  );

  const updateCategoryScrollButtons = useCallback(() => {
    const el = categoryScrollRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  const scrollCategoriesBy = (direction: "left" | "right") => {
    const el = categoryScrollRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const el = categoryScrollRef.current;
    updateCategoryScrollButtons();
    const raf = requestAnimationFrame(updateCategoryScrollButtons);
    window.addEventListener("resize", updateCategoryScrollButtons, {
      passive: true,
    });

    let ro: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        updateCategoryScrollButtons();
      });
      ro.observe(el);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateCategoryScrollButtons);
      ro?.disconnect();
    };
  }, [updateCategoryScrollButtons, allCategories.length]);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || q.length < 2) {
      return { categories: [], products: [] };
    }

    const matchedCategories = allCategories
      .filter((c) => c.label.toLowerCase().includes(q))
      .slice(0, 5);

    const matchedProducts = safeProducts
      .filter((prod: any) => {
        const name = String(prod.name || "").toLowerCase();
        const category = String(prod.category || "").toLowerCase();
        const tags = Array.isArray(prod.tags)
          ? prod.tags.join(" ").toLowerCase()
          : "";
        return name.includes(q) || category.includes(q) || tags.includes(q);
      })
      .slice(0, 8);

    return { categories: matchedCategories, products: matchedProducts };
  }, [searchQuery, allCategories, safeProducts]);

  const hasSuggestions =
    suggestions.categories.length > 0 || suggestions.products.length > 0;

  useEffect(() => {
    setHeaderHidden(false);
    if (activeCategoryParam) {
      scrollToCollectionTop();
    }
  }, [activePageParam, activeCategoryParam]);

  useEffect(() => {
    const HIDE_AFTER = 240;
    const SHOW_BEFORE = 40;
    const DELTA_DOWN = 14;
    const DELTA_UP = 6;
    const COOLDOWN = 220;

    let lastY = window.scrollY;
    let lockUntil = performance.now() + 300;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const y = window.scrollY;
        const now = performance.now();
        const delta = y - lastY;

        setScrolled(y > 10);

        if (y <= SHOW_BEFORE || y < HIDE_AFTER) {
          setHeaderHidden(false);
          lastY = y;
          ticking = false;
          return;
        }

        if (now < lockUntil) {
          lastY = y;
          ticking = false;
          return;
        }

        if (delta > DELTA_DOWN) {
          setHeaderHidden(true);
          lockUntil = now + COOLDOWN;
        } else if (delta < -DELTA_UP) {
          setHeaderHidden(false);
          lockUntil = now + COOLDOWN;
        }

        lastY = y;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (desktopSearchExpanded) {
      setTimeout(() => desktopSearchInputRef.current?.focus(), 60);
    }
  }, [desktopSearchExpanded]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
        if (!searchQuery.trim()) {
          setDesktopSearchExpanded(false);
        }
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [searchQuery]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
        setShowSuggestions(false);
        setDesktopSearchExpanded(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    window.location.href = resolveHref(
      `?page=products&q=${encodeURIComponent(searchQuery.trim())}`
    );
    setSearchOpen(false);
    setShowSuggestions(false);
    setDesktopSearchExpanded(false);
    setSearchQuery("");
  };

  const isAllActive = activePageParam === "products" && !activeCategoryParam;

  return (
    <>
      {p.announcement && (
        <div
          className="text-center"
          style={{
            backgroundColor: p.announcementBg,
            color: p.announcementText,
          }}
        >
          <div className="mx-auto max-w-[1600px] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] sm:px-6 sm:py-2 sm:text-[11px]">
            {p.announcement}
          </div>
        </div>
      )}

      {/* 3-COLUMN LUXURY COUTURE HEADER */}
      <header
        className="sticky top-0 z-50 w-full backdrop-blur-xl transition-all duration-300 ease-out"
        style={{
          backgroundColor: scrolled
            ? isDarkBg
              ? "rgba(20, 18, 16, 0.9)"
              : "rgba(250, 247, 242, 0.92)"
            : p.bgColor,
          color: p.textColor,
          borderBottom: `1px solid ${border}`,
          boxShadow: scrolled
            ? "0 10px 30px -15px rgba(0,0,0,0.12)"
            : "none",
          transform:
            headerHidden && !mobileOpen && !searchOpen
              ? "translateY(-100%)"
              : "translateY(0)",
        }}
      >
        <div className="mx-auto w-full max-w-[1600px] px-3.5 sm:px-6 lg:px-10">
          {/* TOP ROW: Left Nav | Centered Brand Mark | Right Action Cluster */}
          <div
            className={`grid grid-cols-[1fr_auto_1fr] items-center gap-2 transition-all duration-300 ${
              scrolled ? "py-2.5 lg:py-3" : "py-3.5 lg:py-4"
            }`}
          >
            {/* LEFT: Mobile Menu Trigger + Desktop Quick Editorial Links */}
            <div className="flex items-center gap-2 lg:gap-5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition hover:scale-105 lg:hidden cursor-pointer"
                style={{
                  color: p.textColor,
                  borderColor: border,
                  backgroundColor: subtleSurface,
                }}
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" strokeWidth={1.8} />
              </button>

              <nav className="hidden items-center gap-5 lg:flex">
                <Link
                  href={resolveHref("?page=products")}
                  onClick={() => scrollToCollectionTop()}
                  className="group relative py-1 text-[11px] font-semibold uppercase tracking-[0.2em] transition-opacity hover:opacity-100 cursor-pointer"
                  style={{
                    color: p.textColor,
                    opacity: isAllActive ? 1 : 0.72,
                  }}
                >
                  Editions
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left transition-transform duration-300 ${
                      isAllActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                    style={{ backgroundColor: p.accentColor }}
                  />
                </Link>
                {p.navLinks?.slice(1, 3).map((item: any) => (
                  <Link
                    key={item.label}
                    href={resolveHref(item.href)}
                    className="group relative py-1 text-[11px] font-semibold uppercase tracking-[0.2em] opacity-72 transition-opacity hover:opacity-100 cursor-pointer"
                    style={{ color: p.textColor }}
                  >
                    {item.label}
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
                      style={{ backgroundColor: p.accentColor }}
                    />
                  </Link>
                ))}
              </nav>
            </div>

            {/* CENTER: Couture Brand Signature */}
            <Link
              href={base}
              className="group flex items-center justify-center gap-2.5 text-center transition hover:opacity-90 cursor-pointer"
              aria-label={p.brandText}
            >
              {p.logoUrl ? (
                <LogoImage
                  src={p.logoUrl}
                  alt={p.brandText}
                  bgColor={p.bgColor}
                  textColor={p.textColor}
                />
              ) : (
                <div className="flex items-center gap-2.5">
                  <span
                    className="hidden h-2 w-2 rotate-45 transition-transform duration-500 group-hover:rotate-[225deg] sm:inline-block"
                    style={{ backgroundColor: p.accentColor }}
                  />
                  <span
                    className="font-display text-lg font-bold uppercase tracking-[0.3em] sm:text-xl lg:text-2xl lg:tracking-[0.36em]"
                    style={{ color: p.textColor }}
                  >
                    {p.brandText}
                  </span>
                  <span
                    className="hidden h-2 w-2 rotate-45 transition-transform duration-500 group-hover:rotate-[225deg] sm:inline-block"
                    style={{ backgroundColor: p.accentColor }}
                  />
                </div>
              )}
            </Link>

            {/* RIGHT: Expandable Search + Icons + Solid Cart Pill */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-2">
              {p.showSearch !== false && (
                <div ref={searchWrapRef} className="relative hidden lg:block">
                  {desktopSearchExpanded ? (
                    <form onSubmit={submitSearch}>
                      <div
                        className="flex h-9 w-64 items-center gap-2 rounded-full border bg-white px-3.5 shadow-sm transition-all duration-300"
                        style={{ borderColor: p.accentColor }}
                      >
                        <Search
                          className="h-3.5 w-3.5 shrink-0 text-stone-400"
                          strokeWidth={2.2}
                        />
                        <input
                          ref={desktopSearchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setShowSuggestions(true);
                          }}
                          onFocus={() => setShowSuggestions(true)}
                          placeholder="Search silhouettes..."
                          className="w-full bg-transparent text-xs font-medium text-stone-900 outline-none placeholder:text-stone-400"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setShowSuggestions(false);
                            setDesktopSearchExpanded(false);
                          }}
                          className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                          aria-label="Close search"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDesktopSearchExpanded(true)}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition hover:-translate-y-0.5"
                      style={{
                        color: p.textColor,
                        borderColor: border,
                        backgroundColor: subtleSurface,
                      }}
                      aria-label="Search"
                    >
                      <Search className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  )}

                  {showSuggestions && searchQuery.length >= 2 && (
                    <div
                      className="absolute right-0 top-full z-50 mt-2.5 w-[350px] overflow-hidden rounded-2xl border bg-white shadow-2xl"
                      style={{
                        borderColor: "rgba(0,0,0,0.08)",
                        animation:
                          "aakarFadeDown 200ms cubic-bezier(0.22,1,0.36,1)",
                      }}
                    >
                      {hasSuggestions ? (
                        <>
                          <div className="max-h-[360px] overflow-y-auto overscroll-contain">
                            {suggestions.categories.length > 0 && (
                              <div className="p-2">
                                <p className="sticky top-0 z-10 bg-white px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-stone-400">
                                  Collections
                                </p>
                                {suggestions.categories.map((cat) => (
                                  <Link
                                    key={cat.nameKey}
                                    href={resolveHref(cat.href)}
                                    onClick={() => {
                                      setShowSuggestions(false);
                                      setSearchQuery("");
                                      setDesktopSearchExpanded(false);
                                      scrollToCollectionTop();
                                    }}
                                    className="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-stone-50"
                                  >
                                    {cat.image ? (
                                      <span className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                                        <img
                                          src={cat.image}
                                          alt={cat.label}
                                          className="h-full w-full object-cover object-top"
                                        />
                                      </span>
                                    ) : (
                                      <span
                                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                                        style={{
                                          backgroundColor: `${p.accentColor}15`,
                                        }}
                                      >
                                        <Package
                                          className="h-4 w-4"
                                          style={{ color: p.accentColor }}
                                        />
                                      </span>
                                    )}
                                    <span className="text-[13px] font-semibold text-stone-800">
                                      {cat.label}
                                    </span>
                                    <ArrowRight className="ml-auto h-3.5 w-3.5 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-stone-600" />
                                  </Link>
                                ))}
                              </div>
                            )}

                            {suggestions.products.length > 0 && (
                              <div
                                className="border-t p-2"
                                style={{ borderColor: "rgba(0,0,0,0.06)" }}
                              >
                                <p className="sticky top-0 z-10 bg-white px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-stone-400">
                                  Silhouettes
                                </p>
                                {suggestions.products.map((prod: any) => (
                                  <Link
                                    key={prod.id}
                                    href={resolveHref(
                                      `?page=product&product=${prod.id}`
                                    )}
                                    onClick={() => {
                                      setShowSuggestions(false);
                                      setSearchQuery("");
                                      setDesktopSearchExpanded(false);
                                    }}
                                    className="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-stone-50"
                                  >
                                    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                                      {prod.image && (
                                        <img
                                          src={prod.image}
                                          alt=""
                                          className="h-full w-full object-cover"
                                        />
                                      )}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-[12.5px] font-semibold text-stone-800">
                                        {prod.name}
                                      </p>
                                      <p className="truncate text-[10.5px] text-stone-400">
                                        {prod.category || "Piece"}
                                      </p>
                                    </div>
                                    <span
                                      className="shrink-0 text-[12px] font-bold tabular-nums"
                                      style={{ color: p.accentColor }}
                                    >
                                      ₹
                                      {Number(prod.price || 0).toLocaleString(
                                        "en-IN"
                                      )}
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>

                          <div
                            className="border-t bg-stone-50/70 p-2"
                            style={{ borderColor: "rgba(0,0,0,0.06)" }}
                          >
                            <button
                              type="button"
                              onClick={(e) => submitSearch(e as any)}
                              className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 transition hover:bg-white"
                            >
                              <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-stone-700">
                                <TrendingUp
                                  className="h-3.5 w-3.5"
                                  style={{ color: p.accentColor }}
                                />
                                View all results
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-stone-400" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="p-6 text-center">
                          <p className="text-[13px] font-medium text-stone-600">
                            No matches for &ldquo;{searchQuery}&rdquo;
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {p.showSearch !== false && (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition hover:scale-105 lg:hidden"
                  style={{
                    color: p.textColor,
                    borderColor: border,
                    backgroundColor: subtleSurface,
                  }}
                  aria-label="Search"
                >
                  <Search className="h-4 w-4" strokeWidth={1.8} />
                </button>
              )}

              {p.showWishlist !== false && (
                <Link
                  href={resolveHref("?page=wishlist")}
                  className="relative hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition hover:-translate-y-0.5 sm:flex"
                  style={{
                    color: p.textColor,
                    borderColor: border,
                    backgroundColor: subtleSurface,
                  }}
                  aria-label="Wishlist"
                >
                  <Heart className="h-4 w-4" strokeWidth={1.8} />
                  {wish.ready && wish.ids.length > 0 && (
                    <span
                      className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[8.5px] font-bold text-white shadow-2xs"
                      style={{ backgroundColor: p.accentColor }}
                    >
                      {wish.ids.length > 9 ? "9+" : wish.ids.length}
                    </span>
                  )}
                </Link>
              )}

              {p.showAccount !== false && (
                <Link
                  href={resolveHref("?page=account")}
                  className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition hover:-translate-y-0.5 sm:flex"
                  style={{
                    color: p.textColor,
                    borderColor: border,
                    backgroundColor: subtleSurface,
                  }}
                  aria-label="Account"
                >
                  <User className="h-4 w-4" strokeWidth={1.8} />
                </Link>
              )}

              {p.showCart !== false && (
                <Link
                  href={resolveHref("?page=cart")}
                  className="group relative flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 sm:px-4"
                  style={{
                    backgroundColor: isDarkBg ? p.accentColor : "#141210",
                  }}
                  aria-label="Cart"
                >
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
                  <span className="hidden text-[10.5px] font-bold uppercase tracking-[0.16em] sm:inline">
                    Bag
                  </span>
                  <span
                    className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums"
                    style={{
                      backgroundColor: isDarkBg ? "#141210" : p.accentColor,
                      color: "#FFFFFF",
                    }}
                  >
                    {hydrated ? count : 0}
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* BOTTOM RIBBON: Sleek Pill Category Bar (No bulky arch wall) */}
          {allCategories.length > 0 && (
            <div
              className="relative flex items-center py-2"
              style={{ borderTop: `1px solid ${border}` }}
            >
              {canScrollLeft && (
                <button
                  type="button"
                  onClick={() => scrollCategoriesBy("left")}
                  aria-label="Scroll categories left"
                  className="z-20 mr-1.5 hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-xs transition hover:scale-105 lg:flex"
                  style={{
                    backgroundColor: p.bgColor,
                    borderColor: border,
                    color: p.textColor,
                  }}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              )}

              <div
                ref={categoryScrollRef}
                onScroll={updateCategoryScrollButtons}
                onWheel={(e) => {
                  const el = categoryScrollRef.current;
                  if (!el) return;
                  if (
                    el.scrollWidth > el.clientWidth &&
                    Math.abs(e.deltaY) > Math.abs(e.deltaX)
                  ) {
                    e.preventDefault();
                    el.scrollLeft += e.deltaY;
                    updateCategoryScrollButtons();
                  }
                }}
                className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth"
              >
                <Link
                  href={resolveHref("?page=products")}
                  onClick={() => scrollToCollectionTop()}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] transition-all duration-200"
                  style={{
                    backgroundColor: isAllActive
                      ? p.accentColor
                      : subtleSurface,
                    borderColor: isAllActive ? p.accentColor : border,
                    color: isAllActive ? "#FFFFFF" : p.textColor,
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  All Editions
                </Link>

                {allCategories.map((c, i) => {
                  const isActive =
                    activeCategoryParam === c.slug ||
                    normalizeName(activeCategoryParam) === c.nameKey;

                  return (
                    <Link
                      key={c.id || c.nameKey || `cat-pill-${i}`}
                      href={resolveHref(c.href)}
                      onClick={() => scrollToCollectionTop()}
                      className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        backgroundColor: isActive
                          ? isDarkBg
                            ? "#FFFFFF"
                            : "#141210"
                          : "transparent",
                        borderColor: isActive ? "transparent" : border,
                        color: isActive
                          ? isDarkBg
                            ? "#141210"
                            : "#FFFFFF"
                          : p.textColor,
                      }}
                    >
                      {c.image && (
                        <img
                          src={c.image}
                          alt=""
                          className="h-4 w-4 rounded-full object-cover"
                        />
                      )}
                      <span>{c.label}</span>
                    </Link>
                  );
                })}
              </div>

              {canScrollRight && (
                <button
                  type="button"
                  onClick={() => scrollCategoriesBy("right")}
                  aria-label="Scroll categories right"
                  className="z-20 ml-1.5 hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-xs transition hover:scale-105 lg:flex"
                  style={{
                    backgroundColor: p.bgColor,
                    borderColor: border,
                    color: p.textColor,
                  }}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* MOBILE SEARCH OVERLAY */}
      {searchOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-md"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery("");
              setShowSuggestions(false);
            }}
          />

          <div
            className="absolute inset-x-0 top-0 border-b p-4 shadow-2xl"
            style={{
              backgroundColor: p.bgColor,
              borderColor: border,
              animation: "aakarFadeDown 200ms cubic-bezier(0.22,1,0.36,1)",
            }}
          >
            <form
              onSubmit={(e) => {
                submitSearch(e);
                setMobileOpen(false);
              }}
              className="flex items-center gap-2"
            >
              <div
                className="flex h-11 flex-1 items-center gap-2 rounded-full border bg-white px-4"
                style={{ borderColor: p.accentColor }}
              >
                <Search className="h-4 w-4 shrink-0 text-stone-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  autoFocus
                  placeholder="Search silhouettes..."
                  className="w-full bg-transparent text-[14px] font-medium text-stone-900 outline-none placeholder:text-stone-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-stone-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                  setShowSuggestions(false);
                }}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border"
                style={{ color: p.textColor, borderColor: border }}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {searchQuery.length >= 2 && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-lg">
                {hasSuggestions ? (
                  <>
                    <div className="max-h-[55vh] overflow-y-auto overscroll-contain">
                      {suggestions.categories.length > 0 && (
                        <div className="p-2">
                          <p className="px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-stone-400">
                            Collections
                          </p>
                          {suggestions.categories.map((cat) => (
                            <Link
                              key={cat.nameKey}
                              href={resolveHref(cat.href)}
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery("");
                                setShowSuggestions(false);
                                scrollToCollectionTop();
                              }}
                              className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-stone-50"
                            >
                              {cat.image ? (
                                <img
                                  src={cat.image}
                                  alt={cat.label}
                                  className="h-8 w-8 shrink-0 rounded-lg object-cover"
                                />
                              ) : (
                                <span
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                                  style={{
                                    backgroundColor: `${p.accentColor}15`,
                                  }}
                                >
                                  <Package
                                    className="h-4 w-4"
                                    style={{ color: p.accentColor }}
                                  />
                                </span>
                              )}
                              <span className="text-[13px] font-semibold text-stone-800">
                                {cat.label}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}

                      {suggestions.products.length > 0 && (
                        <div className="border-t border-stone-100 p-2">
                          <p className="px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-stone-400">
                            Silhouettes
                          </p>
                          {suggestions.products.map((prod: any) => (
                            <Link
                              key={prod.id}
                              href={resolveHref(
                                `?page=product&product=${prod.id}`
                              )}
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery("");
                                setShowSuggestions(false);
                              }}
                              className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-stone-50"
                            >
                              <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                                {prod.image && (
                                  <img
                                    src={prod.image}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[12.5px] font-semibold text-stone-800">
                                  {prod.name}
                                </p>
                                <p className="truncate text-[10.5px] text-stone-400">
                                  {prod.category || "Piece"}
                                </p>
                              </div>
                              <span
                                className="shrink-0 text-[12px] font-bold tabular-nums"
                                style={{ color: p.accentColor }}
                              >
                                ₹
                                {Number(prod.price || 0).toLocaleString(
                                  "en-IN"
                                )}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-stone-100 bg-stone-50 p-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          submitSearch(e as any);
                          setSearchOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 transition hover:bg-white"
                      >
                        <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-stone-700">
                          <TrendingUp
                            className="h-3.5 w-3.5"
                            style={{ color: p.accentColor }}
                          />
                          View all results
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-stone-400" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-6 text-center">
                    <p className="text-[13px] font-medium text-stone-600">
                      No matches for &ldquo;{searchQuery}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MOBILE DRAWER */}
      <div
        className={`fixed inset-0 z-[80] lg:hidden ${
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/50 backdrop-blur-md transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setMobileOpen(false)}
        />

        <div
          className={`absolute inset-y-0 left-0 flex w-[88%] max-w-[390px] flex-col rounded-r-3xl border-r shadow-2xl transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{
            backgroundColor: p.bgColor,
            color: p.textColor,
            borderColor: border,
          }}
        >
          <div
            className="flex shrink-0 items-center justify-between px-5 py-4"
            style={{ borderBottom: `1px solid ${border}` }}
          >
            <span
              className="font-display text-lg font-bold uppercase tracking-[0.3em]"
              style={{ color: p.textColor }}
            >
              {p.brandText}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border"
              style={{
                color: p.textColor,
                borderColor: border,
                backgroundColor: subtleSurface,
              }}
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-5 py-5">
            <Link
              href={resolveHref("?page=products")}
              onClick={() => {
                setMobileOpen(false);
                scrollToCollectionTop();
              }}
              className="mb-4 flex cursor-pointer items-center justify-between rounded-2xl px-4 py-3.5 text-white shadow-sm"
              style={{ backgroundColor: p.accentColor }}
            >
              <span className="font-display text-base font-semibold uppercase tracking-wider">
                All Editions
              </span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            {allCategories.map((item) => (
              <Link
                key={item.id}
                href={resolveHref(item.href)}
                onClick={() => {
                  setMobileOpen(false);
                  scrollToCollectionTop();
                }}
                className="flex cursor-pointer items-center justify-between py-3.5 transition hover:opacity-80"
                style={{
                  borderBottom: `1px solid ${border}`,
                  color: p.textColor,
                }}
              >
                <div className="flex items-center gap-3">
                  {item.image && (
                    <img
                      src={item.image}
                      alt=""
                      className="h-9 w-9 rounded-xl object-cover"
                    />
                  )}
                  <span className="font-display text-base font-semibold">
                    {item.label}
                  </span>
                </div>
                <ArrowRight
                  className="h-4 w-4"
                  style={{ color: p.accentColor }}
                />
              </Link>
            ))}
          </nav>

          <div
            className="shrink-0 px-5 py-4"
            style={{ borderTop: `1px solid ${border}` }}
          >
            <div className="grid grid-cols-2 gap-2.5">
              {p.showAccount !== false && (
                <Link
                  href={resolveHref("?page=account")}
                  onClick={() => setMobileOpen(false)}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{
                    borderColor: border,
                    backgroundColor: subtleSurface,
                    color: p.textColor,
                  }}
                >
                  <User className="h-4 w-4" />
                  <span className="truncate">
                    {customer ? customer.name.split(" ")[0] : "Account"}
                  </span>
                </Link>
              )}

              {p.showWishlist !== false && (
                <Link
                  href={resolveHref("?page=wishlist")}
                  onClick={() => setMobileOpen(false)}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{
                    borderColor: border,
                    backgroundColor: subtleSurface,
                    color: p.textColor,
                  }}
                >
                  <Heart className="h-4 w-4" />
                  <span className="truncate">Wishlist</span>
                  {wish.ready && wish.ids.length > 0 && (
                    <span
                      className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                      style={{ backgroundColor: p.accentColor }}
                    >
                      {wish.ids.length > 9 ? "9+" : wish.ids.length}
                    </span>
                  )}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </>
  );
}