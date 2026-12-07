// src/templates/fashion/luxe/layout/FashionLuxeShell.tsx

"use client";

import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import {
  Heart,
  X,
  ArrowRight,
  User,
  ChevronDown,
} from "lucide-react";

import { FashionLuxeHeader } from "./Header";

interface ShellProps {
  children: React.ReactNode;
  slug: string;
  store: any;
  customer: any;
  products: any[];
  categories: any[];
  subcategories?: any[];
  banners?: any[];
}

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function FashionLuxeShell({
  children,
  slug,
  store,
  customer,
  products,
  categories,
  subcategories = [],
  banners,
}: ShellProps) {
  const brandTitle = store?.name || "LUXE";
  const basePath = `/store/${slug}`;

  const url = (page: string, extra?: Record<string, string>) => {
    const params = new URLSearchParams({ page, ...(extra || {}) });
    return `${basePath}?${params.toString()}`;
  };

  const { lines } = useCart();
  const wish = useWishlist();

  const cartCount = useMemo(
    () =>
      lines.reduce(
        (sum: number, l: any) => sum + (l.qty ?? l.quantity ?? 1),
        0
      ),
    [lines]
  );

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  const wishlistHref = url("wishlist");
  const accountHref = url("account");
  const ordersHref = url("orders");
  const cartHref = url("cart");

  const nav = [
    { label: "Home", href: basePath },
    { label: "Shop", href: url("products") },
    { label: "About", href: url("about") },
    { label: "Contact", href: url("contact") },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1A1815] antialiased">
      {/* ═══ HEADER ═══ */}
      <FashionLuxeHeader
        slug={slug}
        store={store}
        customer={customer}
        categories={categories}
        subcategories={subcategories}
        products={products}
        nav={nav}
        basePath={basePath}
        cartCount={cartCount}
        wishlistCount={wish.ready ? wish.ids.length : 0}
        wishlistHref={wishlistHref}
        accountHref={accountHref}
        ordersHref={ordersHref}
        cartHref={cartHref}
        onMobileMenuToggle={() => setMobileOpen((v) => !v)}
        mobileOpen={mobileOpen}
      />

      {/* ═══ MOBILE DRAWER ═══ */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-[#1A1815]/60 backdrop-blur-sm"
            onClick={closeMobile}
          />

          <div className="absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-[#FAF7F2] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-[#E5DDD0] px-6 py-5">
              <span className="font-black tracking-[0.3em] text-[#1A1815] sm:tracking-[0.35em]">
                {brandTitle.toUpperCase()}
              </span>
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DDD0] transition hover:bg-[#1A1815] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <nav className="flex flex-col">
                {nav.map((item, i) => {
                  const number = i < 2 ? i + 1 : i + 2;
                  return (
                    <div key={item.label}>
                      <Link
                        href={item.href}
                        onClick={closeMobile}
                        className="flex items-center justify-between border-b border-[#E5DDD0] py-4 text-sm uppercase tracking-[0.2em] text-[#6A6156] transition hover:text-[#1A1815]"
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="text-[10px] text-[#8A7F72]">
                            {String(number).padStart(2, "0")}
                          </span>
                          {item.label}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>

                      {item.label === "Shop" &&
                        Array.isArray(categories) &&
                        categories.length > 0 && (
                          <MobileCategoriesAccordion
                            categories={categories}
                            subcategories={subcategories}
                            products={products}
                            url={url}
                            onNavigate={closeMobile}
                            number={3}
                          />
                        )}
                    </div>
                  );
                })}
              </nav>

              <div className="mt-8 flex flex-col">
                <Link
                  href={wishlistHref}
                  onClick={closeMobile}
                  className="flex items-center justify-between border-b border-[#E5DDD0] py-4 text-sm uppercase tracking-[0.2em] text-[#6A6156] transition hover:text-[#1A1815]"
                >
                  <span className="flex items-center gap-3">
                    <Heart className="h-4 w-4" strokeWidth={1.8} />
                    Wishlist
                    {wish.ready && wish.ids.length > 0 && (
                      <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#B8935A] px-1 text-[9px] font-black text-white">
                        {wish.ids.length > 99 ? "99+" : wish.ids.length}
                      </span>
                    )}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href={accountHref}
                  onClick={closeMobile}
                  className="flex items-center justify-between border-b border-[#E5DDD0] py-4 text-sm uppercase tracking-[0.2em] text-[#6A6156] transition hover:text-[#1A1815]"
                >
                  <span className="flex items-center gap-3">
                    <User className="h-4 w-4" strokeWidth={1.8} />
                    {customer?.email ? "My Account" : "Sign In"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {customer?.email && (
                  <Link
                    href={ordersHref}
                    onClick={closeMobile}
                    className="flex items-center justify-between border-b border-[#E5DDD0] py-4 text-sm uppercase tracking-[0.2em] text-[#6A6156] transition hover:text-[#1A1815]"
                  >
                    <span>My Orders</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>

              <div className="mt-8">
                <Link
                  href={cartHref}
                  onClick={closeMobile}
                  className="flex w-full items-center justify-center gap-2 bg-[#1A1815] py-3.5 text-[10px] font-black uppercase tracking-[0.24em] text-white transition hover:bg-[#8F6E3D]"
                >
                  View Bag
                  {cartCount > 0 && (
                    <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#D4AF7A] px-1.5 text-[9px] font-black text-[#1A1815]">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <main>{children}</main>

      {/* ═══ FOOTER ═══ */}
      <footer className="mt-16 border-t border-[#E5DDD0] bg-[#F1EBE0] sm:mt-20">
        <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-5 sm:py-12 lg:px-10">
          <div className="grid gap-6 border-b border-[#E5DDD0] pb-8 sm:gap-8 sm:pb-10 lg:grid-cols-2">
            <div>
              <h4 className="font-black tracking-[0.28em]">
                {brandTitle.toUpperCase()}
              </h4>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#6A6156]">
                {store?.about }
              </p>
            </div>
          </div>

          <div className="grid gap-8 py-8 sm:grid-cols-2 sm:py-10 lg:grid-cols-4">
            <FooterCol
              title="Shop"
              links={[
                { label: "All Products", href: url("products") },
                ...(Array.isArray(categories)
                  ? categories.slice(0, 3).map((c: any) => ({
                      label: c.name,
                      href: url("collection", { category: c.slug }),
                    }))
                  : []),
              ]}
            />
            <FooterCol
              title="Account"
              links={[
                { label: "My Account", href: accountHref },
                { label: "My Orders", href: ordersHref },
                { label: "Wishlist", href: wishlistHref },
                { label: "Shopping Bag", href: cartHref },
              ]}
            />
            <FooterCol
              title="Help"
              links={[
                { label: "Contact", href: url("contact") },
                { label: "About", href: url("about") },
              ]}
            />
            <FooterCol
              title="Explore"
              links={[
                { label: "Shop All", href: url("products") },
                { label: "Search", href: url("search") },
                { label: "Home", href: basePath },
              ]}
            />
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5DDD0] pt-6 text-center text-[10px] uppercase tracking-[0.22em] text-[#8A7F72] sm:text-left md:flex-row">
            <p>
              © {new Date().getFullYear()} {brandTitle}. All rights reserved.
            </p>
            <p className="hidden md:block">Made in India 🇮🇳</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MOBILE CATEGORIES ACCORDION — collapsible + subcategories
// ═══════════════════════════════════════════════════════════
function MobileCategoriesAccordion({
  categories,
  subcategories = [],
  products = [],
  url,
  onNavigate,
  number = 3,
}: {
  categories: any[];
  subcategories?: any[];
  products?: any[];
  url: (page: string, extra?: Record<string, string>) => string;
  onNavigate: () => void;
  number?: number;
}) {
  const [open, setOpen] = useState(false);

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

  return (
    <div className="border-b border-[#E5DDD0]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-sm uppercase tracking-[0.2em] text-[#6A6156] transition hover:text-[#1A1815]"
      >
        <span className="flex items-baseline gap-3">
          <span className="text-[10px] text-[#8A7F72]">
            {String(number).padStart(2, "0")}
          </span>
          Categories
          <span className="text-[9px] font-normal text-[#8A7F72]">
            ({categories.length})
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={2}
        />
      </button>

      {open && (
        <ul className="mb-2 max-h-[280px] space-y-1 overflow-y-auto border-l border-[#E5DDD0] pl-4">
          {categories.map((cat: any) => {
            const catSlug = slugifyVal(cat.slug || cat.name || "");
            const catSubs = subsByCategory.get(catSlug) || [];
            return (
              <li key={cat.id || cat.slug}>
                <Link
                  href={url("collection", { category: cat.slug })}
                  onClick={onNavigate}
                  className="flex items-center justify-between py-2 text-[12px] font-medium text-[#1A1815] transition hover:text-[#8F6E3D]"
                >
                  <span className="truncate">{cat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
                {catSubs.length > 0 && (
                  <div className="mb-1.5 flex flex-wrap gap-1.5 pl-2">
                    {catSubs.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={url("collection", {
                          category: cat.slug,
                          subcategory: sub.slug,
                        })}
                        onClick={onNavigate}
                        className="rounded-full border border-[#E5DDD0] bg-[#F1EBE0]/60 px-2.5 py-0.5 text-[10px] text-[#6A6156] transition hover:border-[#8F6E3D] hover:text-[#1A1815]"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
          <li className="pt-1">
            <Link
              href={url("products")}
              onClick={onNavigate}
              className="flex items-center justify-between py-2.5 text-[10px] font-black uppercase tracking-[0.24em] text-[#8F6E3D]"
            >
              <span>View All Categories →</span>
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// FOOTER COLUMN
// ═══════════════════════════════════════════════════════════
function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h5 className="text-[10px] font-black uppercase tracking-[0.28em] text-[#8A7F72]">
        {title}
      </h5>
      <ul className="mt-4 space-y-2.5 text-sm text-[#6A6156]">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              href={l.href}
              className="inline-block transition hover:text-[#1A1815]"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}