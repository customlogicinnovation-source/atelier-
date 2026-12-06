// src/templates/beauty/roop/pages/HomePage.tsx

"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Leaf,
  Clock,
  HeartHandshake,
  ShieldCheck,
  Droplets,
  Palette,
  Feather,
  Truck,
  Lock,
  RotateCcw,
  Gift,
  ArrowRight,
} from "lucide-react";
import { useReveal } from "@/components/cart";
import type { UICategory, UIProduct, UISubcategory } from "@/lib/store-data";
import { ProductCard } from "../ui/ProductCard";

function slugifyVal(val: unknown): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const HERO_EDITORIAL_IMAGE =
  "https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg?auto=compress&cs=tinysrgb&w=1400";

const COLLECTION_CARDS = [
  {
    key: "lipglosses",
    title: "LIPGLOSSES",
    subtitle: "High shine. Non-sticky.\nPure perfection.",
    query: "gloss",
    fallbackImage:
      "https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg?auto=compress&cs=tinysrgb&w=900",
    bgTint: "#F5E7EA",
  },
  {
    key: "matte-lipsticks",
    title: "MATTE LIPSTICKS",
    subtitle: "Bold color. Smooth matte.\nAll day long.",
    query: "matte",
    fallbackImage:
      "https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg?auto=compress&cs=tinysrgb&w=900",
    bgTint: "#F4E6E9",
  },
  {
    key: "creamy-lipsticks",
    title: "CREAMY LIPSTICKS",
    subtitle: "Rich pigment. Creamy\ncomfort.",
    query: "creamy",
    fallbackImage:
      "https://images.pexels.com/photos/2536965/pexels-photo-2536965.jpeg?auto=compress&cs=tinysrgb&w=900",
    bgTint: "#F7ECEE",
  },
  {
    key: "lip-kits",
    title: "LIP KITS",
    subtitle: "Your perfect lip combo\nin one kit.",
    query: "kit",
    fallbackImage:
      "https://images.pexels.com/photos/2113855/pexels-photo-2113855.jpeg?auto=compress&cs=tinysrgb&w=900",
    bgTint: "#F2DFE4",
  },
];

const MOOD_CARDS = [
  {
    label: "EVERYDAY NUDE",
    query: "nude",
    image:
      "https://images.pexels.com/photos/2113855/pexels-photo-2113855.jpeg?auto=compress&cs=tinysrgb&w=900",
    overlay: "from-[#4A2C22]/85 via-[#4A2C22]/20 to-transparent",
  },
  {
    label: "SOFT PINK GLOSS",
    query: "gloss",
    image:
      "https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg?auto=compress&cs=tinysrgb&w=900",
    overlay: "from-[#5E2334]/85 via-[#5E2334]/20 to-transparent",
  },
  {
    label: "BOLD & BEAUTIFUL",
    query: "berry",
    image:
      "https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg?auto=compress&cs=tinysrgb&w=900",
    overlay: "from-[#3D0F1E]/90 via-[#3D0F1E]/20 to-transparent",
  },
  {
    label: "GLOSSY & GLAM",
    query: "shine",
    image:
      "https://images.pexels.com/photos/3735657/pexels-photo-3735657.jpeg?auto=compress&cs=tinysrgb&w=900",
    overlay: "from-[#521F2E]/85 via-[#521F2E]/20 to-transparent",
  },
  {
    label: "MAUVE MOMENT",
    query: "mauve",
    image:
      "https://images.pexels.com/photos/2536965/pexels-photo-2536965.jpeg?auto=compress&cs=tinysrgb&w=900",
    overlay: "from-[#3F202F]/85 via-[#3F202F]/20 to-transparent",
  },
  {
    label: "RED HOT",
    query: "red",
    image:
      "https://images.pexels.com/photos/3373739/pexels-photo-3373739.jpeg?auto=compress&cs=tinysrgb&w=900",
    overlay: "from-[#4D0D14]/90 via-[#4D0D14]/20 to-transparent",
  },
];

