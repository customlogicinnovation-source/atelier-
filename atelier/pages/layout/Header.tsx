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
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import type { UICategory, UISubcategory } from "@/lib/store-data";

const DEFAULT_HEADER = {
  brandText: "YourOwnStore",
  logoUrl: "",
  bgColor: "#0F172A",
  textColor: "#F8FAFC",
  accentColor: "#EA580C",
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
  announcementBg: "#EA580C",
  announcementText: "#FFFFFF",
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

function sanitizeAnnouncementHtml(html: string): string {
  return String(html || "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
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
        className="font-display text-sm font-bold uppercase tracking-[0.22em] sm:text-base sm:tracking-[0.3em] lg:text-lg xl:text-[20px] 2xl:text-[22px]"
        style={{ color: textColor }}
      >
        {alt}
      </span>
    );
  }

  const cls =
    "h-7 w-auto max-w-[110px] object-contain sm:h-8 sm:max-w-[135px] lg:h-9 lg:max-w-[160px] 2xl:h-10 2xl:max-w-[185px]";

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
    <div className="flex items-center justify-center rounded-md bg-white px-2 py-1">
      <img
        src={src}
        alt={alt}
        onError={() => setError(true)}
        className="h-6 w-auto max-w-[96px] object-contain sm:h-7 sm:max-w-[120px] 2xl:h-8 2xl:max-w-[140px]"
      />
    </div>
  );
}

function ArchCategoryImage({
  src,
  name,
}: {
  src?: string | null;
  name: string;
}) {
  const [error, setError] = useState(false);
  const initials = name.substring(0, 2).toUpperCase();

  if (!src || error) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-stone-200 to-stone-400 font-display text-sm font-medium uppercase tracking-widest text-stone-600 sm:text-base lg:text-lg">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setError(true)}
      className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-110"
    />
  );
}

