// src/templates/fashion/luxe/layout/Header.tsx

"use client";

import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  User,
  ChevronDown,
  ArrowRight,
  Sparkles,
  LogOut,
  Package,
  Settings,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════
interface NavItem {
  label: string;
  href: string;
}

interface HeaderProps {
  slug: string;
  store: any;
  customer?: any;
  categories: any[];
  subcategories?: any[];
  products?: any[];
  nav: NavItem[];
  rightNav?: NavItem[];
  basePath: string;
  cartCount: number;
  wishlistCount: number;
  wishlistHref: string;
  accountHref: string;
  ordersHref?: string;
  cartHref?: string;
  onMobileMenuToggle: () => void;
  mobileOpen: boolean;
}

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ═══════════════════════════════════════════════════════════
// CATEGORIES DROPDOWN — with Subcategories
// ═══════════════════════════════════════════════════════════
function CategoriesDropdown({
  categories,
  subcategories = [],
  products = [],
  basePath,
}: {
  categories: any[];
  subcategories?: any[];
  products?: any[];
  basePath: string;
}) {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const url = (page: string, extra?: Record<string, string>) => {
    const params = new URLSearchParams({ page, ...(extra || {}) });
    return `${basePath}?${params.toString()}`;
  };

  const subsByCategory = useMemo(() => {
    const map = new Map<string, Array<{ slug: string; name: string }>>();

    if (Array.isArray(subcategories) && subcategories.length > 0) {
      for (const s of subcategories) {
        const catSlug = slugifyVal(s.categorySlug || "");
        const subSlug = slugifyVal(s.slug || s.name || "");
        if (!catSlug || !subSlug) continue;
        if (!map.has(catSlug)) map.set(catSlug, []);
        const list = map.get(catSlug)!;
        if (!list.some((item) => item.slug === subSlug)) {
          list.push({ slug: subSlug, name: s.name || subSlug });
        }
      }
      return map;
    }

    if (Array.isArray(products)) {
      for (const p of products) {
        const catSlug = slugifyVal(p.categorySlug || p.category || "");
        const rawSub =
          p.subcategory ||
          p.subCategory ||
          p.subcategorySlug ||
          p.sub_category ||
          "";
        const subSlug = slugifyVal(String(rawSub || ""));
        if (!catSlug || !subSlug || subSlug === "general") continue;
        if (!map.has(catSlug)) map.set(catSlug, []);
        const list = map.get(catSlug)!;
        if (!list.some((item) => item.slug === subSlug)) {
          list.push({ slug: subSlug, name: String(rawSub) });
        }
      }
    }

    return map;
  }, [subcategories, products]);

  const openMenu = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpen(true);
  };

  const closeMenu = () => {
    timeoutRef.current = setTimeout(() => setOpen(false), 200);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  if (!categories || categories.length === 0) return null;

  return (
    <div
      ref={dropdownRef}
      className="relative"
      onMouseEnter={openMenu}
      onMouseLeave={closeMenu}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#6A6156] transition hover:text-[#1A1815] cursor-pointer"
      >
        Categories
        <ChevronDown
          className={`h-3 w-3 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={2}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 pt-5">
          <div className="flex w-[320px] max-h-[min(460px,74vh)] flex-col border border-[#E5DDD0] bg-[#FAF7F2] shadow-[0_24px_60px_-15px_rgba(26,24,21,0.28)]">
            <div className="shrink-0 border-b border-[#E5DDD0] px-5 pb-3 pt-3">
              <p className="text-[9px] font-black uppercase tracking-[0.32em] text-[#8A7F72]">
                Shop by Category
              </p>
            </div>

            <ul className="flex-1 divide-y divide-[#E5DDD0]/60 overflow-y-auto py-1">
              {categories.map((cat: any) => {
                const count = cat.count ?? cat.productCount ?? 0;
                const catSlug = slugifyVal(cat.slug || cat.name || "");
                const catSubs = subsByCategory.get(catSlug) || [];

                return (
                  <li key={cat.id || cat.slug} className="px-5 py-2.5">
                    <Link
                      href={url("collection", { category: cat.slug })}
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1A1815] transition hover:text-[#8F6E3D]"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span className="truncate">{cat.name}</span>
                        {count > 0 && (
                          <span className="shrink-0 text-[9px] font-normal text-[#8A7F72]">
                            ({count})
                          </span>
                        )}
                      </span>
                      <ArrowRight className="h-3 w-3 shrink-0 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>

                    {catSubs.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {catSubs.map((sub) => (
                          <Link
                            key={sub.slug}
                            href={url("collection", {
                              category: cat.slug,
                              subcategory: sub.slug,
                            })}
                            onClick={() => setOpen(false)}
                            className="rounded-full border border-[#E5DDD0] bg-[#F1EBE0]/70 px-2.5 py-0.5 text-[10px] tracking-[0.06em] text-[#6A6156] transition hover:border-[#8F6E3D] hover:bg-[#1A1815] hover:text-white"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="shrink-0 border-t border-[#E5DDD0]">
              <Link
                href={url("products")}
                onClick={() => setOpen(false)}
                className="group flex items-center justify-between px-5 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-[#8F6E3D] transition hover:bg-[#1A1815]/5"
              >
                <span>View All Categories</span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ACCOUNT MENU — customer-aware, responsive
// ═══════════════════════════════════════════════════════════
function AccountMenu({
  customer,
  accountHref,
  ordersHref,
}: {
  customer?: any;
  accountHref: string;
  ordersHref: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const isLoggedIn = !!customer?.email;
  const initials = customer?.name
    ? customer.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  return (
    <div ref={ref} className="relative hidden lg:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Account"
        aria-expanded={open}
        className="flex h-10 w-10 items-center justify-center rounded-full text-[#6A6156] transition hover:bg-[#1A1815]/5 hover:text-[#1A1815]"
      >
        {isLoggedIn ? (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1A1815] text-[10px] font-black text-white">
            {initials || "U"}
          </span>
        ) : (
          <User className="h-4 w-4" strokeWidth={1.6} />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 pt-3">
          <div className="w-[260px] border border-[#E5DDD0] bg-[#FAF7F2] py-2 shadow-[0_24px_60px_-15px_rgba(26,24,21,0.28)]">
            {isLoggedIn ? (
              <>
                <div className="border-b border-[#E5DDD0] px-5 pb-3 pt-2">
                  <p className="text-[9px] font-black uppercase tracking-[0.28em] text-[#8A7F72]">
                    Welcome back
                  </p>
                  <p className="mt-1.5 truncate text-sm font-bold text-[#1A1815]">
                    {customer.name || "Customer"}
                  </p>
                  <p className="truncate text-[11px] text-[#8A7F72]">
                    {customer.email}
                  </p>
                </div>

                <ul className="py-1">
                  <li>
                    <Link
                      href={accountHref}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#6A6156] transition hover:bg-[#1A1815]/5 hover:text-[#1A1815]"
                    >
                      <User className="h-3.5 w-3.5" strokeWidth={1.8} />
                      My Account
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={ordersHref}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#6A6156] transition hover:bg-[#1A1815]/5 hover:text-[#1A1815]"
                    >
                      <Package className="h-3.5 w-3.5" strokeWidth={1.8} />
                      My Orders
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={accountHref}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#6A6156] transition hover:bg-[#1A1815]/5 hover:text-[#1A1815]"
                    >
                      <Settings className="h-3.5 w-3.5" strokeWidth={1.8} />
                      Settings
                    </Link>
                  </li>
                </ul>

                <div className="border-t border-[#E5DDD0] pt-1">
                  <Link
                    href={`${accountHref}&action=logout`}
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center gap-3 px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#8B1538] transition hover:bg-[#8B1538]/5"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Sign Out
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="px-5 pb-3 pt-2">
                  <p className="text-[9px] font-black uppercase tracking-[0.28em] text-[#8A7F72]">
                    Welcome
                  </p>
                  <p className="mt-1.5 text-sm text-[#1A1815]">
                    Sign in to your account
                  </p>
                </div>

                <div className="px-4 pb-3">
                  <Link
                    href={accountHref}
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-center bg-[#1A1815] px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.24em] text-white transition hover:bg-[#8F6E3D]"
                  >
                    Sign In / Register
                  </Link>
                </div>

                <div className="border-t border-[#E5DDD0] pt-1">
                  <Link
                    href={ordersHref}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#6A6156] transition hover:bg-[#1A1815]/5"
                  >
                    <Package className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Track Order
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN HEADER
// ═══════════════════════════════════════════════════════════
export function FashionLuxeHeader({
  slug,
  store,
  customer,
  categories,
  subcategories = [],
  products = [],
  nav,
  rightNav,
  basePath,
  cartCount,
  wishlistCount,
  wishlistHref,
  accountHref,
  ordersHref,
  cartHref,
  onMobileMenuToggle,
  mobileOpen,
}: HeaderProps) {
  const brandTitle = store?.name || "LUXE";
  const announcement = store?.announcement || "";

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const url = (page: string, extra?: Record<string, string>) => {
    const params = new URLSearchParams({ page, ...(extra || {}) });
    return `${basePath}?${params.toString()}`;
  };

  const resolvedOrdersHref = ordersHref || url("orders");
  const resolvedCartHref = cartHref || url("cart");

  const customRightItems: NavItem[] = useMemo(() => {
    const rawCustom =
      rightNav ?? store?.headerRightLinks ?? store?.rightNav ?? null;
    if (Array.isArray(rawCustom) && rawCustom.length > 0) {
      return rawCustom
        .filter((item: any) => item && item.label)
        .map((item: any) => ({
          label: String(item.label),
          href: String(item.href || basePath),
        }));
    }
    return nav.filter((item) =>
      ["about", "contact"].includes(item.label.trim().toLowerCase())
    );
  }, [rightNav, store, nav, basePath]);

  const leftNavItems: NavItem[] = useMemo(() => {
    const rightLabels = new Set(
      customRightItems.map((i) => i.label.trim().toLowerCase())
    );
    return nav.filter(
      (item) => !rightLabels.has(item.label.trim().toLowerCase())
    );
  }, [nav, customRightItems]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      {/* ═══ ANNOUNCEMENT BAR ═══ */}
      {announcement && (
        <div className="relative overflow-hidden bg-[#1A1815] text-white">
          <div className="mx-auto flex max-w-[1600px] items-center justify-center gap-2 px-4 py-2 text-[9px] font-medium uppercase tracking-[0.2em] sm:gap-2.5 sm:px-5 sm:py-2.5 sm:text-[10px] sm:tracking-[0.24em] lg:px-10">
            <Sparkles
              className="h-2.5 w-2.5 shrink-0 text-[#D4AF7A] sm:h-3 sm:w-3"
              strokeWidth={2.4}
            />
            <span className="line-clamp-1 text-center">{announcement}</span>
          </div>
        </div>
      )}

      {/* ═══ HEADER ═══ */}
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-500 ${
          scrolled
            ? "border-[#E5DDD0]/80 bg-[#FAF7F2]/95 backdrop-blur-xl"
            : "border-transparent bg-[#FAF7F2]"
        }`}
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-5 lg:px-10">
          <div
            className={`flex items-center justify-between transition-all duration-500 ${
              scrolled ? "py-3 sm:py-3.5" : "py-4 sm:py-5 lg:py-6"
            }`}
          >
            {/* ─── LEFT: Mobile menu + Left nav + Categories ─── */}
            <div className="flex flex-1 items-center gap-4 lg:gap-7">
              <button
                type="button"
                aria-label="Toggle menu"
                onClick={onMobileMenuToggle}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5DDD0] transition hover:bg-[#1A1815] hover:text-white lg:hidden"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>

              <nav className="hidden items-center gap-6 lg:flex xl:gap-7">
                {leftNavItems.map((item, idx) => (
                  <Link
                    key={`${item.label}-${idx}`}
                    href={item.href}
                    className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.22em] text-[#6A6156] transition hover:text-[#1A1815]"
                  >
                    {item.label}
                  </Link>
                ))}
                <CategoriesDropdown
                  categories={categories}
                  subcategories={subcategories}
                  products={products}
                  basePath={basePath}
                />
              </nav>
            </div>

            {/* ─── CENTER: Brand (Customer store name) ─── */}
            <Link
              href={basePath}
              className="flex shrink-0 flex-col items-center px-2"
            >
              <span
                className={`whitespace-nowrap font-black tracking-[0.3em] text-[#1A1815] transition-all duration-500 sm:tracking-[0.35em] ${
                  scrolled
                    ? "text-sm sm:text-base lg:text-lg"
                    : "text-base sm:text-lg lg:text-2xl"
                }`}
              >
                {brandTitle.toUpperCase()}
              </span>
            </Link>

            {/* ─── RIGHT: Custom/Right nav links + Icons ─── */}
            <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2 lg:gap-4">
              {customRightItems.length > 0 && (
                <nav className="hidden items-center gap-5 lg:flex xl:gap-6">
                  {customRightItems.map((item, idx) => (
                    <Link
                      key={`${item.label}-${idx}`}
                      href={item.href}
                      className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.22em] text-[#6A6156] transition hover:text-[#1A1815]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              )}

              <div className="flex items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  aria-label="Search"
                  onClick={() => setSearchOpen((v) => !v)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#6A6156] transition hover:bg-[#1A1815]/5 hover:text-[#1A1815]"
                >
                  <Search className="h-4 w-4" strokeWidth={1.6} />
                </button>

                <Link
                  href={wishlistHref}
                  aria-label="Wishlist"
                  className="relative hidden h-10 w-10 items-center justify-center rounded-full text-[#6A6156] transition hover:bg-[#1A1815]/5 hover:text-[#1A1815] lg:flex"
                >
                  <Heart className="h-4 w-4" strokeWidth={1.6} />
                  {wishlistCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#B8935A] px-1 text-[9px] font-black text-white">
                      {wishlistCount > 99 ? "99+" : wishlistCount}
                    </span>
                  )}
                </Link>

                <AccountMenu
                  customer={customer}
                  accountHref={accountHref}
                  ordersHref={resolvedOrdersHref}
                />

                <Link
                  href={resolvedCartHref}
                  aria-label="Shopping bag"
                  className="relative ml-0.5 flex h-10 items-center gap-1.5 rounded-full bg-[#1A1815] px-3 text-[10px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-[#8F6E3D] sm:ml-1 sm:gap-2 sm:px-3.5 sm:tracking-[0.22em] lg:px-4"
                >
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
                  <span className="hidden sm:inline">Bag</span>
                  {cartCount > 0 && (
                    <span className="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#D4AF7A] px-1 text-[9px] font-black text-[#1A1815]">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ SEARCH DRAWER ═══ */}
        <div
          className={`overflow-hidden border-t border-[#E5DDD0] bg-[#FAF7F2]/98 backdrop-blur-xl transition-all duration-500 ${
            searchOpen ? "max-h-[300px]" : "max-h-0 border-transparent"
          }`}
        >
          <div className="mx-auto max-w-[1600px] px-4 py-4 sm:px-5 sm:py-5 lg:px-10 lg:py-6">
            <form
              action={basePath}
              method="get"
              className="flex items-center gap-3 border-b-2 border-[#1A1815] pb-2.5 sm:gap-4 sm:pb-3"
            >
              <input type="hidden" name="page" value="search" />
              <Search
                className="h-4 w-4 shrink-0 text-[#8A7F72] sm:h-5 sm:w-5"
                strokeWidth={1.6}
              />
              <input
                type="search"
                name="q"
                autoFocus={searchOpen}
                placeholder="Search the collection…"
                className="w-full bg-transparent text-base font-light tracking-tight outline-none placeholder:text-[#8A7F72] sm:text-lg"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="shrink-0 text-[10px] font-bold uppercase tracking-[0.24em] text-[#8A7F72] transition hover:text-[#1A1815]"
              >
                Close
              </button>
            </form>
            <p className="mt-2.5 text-[10px] uppercase tracking-[0.22em] text-[#8A7F72] sm:mt-3">
              Try: <span className="text-[#1A1815]">dresses</span>,{" "}
              <span className="text-[#1A1815]">linen</span>,{" "}
              <span className="text-[#1A1815]">autumn</span>
            </p>
          </div>
        </div>
      </header>
    </>
  );
}