export function RoopHomePage({
  base,
  storeName = "MY BEAUTY",
  products = [],
  categories = [],
  subcategories = [],
  stockMap = {},
  discounts = [],
}: {
  base: string;
  storeName?: string;
  products: UIProduct[];
  categories: UICategory[];
  subcategories?: UISubcategory[];
  stockMap?: Record<string, number>;
  discounts?: any[];
}) {
  const bestSellersRef = useReveal<HTMLElement>(0.05);
  const collectionsRef = useReveal<HTMLElement>(0.05);
  const moodsRef = useReveal<HTMLElement>(0.05);

  const heroMainProduct = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    return (
      list.find((p: any) => p?.featured && p?.image) ||
      list.find((p: any) => p?.image) ||
      null
    );
  }, [products]);

  const collectionItems = useMemo(() => {
    return COLLECTION_CARDS.map((card, idx) => {
      const matchedSub = (subcategories || []).find((sub: any) => {
        const subName = String(sub?.name || "").toLowerCase();
        const subSlug = String(sub?.slug || "").toLowerCase();
        return (
          subName.includes(card.query) ||
          subSlug.includes(card.query) ||
          (card.key === "matte-lipsticks" && subName.includes("matte")) ||
          (card.key === "creamy-lipsticks" &&
            (subName.includes("creamy") || subName.includes("satin"))) ||
          (card.key === "lip-kits" &&
            (subName.includes("kit") || subName.includes("set")))
        );
      });

      const matchedProd = (products || []).find((prod: any) => {
        const text = `${prod?.name || ""} ${prod?.subcategory || ""} ${
          prod?.category || ""
        } ${(prod?.tags || []).join(" ")}`.toLowerCase();
        return text.includes(card.query);
      });

      const subSlug = matchedSub
        ? slugifyVal(matchedSub.slug || matchedSub.name)
        : "";

      const parentCategory = matchedSub
        ? (categories || []).find(
            (c: any) => String(c?.id) === String(matchedSub.categoryId)
          )
        : null;

      const catSlug = matchedSub
        ? slugifyVal(
            matchedSub.categorySlug ||
              parentCategory?.slug ||
              parentCategory?.name ||
              categories?.[0]?.slug ||
              "lips"
          )
        : slugifyVal(categories?.[0]?.slug || categories?.[0]?.name || "lips");

      const href = subSlug
        ? `${base}?page=collection&category=${encodeURIComponent(
            catSlug
          )}&subcategory=${encodeURIComponent(subSlug)}`
        : `${base}?page=products&q=${encodeURIComponent(card.query)}`;

      const image =
        matchedSub?.image ||
        matchedProd?.image ||
        card.fallbackImage ||
        products?.[idx]?.image ||
        "";

      return {
        id: card.key,
        title: card.title,
        subtitle: String(matchedSub?.description || "").trim() || card.subtitle,
        image,
        href,
        bgTint: card.bgTint,
      };
    });
  }, [subcategories, categories, products, base]);

  const bestSellers = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    const sorted = [...list].sort(
      (a: any, b: any) =>
        Number(Boolean(b?.featured)) - Number(Boolean(a?.featured)) ||
        Number(Boolean(b?.isNew)) - Number(Boolean(a?.isNew))
    );
    return sorted.slice(0, 6);
  }, [products]);

  const lastingFormulaImage =
    products.find((p: any) =>
      String(p?.name || "")
        .toLowerCase()
        .match(/gloss|tint|shine|velvet/)
    )?.image ||
    products[0]?.image ||
    "https://images.pexels.com/photos/3373739/pexels-photo-3373739.jpeg?auto=compress&cs=tinysrgb&w=1000";

  const brandDisplay = String(storeName || "MY BEAUTY").toUpperCase();

  return (
    <div className="bg-white text-[#1E191B]">
      {/* 1. HERO SECTION */}
      <section
        className="relative overflow-hidden border-b border-rose-200/60"
        style={{
          background:
            "linear-gradient(100deg, #F8EFF1 0%, #F3DFE4 45%, #E7C2CC 100%)",
        }}
      >
        {/* Subtle ambient gloss glow */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/40 blur-3xl"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center lg:grid-cols-12">
          {/* Left Copy */}
          <div className="px-4 py-11 sm:px-6 sm:py-14 lg:col-span-6 lg:py-16 lg:pl-10 lg:pr-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7D5A63]">
              — SHINE. SLAY. REPEAT. —
            </p>

            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.06] tracking-tight text-[#1E191B] sm:text-5xl lg:text-[58px]">
              Lips That Speak{" "}
              <span className="block italic font-normal text-[#2A1E22]">
                Confidence.
              </span>
            </h1>

            <p className="mt-4 max-w-[430px] text-xs leading-relaxed text-[#58494E] sm:text-[13.5px]">
              Discover our luxurious range of lipglosses and lipsticks made to
              elevate every look with long-lasting color and irresistible shine.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`${base}?page=products&q=gloss`}
                className="group relative inline-flex items-center gap-2 overflow-hidden bg-[#1E191B] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-[0_8px_20px_-8px_rgba(30,25,27,0.45)] transition hover:bg-[#8E3B52]"
              >
                <span
                  className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[220%]"
                  aria-hidden="true"
                />
                <span className="relative">SHOP LIPGLOSSES</span>
                <ArrowRight className="relative h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href={`${base}?page=products&q=lipstick`}
                className="inline-flex items-center gap-2 border border-[#1E191B]/30 bg-white/85 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1E191B] backdrop-blur-xs transition hover:border-[#8E3B52] hover:bg-white hover:text-[#8E3B52]"
              >
                <span>SHOP LIPSTICKS</span>
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-rose-950/15 pt-5 sm:grid-cols-4">
              <div className="flex items-center gap-2 text-[8.5px] font-bold uppercase tracking-[0.13em] text-[#3B3034]">
                <Leaf className="h-4 w-4 shrink-0 text-[#7A4B59]" />
                <span>VEGAN FORMULA</span>
              </div>
              <div className="flex items-center gap-2 text-[8.5px] font-bold uppercase tracking-[0.13em] text-[#3B3034]">
                <Clock className="h-4 w-4 shrink-0 text-[#7A4B59]" />
                <span>LONG LASTING WEAR</span>
              </div>
              <div className="flex items-center gap-2 text-[8.5px] font-bold uppercase tracking-[0.13em] text-[#3B3034]">
                <HeartHandshake className="h-4 w-4 shrink-0 text-[#7A4B59]" />
                <span>CRUELTY FREE</span>
              </div>
              <div className="flex items-center gap-2 text-[8.5px] font-bold uppercase tracking-[0.13em] text-[#3B3034]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#7A4B59]" />
                <span>DERMATOLOGICALLY TESTED</span>
              </div>
            </div>
          </div>

          {/* Right Seamless Editorial Product Image */}
          <div className="relative h-[340px] w-full sm:h-[420px] lg:col-span-6 lg:h-[500px]">
            <Link
              href={
                heroMainProduct
                  ? `${base}?page=product&product=${
                      heroMainProduct.slug || heroMainProduct.id
                    }`
                  : `${base}?page=products`
              }
              className="group block h-full w-full"
            >
              <img
                src={heroMainProduct?.image || HERO_EDITORIAL_IMAGE}
                alt={heroMainProduct?.name || `${brandDisplay} Lip Collection`}
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div
                className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 lg:block"
                style={{
                  background:
                    "linear-gradient(90deg, #F1D9DF 0%, rgba(241,217,223,0) 100%)",
                }}
              />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. EXPLORE OUR COLLECTIONS: GLOSSY. MATTE. YOU. */}
      <section
        ref={collectionsRef}
        className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10"
      >
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8E6F77]">
            EXPLORE OUR COLLECTIONS
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1E191B] sm:text-4xl">
            Glossy. Matte.{" "}
            <span className="italic font-normal text-[#3A2E33]">You.</span>
          </h2>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {collectionItems.map((col) => (
            <Link
              key={col.id}
              href={col.href}
              style={{ backgroundColor: col.bgTint }}
              className="group relative flex flex-col justify-between overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(142,59,82,0.28)]"
            >
              <div
                className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[220%]"
                aria-hidden="true"
              />

              <div className="px-5 pt-5 pb-3">
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#1E191B]">
                  {col.title}
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-[#5E4E53]">
                  {col.subtitle}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#1E191B] transition group-hover:text-[#8E3B52]">
                  <span>SHOP NOW</span>
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </div>

              <div className="relative aspect-[4/3.1] w-full overflow-hidden">
                {col.image ? (
                  <img
                    src={col.image}
                    alt={col.title}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] font-bold uppercase tracking-[0.2em] text-[#8E6F77]">
                    {col.title}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. BEST SELLERS: LOVED BY THOUSANDS */}
      <section
        ref={bestSellersRef}
        className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-6 sm:pb-16 lg:px-10"
      >
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8E6F77]">
            BEST SELLERS
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1E191B] sm:text-4xl">
            Loved By{" "}
            <span className="italic font-normal text-[#3A2E33]">Thousands</span>
          </h2>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
          {bestSellers.map((prod: any, idx: number) => (
            <ProductCard
              key={prod.id}
              product={prod}
              base={base}
              index={idx}
              priority={idx < 3}
              stock={
                stockMap[String(prod.id)] ?? prod?.stock ?? prod?.inventory
              }
              discounts={discounts}
            />
          ))}
        </div>
      </section>

      {/* 4. BEAUTY THAT LASTS */}
      <section className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 overflow-hidden bg-[#FBF2F4] ring-1 ring-rose-200/60 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img
              src={lastingFormulaImage}
              alt="Long lasting glossy and matte pigment texture"
              className="h-full max-h-[290px] w-full object-cover object-center lg:max-h-none"
            />
          </div>

          <div className="flex flex-col justify-center px-6 py-8 sm:px-10 lg:col-span-7 lg:py-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8E6F77]">
              BEAUTY THAT LASTS
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-[1.12] tracking-tight text-[#1E191B] sm:text-4xl">
              Long Lasting. Smudge Proof.{" "}
              <span className="block italic font-normal text-[#3A2E33]">
                Made For You.
              </span>
            </h2>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#7D4F5D]" />
                <span className="text-[8.5px] font-bold uppercase leading-tight tracking-[0.13em] text-[#3B3034]">
                  UP TO 12HRS
                  <br />
                  WEAR
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="h-4 w-4 shrink-0 text-[#7D4F5D]" />
                <span className="text-[8.5px] font-bold uppercase leading-tight tracking-[0.13em] text-[#3B3034]">
                  TRANSFER
                  <br />
                  PROOF
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 shrink-0 text-[#7D4F5D]" />
                <span className="text-[8.5px] font-bold uppercase leading-tight tracking-[0.13em] text-[#3B3034]">
                  VIBRANT
                  <br />
                  PIGMENT
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Feather className="h-4 w-4 shrink-0 text-[#7D4F5D]" />
                <span className="text-[8.5px] font-bold uppercase leading-tight tracking-[0.13em] text-[#3B3034]">
                  LIGHTWEIGHT
                  <br />
                  FEEL
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. INSPO FOR EVERY MOOD */}
      <section
        ref={moodsRef}
        className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10"
      >
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8E6F77]">
            FIND YOUR PERFECT SHADE
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1E191B] sm:text-4xl">
            Inspo For{" "}
            <span className="italic font-normal text-[#3A2E33]">Every Mood</span>
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {MOOD_CARDS.map((mood) => (
            <Link
              key={mood.label}
              href={`${base}?page=products&q=${encodeURIComponent(mood.query)}`}
              className="group relative flex aspect-[4/3.1] items-end justify-center overflow-hidden bg-[#F8EAEC] p-2.5 text-center text-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <img
                src={mood.image}
                alt={mood.label}
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${mood.overlay}`}
              />
              <div
                className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[220%]"
                aria-hidden="true"
              />
              <span className="relative z-10 text-[8.5px] font-bold uppercase tracking-[0.16em] text-white">
                {mood.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. TRUST STRIP */}
      <section className="mt-6 border-t border-rose-100 bg-[#FAF5F6]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-10">
          <div className="flex items-center justify-center gap-3">
            <Truck
              className="h-5 w-5 shrink-0 text-[#7D4F5D]"
              strokeWidth={1.5}
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#1E191B]">
                FREE SHIPPING
              </p>
              <p className="text-[11px] text-[#6D5D62]">On orders over ₹999</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Lock
              className="h-5 w-5 shrink-0 text-[#7D4F5D]"
              strokeWidth={1.5}
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#1E191B]">
                SECURE PAYMENT
              </p>
              <p className="text-[11px] text-[#6D5D62]">100% secure checkout</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <RotateCcw
              className="h-5 w-5 shrink-0 text-[#7D4F5D]"
              strokeWidth={1.5}
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#1E191B]">
                EASY RETURNS
              </p>
              <p className="text-[11px] text-[#6D5D62]">Hassle-free support</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Gift
              className="h-5 w-5 shrink-0 text-[#7D4F5D]"
              strokeWidth={1.5}
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#1E191B]">
                EXCLUSIVE OFFERS
              </p>
              <p className="text-[11px] text-[#6D5D62]">
                For our beauty insiders
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default RoopHomePage;