export function AtelierHeader({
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
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);

  const p = { ...DEFAULT_HEADER, ...(dbProps || {}) };
  const isDarkBg = isColorDark(p.bgColor);

  const border = isDarkBg ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const pillBg = isDarkBg ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";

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
    const step = Math.max(240, Math.round(el.clientWidth * 0.7));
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

  const fallbackNav = !allCategories.length ? p.navLinks : [];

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
    const HIDE_AFTER = 220;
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

        setScrolled(y > 8);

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
    const onClick = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
        setShowSuggestions(false);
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
          <div
            className="mx-auto max-w-[1600px] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] sm:px-6 sm:py-2 sm:text-[11px] sm:tracking-[0.28em] 2xl:max-w-[1800px] 2xl:px-12"
            dangerouslySetInnerHTML={{
              __html: sanitizeAnnouncementHtml(p.announcement),
            }}
          />
        </div>
      )}

      <header
        className="sticky top-0 z-50 w-full transition-transform duration-300 ease-out"
        style={{
          backgroundColor: p.bgColor,
          color: p.textColor,
          borderBottom: `1px solid ${border}`,
          boxShadow: scrolled
            ? isDarkBg
              ? "0 6px 28px -12px rgba(0,0,0,0.5)"
              : "0 6px 28px -12px rgba(0,0,0,0.1)"
            : "none",
          transform:
            headerHidden && !mobileOpen && !searchOpen
              ? "translateY(-100%)"
              : "translateY(0)",
        }}
      >
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-6 lg:px-10 2xl:max-w-[1800px] 2xl:px-12">
          <div
            className={`flex items-center justify-between gap-2 transition-all duration-300 sm:gap-4 ${
              scrolled ? "py-2 lg:py-2.5" : "py-3 lg:py-3.5 2xl:py-4"
            }`}
          >
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
              <button
                onClick={() => setMobileOpen(true)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition sm:h-9 sm:w-9 lg:hidden cursor-pointer"
                style={{ color: p.textColor }}
                aria-label="Menu"
              >
                <Menu className="h-[18px] w-[18px]" strokeWidth={1.7} />
              </button>

              <Link
                href={base}
                className="flex min-w-0 items-center transition hover:opacity-80 cursor-pointer"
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
                  <span
                    className="truncate font-display text-sm font-bold uppercase tracking-[0.22em] transition sm:text-base sm:tracking-[0.28em] lg:text-lg lg:tracking-[0.32em] 2xl:text-[21px] 2xl:tracking-[0.36em]"
                    style={{ color: p.textColor }}
                  >
                    {p.brandText}
                  </span>
                )}
              </Link>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:gap-2.5">
              {p.showSearch !== false && (
                <div ref={searchWrapRef} className="relative hidden lg:block">
                  <form onSubmit={submitSearch}>
                    <div
                      className="flex h-9 items-center gap-2 rounded-full border px-3.5 transition-all duration-300 2xl:h-10 2xl:px-4"
                      style={{
                        backgroundColor: "#FFFFFF",
                        borderColor: "rgba(0,0,0,0.12)",
                        width: searchQuery ? "18rem" : "13rem",
                      }}
                    >
                      <Search
                        className="h-[14px] w-[14px] shrink-0 text-gray-400"
                        strokeWidth={2.2}
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        placeholder="Search products..."
                        className="w-full bg-transparent text-xs font-medium text-gray-900 outline-none placeholder:text-gray-400"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setShowSuggestions(false);
                          }}
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                          aria-label="Clear"
                        >
                          <X className="h-3 w-3" strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  </form>

                  {showSuggestions && searchQuery.length >= 2 && (
                    <div
                      className="absolute right-0 top-full z-50 mt-2 w-[340px] max-w-[90vw] overflow-hidden rounded-2xl border bg-white shadow-2xl 2xl:w-[380px]"
                      style={{
                        borderColor: "rgba(0,0,0,0.08)",
                        animation: "fadeSlide 180ms ease-out",
                      }}
                    >
                      {hasSuggestions ? (
                        <>
                          <div className="max-h-[360px] overflow-y-auto overscroll-contain">
                            {suggestions.categories.length > 0 && (
                              <div className="p-2">
                                <p className="sticky top-0 z-10 bg-white px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-gray-400">
                                  Categories
                                </p>
                                {suggestions.categories.map((cat) => (
                                  <Link
                                    key={cat.nameKey}
                                    href={resolveHref(cat.href)}
                                    onClick={() => {
                                      setShowSuggestions(false);
                                      setSearchQuery("");
                                      scrollToCollectionTop();
                                    }}
                                    className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-gray-50 cursor-pointer"
                                  >
                                    {cat.image ? (
                                      <span className="h-8 w-8 shrink-0 overflow-hidden rounded-t-full rounded-b-sm bg-gray-100">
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
                                          strokeWidth={2}
                                        />
                                      </span>
                                    )}
                                    <span className="text-[13px] font-semibold text-gray-800">
                                      {cat.label}
                                    </span>
                                    <ArrowRight
                                      className="ml-auto h-3.5 w-3.5 text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-gray-500"
                                      strokeWidth={2}
                                    />
                                  </Link>
                                ))}
                              </div>
                            )}

                            {suggestions.products.length > 0 && (
                              <div
                                className="border-t p-2"
                                style={{ borderColor: "rgba(0,0,0,0.06)" }}
                              >
                                <p className="sticky top-0 z-10 bg-white px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-gray-400">
                                  Products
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
                                    }}
                                    className="group flex items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-gray-50 cursor-pointer"
                                  >
                                    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                      {prod.image && (
                                        <img
                                          src={prod.image}
                                          alt=""
                                          className="h-full w-full object-cover"
                                        />
                                      )}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-[12.5px] font-semibold text-gray-800">
                                        {prod.name}
                                      </p>
                                      <p className="truncate text-[10.5px] text-gray-400">
                                        {prod.category || "Product"}
                                      </p>
                                    </div>
                                    <span
                                      className="shrink-0 text-[12px] font-bold"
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
                            className="border-t bg-white p-2"
                            style={{ borderColor: "rgba(0,0,0,0.06)" }}
                          >
                            <button
                              type="button"
                              onClick={(e) => submitSearch(e as any)}
                              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 transition hover:bg-gray-50 cursor-pointer"
                            >
                              <span className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-gray-700">
                                <TrendingUp
                                  className="h-3.5 w-3.5"
                                  style={{ color: p.accentColor }}
                                  strokeWidth={2.4}
                                />
                                View all results
                              </span>
                              <ArrowRight
                                className="h-3.5 w-3.5 text-gray-400"
                                strokeWidth={2.2}
                              />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="p-6 text-center">
                          <p className="text-[13px] font-medium text-gray-500">
                            No matches for &ldquo;{searchQuery}&rdquo;
                          </p>
                          <p className="mt-1 text-[11px] text-gray-400">
                            Try a different keyword
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {p.showSearch !== false && (
                <button
                  onClick={() => setSearchOpen(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-full transition sm:h-9 sm:w-9 lg:hidden cursor-pointer"
                  style={{ color: p.textColor }}
                  aria-label="Search"
                >
                  <Search className="h-[18px] w-[18px]" strokeWidth={1.9} />
                </button>
              )}

              {p.showWishlist !== false && (
                <Link
                  href={resolveHref("?page=wishlist")}
                  className="relative hidden h-9 w-9 items-center justify-center rounded-full transition sm:flex cursor-pointer"
                  style={{ color: p.textColor }}
                  aria-label="Wishlist"
                >
                  <Heart className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  {wish.ready && wish.ids.length > 0 && (
                    <span
                      className="absolute right-0 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-1 text-[8px] font-bold"
                      style={{
                        backgroundColor: p.accentColor,
                        color: "#fff",
                      }}
                    >
                      {wish.ids.length > 9 ? "9+" : wish.ids.length}
                    </span>
                  )}
                </Link>
              )}

              {p.showAccount !== false && (
                <Link
                  href={resolveHref("?page=account")}
                  className="hidden h-9 w-9 items-center justify-center rounded-full transition sm:flex cursor-pointer"
                  style={{ color: p.textColor }}
                  aria-label="Account"
                >
                  <User className="h-[18px] w-[18px]" strokeWidth={1.9} />
                </Link>
              )}

              {p.showCart !== false && (
                <Link
                  href={resolveHref("?page=cart")}
                  className="group relative ml-0.5 flex h-8 items-center gap-1.5 rounded-full border px-2.5 transition-all hover:scale-[1.04] sm:h-9 sm:gap-2 sm:px-3.5 cursor-pointer"
                  style={{ borderColor: border, color: p.textColor }}
                  aria-label="Cart"
                >
                  <ShoppingBag
                    className="h-[15px] w-[15px] sm:h-[16px] sm:w-[16px]"
                    strokeWidth={1.9}
                  />
                  <span className="text-[11px] font-bold tabular-nums sm:text-[11.5px]">
                    {hydrated ? count : 0}
                  </span>
                </Link>
              )}
            </div>
          </div>

          {(allCategories.length > 0 || fallbackNav.length > 0) && (
            <div
              className="relative pb-2 pt-1.5 sm:pb-2.5 sm:pt-2"
              style={{ borderTop: `1px solid ${border}` }}
            >
              {allCategories.length > 0 ? (
                <div className="relative flex items-center">
                  {canScrollLeft && (
                    <button
                      type="button"
                      onClick={() => scrollCategoriesBy("left")}
                      aria-label="Scroll categories left"
                      className="z-20 mr-1.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border shadow-md transition hover:scale-105 lg:flex cursor-pointer"
                      style={{
                        backgroundColor: p.bgColor,
                        borderColor: border,
                        color: p.textColor,
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" />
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
                    className="no-scrollbar flex flex-1 items-start gap-2.5 overflow-x-auto scroll-smooth pb-1 pt-0.5 sm:gap-4 lg:gap-5 2xl:gap-6"
                  >
                    <Link
                      href={resolveHref("?page=products")}
                      onClick={() => scrollToCollectionTop()}
                      className="group flex w-[72px] shrink-0 flex-col items-center gap-1 sm:w-[88px] md:w-[96px] lg:w-[104px] 2xl:w-[116px] outline-none cursor-pointer"
                    >
                      <div
                        className={`flex aspect-[4/5] w-full flex-col items-center justify-center gap-1.5 rounded-t-[46px] sm:rounded-t-[54px] lg:rounded-t-[64px] rounded-b-xl border transition-all duration-300 ease-out sm:gap-2 ${
                          isAllActive
                            ? "scale-[1.02] border-stone-300 shadow-[0_8px_25px_rgba(0,0,0,0.12)]"
                            : "group-hover:-translate-y-1 group-hover:shadow-lg"
                        }`}
                        style={{
                          backgroundColor: pillBg,
                          borderColor: border,
                          color: p.textColor,
                        }}
                      >
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full sm:h-8 sm:w-8"
                          style={{ backgroundColor: `${p.accentColor}20` }}
                        >
                          <LayoutGrid
                            className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                            style={{ color: p.accentColor }}
                          />
                        </span>
                        <span className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] sm:text-[11px] lg:text-[12px]">
                          ALL
                        </span>
                      </div>

                      <div className="h-[2px] w-6 overflow-hidden rounded-full bg-transparent">
                        <div
                          className={`h-full transition-transform duration-300 ease-out ${
                            isAllActive ? "scale-x-100" : "scale-x-0"
                          }`}
                          style={{ backgroundColor: p.textColor }}
                        />
                      </div>
                    </Link>

                    {allCategories.map((c, i) => {
                      const isActive =
                        activeCategoryParam === c.slug ||
                        normalizeName(activeCategoryParam) === c.nameKey;

                      return (
                        <div
                          key={c.id || c.nameKey || `category-${i}`}
                          className="group relative flex w-[72px] shrink-0 flex-col items-center gap-1 sm:w-[88px] md:w-[96px] lg:w-[104px] 2xl:w-[116px] outline-none"
                        >
                          <Link
                            href={resolveHref(c.href)}
                            onClick={() => scrollToCollectionTop()}
                            className="flex w-full flex-col items-center gap-1 outline-none cursor-pointer"
                          >
                            <div
                              className={`relative aspect-[4/5] w-full overflow-hidden rounded-t-[46px] sm:rounded-t-[54px] lg:rounded-t-[64px] rounded-b-xl bg-white transition-all duration-300 ease-out ${
                                isActive
                                  ? "scale-[1.02] border border-stone-300 shadow-[0_8px_25px_rgba(0,0,0,0.12)]"
                                  : "border border-transparent shadow-sm group-hover:-translate-y-1 group-hover:shadow-lg"
                              }`}
                            >
                              <ArchCategoryImage src={c.image} name={c.label} />

                              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95" />

                              <div className="absolute bottom-0 left-0 w-full p-1.5 text-center sm:p-2">
                                <span className="block truncate font-display text-[10px] font-medium tracking-wide text-white drop-shadow-md sm:text-[11.5px] lg:text-[12.5px]">
                                  {c.label}
                                </span>
                              </div>

                              <div className="absolute right-1.5 top-1.5 hidden h-5 w-5 translate-y-1 items-center justify-center rounded-full bg-white/25 opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:flex sm:right-2 sm:top-2">
                                <ArrowUpRight className="h-3 w-3 text-white" />
                              </div>
                            </div>

                            <div className="h-[2px] w-6 overflow-hidden rounded-full bg-transparent">
                              <div
                                className={`h-full transition-transform duration-300 ease-out ${
                                  isActive ? "scale-x-100" : "scale-x-0"
                                }`}
                                style={{ backgroundColor: p.textColor }}
                              />
                            </div>
                          </Link>
                        </div>
                      );
                    })}
                  </div>

                  {canScrollRight && (
                    <button
                      type="button"
                      onClick={() => scrollCategoriesBy("right")}
                      aria-label="Scroll categories right"
                      className="z-20 ml-1.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border shadow-md transition hover:scale-105 lg:flex cursor-pointer"
                      style={{
                        backgroundColor: p.bgColor,
                        borderColor: border,
                        color: p.textColor,
                      }}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ) : (
                <nav className="hidden items-center justify-center gap-2 py-1 lg:flex">
                  {fallbackNav.map((item: any) => (
                    <Link
                      key={item.label}
                      href={resolveHref(item.href)}
                      className="rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] transition"
                      style={{ color: p.textColor, borderColor: border }}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              )}
            </div>
          )}
        </div>
      </header>

      {/* MOBILE SEARCH OVERLAY */}
      {searchOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: isDarkBg
                ? "rgba(0,0,0,0.6)"
                : "rgba(0,0,0,0.4)",
              backdropFilter: "blur(6px)",
            }}
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery("");
              setShowSuggestions(false);
            }}
          />

          <div
            className="absolute inset-x-0 top-0 max-h-full overflow-hidden border-b shadow-2xl"
            style={{ backgroundColor: p.bgColor, borderColor: border }}
          >
            <div className="mx-auto max-w-2xl px-4 py-4">
              <form
                onSubmit={(e) => {
                  submitSearch(e);
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2"
              >
                <div
                  className="flex h-11 flex-1 items-center gap-2 rounded-full border px-3.5"
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderColor: p.accentColor,
                  }}
                >
                  <Search
                    className="h-[16px] w-[16px] shrink-0 text-gray-400"
                    strokeWidth={2.2}
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    autoFocus
                    placeholder="Search products..."
                    className="w-full bg-transparent text-[14px] font-medium text-gray-900 outline-none placeholder:text-gray-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 cursor-pointer"
                      aria-label="Clear"
                    >
                      <X className="h-4 w-4" strokeWidth={2} />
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
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full cursor-pointer"
                  style={{ color: p.textColor }}
                  aria-label="Close"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={2} />
                </button>
              </form>

              {searchQuery.length >= 2 && (
                <div
                  className="mt-3 overflow-hidden rounded-2xl border bg-white shadow-lg"
                  style={{ borderColor: "rgba(0,0,0,0.08)" }}
                >
                  {hasSuggestions ? (
                    <>
                      <div className="max-h-[55vh] overflow-y-auto overscroll-contain">
                        {suggestions.categories.length > 0 && (
                          <div className="p-2">
                            <p className="px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-gray-400">
                              Categories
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
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-gray-50 cursor-pointer"
                              >
                                {cat.image ? (
                                  <span className="h-8 w-8 shrink-0 overflow-hidden rounded-t-full rounded-b-sm bg-gray-100">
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
                                      strokeWidth={2}
                                    />
                                  </span>
                                )}
                                <span className="text-[13px] font-semibold text-gray-800">
                                  {cat.label}
                                </span>
                              </Link>
                            ))}
                          </div>
                        )}

                        {suggestions.products.length > 0 && (
                          <div
                            className="border-t p-2"
                            style={{ borderColor: "rgba(0,0,0,0.06)" }}
                          >
                            <p className="px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.24em] text-gray-400">
                              Products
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
                                className="flex items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-gray-50 cursor-pointer"
                              >
                                <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                  {prod.image && (
                                    <img
                                      src={prod.image}
                                      alt=""
                                      className="h-full w-full object-cover"
                                    />
                                  )}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[12.5px] font-semibold text-gray-800">
                                    {prod.name}
                                  </p>
                                  <p className="truncate text-[10.5px] text-gray-400">
                                    {prod.category || "Product"}
                                  </p>
                                </div>
                                <span
                                  className="shrink-0 text-[12px] font-bold"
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
                        className="border-t bg-white p-2"
                        style={{ borderColor: "rgba(0,0,0,0.06)" }}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            submitSearch(e as any);
                            setSearchOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 transition hover:bg-gray-50 cursor-pointer"
                        >
                          <span className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-gray-700">
                            <TrendingUp
                              className="h-3.5 w-3.5"
                              style={{ color: p.accentColor }}
                              strokeWidth={2.4}
                            />
                            View all results
                          </span>
                          <ArrowRight
                            className="h-3.5 w-3.5 text-gray-400"
                            strokeWidth={2.2}
                          />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="p-6 text-center">
                      <p className="text-[13px] font-medium text-gray-500">
                        No matches for &ldquo;{searchQuery}&rdquo;
                      </p>
                      <p className="mt-1 text-[11px] text-gray-400">
                        Try a different keyword
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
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
          className={`absolute inset-0 transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
          style={{
            backgroundColor: isDarkBg
              ? "rgba(0,0,0,0.65)"
              : "rgba(0,0,0,0.45)",
            backdropFilter: "blur(6px)",
          }}
          onClick={() => setMobileOpen(false)}
        />

        <div
          className={`absolute inset-y-0 left-0 flex w-[88%] max-w-[400px] flex-col shadow-2xl transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{ backgroundColor: p.bgColor, color: p.textColor }}
        >
          <div
            className="flex shrink-0 items-center justify-between px-5 py-4"
            style={{ borderBottom: `1px solid ${border}` }}
          >
            {p.logoUrl ? (
              <img
                src={p.logoUrl}
                alt={p.brandText}
                className="h-7 w-auto max-w-[120px] object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <span
                className="font-display text-[16px] font-bold uppercase tracking-[0.3em]"
                style={{ color: p.textColor }}
              >
                {p.brandText}
              </span>
            )}
            <button
              onClick={() => setMobileOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full transition cursor-pointer"
              style={{ color: p.textColor }}
              aria-label="Close"
            >
              <X className="h-5 w-5" strokeWidth={1.7} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-5 py-5">
            <Link
              href={resolveHref("?page=products")}
              onClick={() => {
                setMobileOpen(false);
                scrollToCollectionTop();
              }}
              className="group mb-4 flex items-center justify-between rounded-xl border px-4 py-3 cursor-pointer"
              style={{ borderColor: border, color: p.textColor }}
            >
              <span className="font-display text-lg font-semibold leading-none tracking-tight">
                All Products
              </span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                style={{ color: p.accentColor }}
                strokeWidth={1.7}
              />
            </Link>

            {allCategories.map((item) => (
              <div
                key={item.id}
                className="py-3"
                style={{ borderBottom: `1px solid ${border}` }}
              >
                <Link
                  href={resolveHref(item.href)}
                  onClick={() => {
                    setMobileOpen(false);
                    scrollToCollectionTop();
                  }}
                  className="group flex items-center justify-between cursor-pointer"
                  style={{ color: p.textColor }}
                >
                  <span className="font-display text-lg font-semibold leading-none tracking-tight">
                    {item.label}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    style={{ color: p.accentColor }}
                    strokeWidth={1.7}
                  />
                </Link>
              </div>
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
                  className="flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] transition cursor-pointer"
                  style={{ borderColor: border, color: p.textColor }}
                >
                  <User className="h-4 w-4" strokeWidth={1.7} />
                  <span className="truncate">
                    {customer ? customer.name.split(" ")[0] : "Account"}
                  </span>
                </Link>
              )}

              {p.showWishlist !== false && (
                <Link
                  href={resolveHref("?page=wishlist")}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] transition cursor-pointer"
                  style={{ borderColor: border, color: p.textColor }}
                >
                  <Heart className="h-4 w-4" strokeWidth={1.7} />
                  <span className="truncate">Wishlist</span>
                  {wish.ready && wish.ids.length > 0 && (
                    <span
                      className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold"
                      style={{
                        backgroundColor: p.accentColor,
                        color: "#fff",
                      }}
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
        @keyframes fadeSlide {
          from {
            opacity: 0;
            transform: translateY(-6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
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
