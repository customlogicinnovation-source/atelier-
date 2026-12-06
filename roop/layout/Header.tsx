// src/templates/beauty/roop/layout/Header.tsx

"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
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
  TrendingUp,
  Package,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import type { UICategory, UISubcategory } from "@/lib/store-data";

const DEFAULT_HEADER = {
  brandText: "",
  logoUrl: "",
  bgColor: "#FFFFFF",
  textColor: "#1E191B",
  accentColor: "#8E3B52",
  navLinks: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "?page=products" },
    { label: "Best Sellers", href: "?page=products&filter=new" },
    { label: "About", href: "?page=about" },
    { label: "Contact", href: "?page=contact" },
  ],
  showCart: true,
  showSearch: true,
  showAccount: true,
  showWishlist: true,
};

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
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
  const rawStatus =
    item.status !== undefined &&
    item.status !== null &&
    String(item.status).trim() !== ""
      ? String(item.status).trim().toLowerCase()
      : "";
  if (rawStatus) return rawStatus === "active";
  return true;
}

export function RoopHeader({
  props: dbProps,
  base,
  customer,
  resolveHref,
  categories = [],
  products = [],
  storeName,
}: {
  props?: any;
  base: string;
  customer: { id: number; name: string; email: string } | null;
  resolveHref: (href: string) => string;
  categories?: UICategory[];
  subcategories?: UISubcategory[];
  products?: any[];
  storeName?: string;
}) {
  const { count, hydrated } = useCart();
  const wish = useWishlist();
  const searchParams = useSearchParams();
  const activeCategoryParam = searchParams?.get("category") || "";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef<number>(count);

  const p = { ...DEFAULT_HEADER, ...(dbProps || {}) };
  const resolvedBrandText = String(
    p.brandText || storeName || "MY BEAUTY"
  ).trim();
  const accentColor = p.accentColor || "#8E3B52";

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

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || q.length < 2) return { categories: [], products: [] };

    const matchedCategories = allCategories
      .filter((c) => c.label.toLowerCase().includes(q))
      .slice(0, 4);

    const matchedProducts = safeProducts
      .filter((prod: any) => {
        const name = String(prod.name || "").toLowerCase();
        const category = String(prod.category || "").toLowerCase();
        const tags = Array.isArray(prod.tags)
          ? prod.tags.join(" ").toLowerCase()
          : "";
        return name.includes(q) || category.includes(q) || tags.includes(q);
      })
      .slice(0, 6);

    return { categories: matchedCategories, products: matchedProducts };
  }, [searchQuery, allCategories, safeProducts]);

  const hasSuggestions =
    suggestions.categories.length > 0 || suggestions.products.length > 0;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 14);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (hydrated && count !== prevCountRef.current) {
      prevCountRef.current = count;
      setCartPulse(true);
      const timer = setTimeout(() => setCartPulse(false), 550);
      return () => clearTimeout(timer);
    }
  }, [count, hydrated]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 50);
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

  return (
    <>
      {/* Gloss Sheen Keyframes */}
      <style jsx global>{`
        @keyframes roopGlossSweep {
          0% {
            transform: translateX(-140%) skewX(-20deg);
          }
          100% {
            transform: translateX(260%) skewX(-20deg);
          }
        }
        .roop-gloss-btn {
          position: relative;
          overflow: hidden;
        }
        .roop-gloss-btn::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 55%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.65),
            transparent
          );
          transform: translateX(-140%) skewX(-20deg);
          pointer-events: none;
        }
        .roop-gloss-btn:hover::after {
          animation: roopGlossSweep 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes roopBadgePop {
          0% {
            transform: scale(1);
          }
          45% {
            transform: scale(1.24);
          }
          100% {
            transform: scale(1);
          }
        }
        .roop-badge-pop {
          animation: roopBadgePop 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      <header
        className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
          scrolled
            ? "border-rose-200/90 bg-white/88 shadow-[0_8px_28px_-12px_rgba(142,59,82,0.18)] backdrop-blur-xl"
            : "border-rose-100/90 bg-white/95 backdrop-blur-md"
        }`}
        style={{
          color: p.textColor || "#1E191B",
        }}
      >
        {/* Top subtle gloss accent line */}
        <div
          className="h-[2px] w-full opacity-80"
          style={{
            background: `linear-gradient(90deg, #F6DCE3 0%, ${accentColor} 50%, #F6DCE3 100%)`,
          }}
        />

        <div className="mx-auto flex min-h-16 max-w-[1440px] items-center justify-between gap-3 px-4 py-1.5 transition-all duration-300 sm:px-6 lg:px-10">
          {/* Left: Mobile Menu + Growable Brand Mark */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#1E191B] transition hover:bg-[#FBF2F3] lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.7} />
            </button>

            <Link
              href={base || "/"}
              className="group roop-gloss-btn flex flex-col rounded-sm px-1 py-0.5 leading-none"
            >
              {p.logoUrl ? (
                <img
                  src={p.logoUrl}
                  alt={resolvedBrandText}
                  className="h-8 w-auto max-w-[160px] object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <>
                  <span className="font-display text-lg font-bold tracking-[0.2em] text-[#1E191B] transition-colors group-hover:text-[#8E3B52] sm:text-xl lg:text-2xl">
                    {resolvedBrandText.toUpperCase()}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.34em] text-[#7A666C]">
                    <span>BEAUTY</span>
                    <Sparkles className="h-2.5 w-2.5 text-[#8E3B52] opacity-75 transition-transform duration-300 group-hover:rotate-12" />
                  </span>
                </>
              )}
            </Link>
          </div>

          {/* Center Growable Nav Links (adapts cleanly as categories grow) */}
          <nav
            aria-label="Main navigation"
            className="hidden min-w-0 flex-1 items-center justify-center gap-x-5 gap-y-1.5 px-3 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#3B3034] lg:flex lg:flex-wrap"
          >
            <Link
              href={base || "/"}
              className="group relative whitespace-nowrap py-1 transition hover:text-[#8E3B52]"
            >
              <span>Home</span>
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-[#8E3B52] via-[#D9869A] to-[#8E3B52] transition-transform duration-300 group-hover:scale-x-100" />
            </Link>

            <Link
              href={resolveHref("?page=products")}
              className="group relative whitespace-nowrap py-1 transition hover:text-[#8E3B52]"
            >
              <span>Shop</span>
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-[#8E3B52] via-[#D9869A] to-[#8E3B52] transition-transform duration-300 group-hover:scale-x-100" />
            </Link>

            {allCategories.slice(0, 6).map((c) => {
              const isActive =
                activeCategoryParam === c.slug ||
                normalizeName(activeCategoryParam) === c.nameKey;
              return (
                <Link
                  key={c.nameKey}
                  href={resolveHref(c.href)}
                  className={`group relative whitespace-nowrap py-1 transition hover:text-[#8E3B52] ${
                    isActive ? "font-bold text-[#8E3B52]" : ""
                  }`}
                >
                  <span>{c.label}</span>
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-gradient-to-r from-[#8E3B52] via-[#D9869A] to-[#8E3B52] transition-transform duration-300 ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}

            <Link
              href={resolveHref("?page=products&filter=new")}
              className="group relative whitespace-nowrap py-1 transition hover:text-[#8E3B52]"
            >
              <span>Best Sellers</span>
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-[#8E3B52] via-[#D9869A] to-[#8E3B52] transition-transform duration-300 group-hover:scale-x-100" />
            </Link>

            <Link
              href={resolveHref("?page=about")}
              className="group relative whitespace-nowrap py-1 transition hover:text-[#8E3B52]"
            >
              <span>About</span>
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-[#8E3B52] via-[#D9869A] to-[#8E3B52] transition-transform duration-300 group-hover:scale-x-100" />
            </Link>

            <Link
              href={resolveHref("?page=contact")}
              className="group relative whitespace-nowrap py-1 transition hover:text-[#8E3B52]"
            >
              <span>Contact</span>
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-[#8E3B52] via-[#D9869A] to-[#8E3B52] transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          </nav>

          {/* Right Actions: Gloss Pill Search, Wishlist, Account, Bag */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {p.showSearch !== false && (
              <div ref={searchWrapRef} className="relative hidden md:block">
                <form onSubmit={submitSearch}>
                  <div className="flex h-8 items-center gap-2 rounded-full border border-rose-200/90 bg-gradient-to-r from-[#FBF2F3] via-[#FFF8F9] to-[#F7E6EA] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-all duration-300 focus-within:border-[#8E3B52] focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(142,59,82,0.1)]">
                    <Search className="h-3.5 w-3.5 shrink-0 text-[#8E3B52]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowSuggestions(true);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      placeholder="Search shades..."
                      className="w-28 bg-transparent text-xs text-[#1E191B] outline-none transition-all duration-300 placeholder:text-[#8D7A80] focus:w-44 xl:w-36"
                    />
                  </div>
                </form>

                {showSuggestions && searchQuery.length >= 2 && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-[330px] overflow-hidden rounded-md border border-rose-200/90 bg-white/95 shadow-2xl backdrop-blur-xl transition-all duration-200">
                    {hasSuggestions ? (
                      <div className="max-h-80 divide-y divide-rose-100/80 overflow-y-auto">
                        {suggestions.categories.map((cat) => (
                          <Link
                            key={cat.nameKey}
                            href={resolveHref(cat.href)}
                            onClick={() => {
                              setShowSuggestions(false);
                              setSearchQuery("");
                            }}
                            className="flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold text-[#1E191B] transition hover:bg-[#FBF2F3]"
                          >
                            <Package className="h-3.5 w-3.5 text-[#8E3B52]" />
                            <span>{cat.label}</span>
                          </Link>
                        ))}
                        {suggestions.products.map((prod: any) => (
                          <Link
                            key={prod.id}
                            href={resolveHref(
                              `?page=product&product=${prod.slug || prod.id}`
                            )}
                            onClick={() => {
                              setShowSuggestions(false);
                              setSearchQuery("");
                            }}
                            className="flex items-center justify-between gap-2.5 px-3.5 py-2 text-xs transition hover:bg-[#FBF2F3]"
                          >
                            <span className="truncate font-medium text-[#1E191B]">
                              {prod.name}
                            </span>
                            <span className="shrink-0 font-bold tabular-nums text-[#8E3B52]">
                              ₹{Number(prod.price || 0).toLocaleString("en-IN")}
                            </span>
                          </Link>
                        ))}
                        <button
                          type="button"
                          onClick={(e) => submitSearch(e as any)}
                          className="roop-gloss-btn flex w-full cursor-pointer items-center justify-between bg-gradient-to-r from-[#FBF2F3] to-[#F5E1E6] px-3.5 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#1E191B]"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <TrendingUp className="h-3.5 w-3.5 text-[#8E3B52]" />
                            View all results
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 text-center text-xs text-[#6B5B60]">
                        No matches for &ldquo;{searchQuery}&rdquo;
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
                aria-label="Search"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#1E191B] transition hover:bg-[#FBF2F3] md:hidden"
              >
                <Search className="h-4 w-4" strokeWidth={1.7} />
              </button>
            )}

            {p.showWishlist !== false && (
              <Link
                href={resolveHref("?page=wishlist")}
                aria-label="Wishlist"
                className="relative flex h-8 w-8 items-center justify-center rounded-full text-[#1E191B] transition hover:scale-105 hover:bg-[#FBF2F3] hover:text-[#8E3B52]"
              >
                <Heart className="h-4 w-4" strokeWidth={1.7} />
                {wish.ready && wish.ids.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#8E3B52] px-1 text-[8px] font-bold text-white shadow-xs tabular-nums">
                    {wish.ids.length}
                  </span>
                )}
              </Link>
            )}

            {p.showAccount !== false && (
              <Link
                href={resolveHref("?page=account")}
                aria-label="Account"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#1E191B] transition hover:scale-105 hover:bg-[#FBF2F3] hover:text-[#8E3B52]"
              >
                <User className="h-4 w-4" strokeWidth={1.7} />
              </Link>
            )}

            {p.showCart !== false && (
              <Link
                href={resolveHref("?page=cart")}
                aria-label="Cart"
                className={`roop-gloss-btn relative flex h-8 items-center gap-1.5 rounded-full border border-rose-200/90 bg-gradient-to-b from-[#FFF9FA] to-[#F7E5EA] px-3 text-xs font-bold text-[#1E191B] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_8px_-2px_rgba(142,59,82,0.15)] transition-all duration-200 hover:border-[#8E3B52] hover:shadow-[0_4px_12px_-2px_rgba(142,59,82,0.28)] ${
                  cartPulse ? "roop-badge-pop" : ""
                }`}
              >
                <ShoppingBag
                  className="h-3.5 w-3.5 text-[#8E3B52]"
                  strokeWidth={1.8}
                />
                <span className="tabular-nums">{hydrated ? count : 0}</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[95] bg-black/45 backdrop-blur-xs transition-opacity duration-200 md:hidden">
          <div className="border-b border-rose-200 bg-white/95 p-4 shadow-xl backdrop-blur-md">
            <form onSubmit={submitSearch} className="flex items-center gap-2">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shades, lipsticks, glosses..."
                className="h-10 flex-1 rounded-full border border-rose-200 bg-[#FBF2F3] px-4 text-xs text-[#1E191B] outline-none focus:border-[#8E3B52] focus:bg-white"
              />
              <button
                type="submit"
                className="roop-gloss-btn h-10 cursor-pointer rounded-full bg-[#1E191B] px-4 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#8E3B52]"
              >
                Go
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-rose-200 text-[#1E191B] hover:bg-[#FBF2F3]"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex h-full w-[82%] max-w-xs flex-col bg-gradient-to-b from-white via-white to-[#FDF5F7] p-5 text-[#1E191B] shadow-2xl">
            <div className="flex items-center justify-between border-b border-rose-100 pb-4">
              <div className="flex flex-col leading-none">
                <span className="font-display text-lg font-bold tracking-[0.2em]">
                  {resolvedBrandText.toUpperCase()}
                </span>
                <span className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.3em] text-[#8E3B52]">
                  BEAUTY
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-[#FBF2F3]"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-4 flex flex-1 flex-col gap-3 overflow-y-auto text-xs font-bold uppercase tracking-[0.14em]">
              <Link
                href={base || "/"}
                onClick={() => setMobileOpen(false)}
                className="py-1 transition hover:text-[#8E3B52]"
              >
                Home
              </Link>
              <Link
                href={resolveHref("?page=products")}
                onClick={() => setMobileOpen(false)}
                className="py-1 transition hover:text-[#8E3B52]"
              >
                Shop All
              </Link>
              {allCategories.map((c) => (
                <Link
                  key={c.nameKey}
                  href={resolveHref(c.href)}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 transition hover:text-[#8E3B52]"
                >
                  {c.label}
                </Link>
              ))}
              <Link
                href={resolveHref("?page=wishlist")}
                onClick={() => setMobileOpen(false)}
                className="py-1 transition hover:text-[#8E3B52]"
              >
                Wishlist
              </Link>
              <Link
                href={resolveHref("?page=account")}
                onClick={() => setMobileOpen(false)}
                className="py-1 transition hover:text-[#8E3B52]"
              >
                {customer ? customer.name : "Account"}
              </Link>
              <Link
                href={resolveHref("?page=contact")}
                onClick={() => setMobileOpen(false)}
                className="py-1 transition hover:text-[#8E3B52]"
              >
                Contact
              </Link>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

export default RoopHeader;