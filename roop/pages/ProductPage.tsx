// src/templates/beauty/roop/pages/ProductPage.tsx

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Star,
  Check,
  Share2,
  AlertTriangle,
  Tag,
  Sparkles,
} from "lucide-react";
import { useCart, useReveal } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import { useProductVariants, toArray } from "@/hooks/useProductVariants";
import { ProductVariantSelector } from "@/components/variant/ProductVariantSelector";
import {
  getSwatchHex,
  getUndertoneLabel,
} from "@/components/variation/beauty-shades";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";
import { formatMoney } from "@/lib/format";
import type { UIProduct, UIReview } from "@/lib/store-data";
import { ProductCard } from "../ui/ProductCard";
import { EmptyState } from "../ui/primitives";
import { ROOP_TEMPLATE_CONFIG } from "../index";

function isLightHex(hex: string): boolean {
  const clean = String(hex || "").replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = String(hex || "").replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `rgba(142, 59, 82, ${alpha})`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function parseAttributeSections(product: any): Array<{
  id: string;
  heading: string;
  subheading?: string;
  rows: Array<{ label: string; value: string }>;
}> {
  if (!product) return [];
  const raw =
    product.attributeSections ??
    product.attribute_sections ??
    product.attributes ??
    [];
  const arr = Array.isArray(raw) ? raw : toArray(raw);

  return arr
    .map((s: any, idx: number) => ({
      id: String(s?.id || `sec-${idx}`),
      heading: String(s?.heading || s?.title || "").trim(),
      subheading:
        String(s?.subheading || s?.subtitle || "").trim() || undefined,
      rows: Array.isArray(s?.rows)
        ? s.rows
            .map((r: any) => ({
              label: String(r?.label ?? r?.key ?? "").trim(),
              value: String(r?.value ?? "").trim(),
            }))
            .filter((r: any) => r.label && r.value)
        : [],
    }))
    .filter((s: any) => s.heading && s.rows.length > 0);
}

function formatQueryValue(val: unknown): string {
  let raw = String(val ?? "").trim();
  try {
    raw = decodeURIComponent(raw);
  } catch {}
  return raw
    .replace(/\s+/g, " ")
    .replace(/\s*&\s*/g, " & ")
    .trim();
}

function slugifyCategoryParam(val: unknown): string {
  let raw = String(val ?? "").trim();
  try {
    raw = decodeURIComponent(raw);
  } catch {}
  return raw
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function RoopProductPage({
  base,
  slug,
  product,
  related,
  reviews = [],
  stockMap: explicitStockMap = {},
  discounts = [],
}: {
  base: string;
  slug?: string;
  product: UIProduct | null;
  related: UIProduct[];
  reviews: UIReview[];
  stockMap?: Record<string, number>;
  discounts?: any[];
}) {
  const { add, open, lines } = useCart();
  const wish = useWishlist();

  const resolvedSlug = useMemo(
    () =>
      slug ||
      String(base || "")
        .replace(/^\/store\//i, "")
        .replace(/^\/+/, "")
        .split("/")[0]
        .split("?")[0]
        .trim(),
    [slug, base]
  );

  const variantState = useProductVariants({
    product,
    cartLines: lines || [],
    explicitStockMap,
  });

  const {
    variants,
    optionKeys,
    optionValues,
    selectedOptions,
    qty,
    setQty,
    imgIndex,
    setImgIndex,
    optionError,
    hoveredColor,
    setHoveredColor,
    hoveredImage,
    setHoveredImage,
    variantLabel,
    displayPrice,
    originalPrice,
    hasSale,
    salePercent,
    inStock,
    remainingStock,
    isMaxStockReached,
    low,
    images,
    getOptionStock,
    isOptionOutOfStock,
    findBestVariantForValue,
    handleOptionClick,
    buildCartAddPayload,
  } = variantState;

  const [liveReviewStats, setLiveReviewStats] = useState<{
    averageRating: number;
    reviewCount: number;
  } | null>(null);

  const reviewsListEndpoint = useMemo(() => {
    const pid = String(product?.id || "").trim();
    if (!resolvedSlug || !pid) return "";
    return API_ENDPOINTS.db.reviews.list(resolvedSlug, pid);
  }, [resolvedSlug, product?.id]);

  useEffect(() => {
    if (!reviewsListEndpoint) {
      setLiveReviewStats(null);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(reviewsListEndpoint, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const rawList = Array.isArray(data?.reviews)
          ? data.reviews
          : Array.isArray(data?.data?.reviews)
            ? data.data.reviews
            : [];

        if (cancelled) return;

        const verifiedList = rawList.filter(
          (r: any) => r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
        );

        const count = verifiedList.length;
        const avg =
          count > 0
            ? Number(
                (
                  verifiedList.reduce(
                    (acc: number, r: any) => acc + Number(r?.rating || 0),
                    0
                  ) / count
                ).toFixed(1)
              )
            : 0;

        setLiveReviewStats({
          averageRating: avg,
          reviewCount: count,
        });
      } catch {
        if (!cancelled) {
          setLiveReviewStats({ averageRating: 0, reviewCount: 0 });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reviewsListEndpoint]);

  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [openAcc, setOpenAcc] = useState<string | null>(null);
  const hasInitializedAcc = useRef(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);
  const mainImgRef = useRef<HTMLDivElement>(null);

  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDraggingPan, setIsDraggingPan] = useState(false);
  const [copied, setCopied] = useState(false);
  const [addingPulse, setAddingPulse] = useState(false);

  const buyRef = useRef<HTMLDivElement>(null);
  const relRef = useReveal<HTMLDivElement>(0.05);
  const lbTouchRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
    panX: number;
    panY: number;
  } | null>(null);
  const lbMouseDrag = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    panX: 0,
    panY: 0,
  });

  const openLightbox = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setLightbox(true);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
      document.documentElement.setAttribute("data-roop-lightbox", "open");
    }
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDraggingPan(false);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
      document.documentElement.removeAttribute("data-roop-lightbox");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = "";
        document.documentElement.removeAttribute("data-roop-lightbox");
      }
    };
  }, []);

  const applyZoom = useCallback((nextZoom: number) => {
    const clamped = Math.max(1, Math.min(3, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    if (clamped <= 1) setPan({ x: 0, y: 0 });
  }, []);

  const goToLightboxImage = useCallback(
    (nextIdx: number) => {
      if (images.length === 0) return;
      const wrapped = ((nextIdx % images.length) + images.length) % images.length;
      setImgIndex(wrapped);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    },
    [images.length, setImgIndex]
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft" && images.length > 1)
        goToLightboxImage(imgIndex - 1);
      else if (e.key === "ArrowRight" && images.length > 1)
        goToLightboxImage(imgIndex + 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox, images.length, imgIndex, closeLightbox, goToLightboxImage]);

  const activeSizeGuide = useMemo(() => {
    if (!product) return null;
    if (product.sizeGuide?.imageUrl || product.sizeGuideImage) {
      return {
        imageUrl: product.sizeGuide?.imageUrl || product.sizeGuideImage,
        fitNote: product.sizeGuide?.fitNote,
      };
    }
    const rawVariants = Array.isArray(product.variants) ? product.variants : [];
    const sg = rawVariants.find((v: any) => v.name === "__SIZE_GUIDE__");
    return sg?.imageUrl ? { imageUrl: sg.imageUrl, fitNote: sg.fitNote } : null;
  }, [product]);

  const attributeSections = useMemo(
    () => parseAttributeSections(product),
    [product]
  );

  useEffect(() => {
    if (attributeSections.length > 0 && !hasInitializedAcc.current) {
      setOpenAcc(attributeSections[0].id);
      hasInitializedAcc.current = true;
    }
  }, [attributeSections]);

  const activeStoreDiscount = useMemo(() => {
    if (!Array.isArray(discounts) || discounts.length === 0 || !product)
      return null;
    return (
      discounts.find((d: any) => {
        if (d.status !== "active") return false;
        const appliesTo = d.appliesTo as string | undefined;
        if (!appliesTo || appliesTo === "order") return false;
        if (appliesTo === "product" && d.productId)
          return String(d.productId) === String(product.id);
        if (appliesTo === "category" && d.category)
          return (
            (product.category || "").toLowerCase() ===
            String(d.category).toLowerCase()
          );
        return false;
      }) || null
    );
  }, [discounts, product]);

  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!product) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-7 w-7" strokeWidth={1.5} />}
        title="Shade not found"
        body="This beauty essential may have sold out or moved to our archive."
        action={{ label: "Back to shop", href: `${base}?page=products` }}
      />
    );
  }

  const productTableRating = Number((product as any)?.rating ?? 0);
  const productTableReviewCount = Number(
    (product as any)?.reviewCount ?? (product as any)?.review_count ?? 0
  );
  const verifiedPropReviews = (reviews || []).filter(
    (r: any) => r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
  );

  const effectiveReviewCount = liveReviewStats
    ? liveReviewStats.reviewCount
    : productTableReviewCount > 0 && productTableRating > 0
      ? productTableReviewCount
      : verifiedPropReviews.length;

  const effectiveRating = liveReviewStats
    ? liveReviewStats.averageRating
    : productTableReviewCount > 0 && productTableRating > 0
      ? productTableRating
      : verifiedPropReviews.length > 0
        ? Number(
            (
              verifiedPropReviews.reduce(
                (acc: number, r: any) => acc + Number(r?.rating || 0),
                0
              ) / verifiedPropReviews.length
            ).toFixed(1)
          )
        : 0;

  const selectedShadeValue =
    Object.entries(selectedOptions || {}).find(([k]) =>
      /shade|color|colour|tone|tint|hue/i.test(k)
    )?.[1] || "";

  const activeShadeText = hoveredColor || selectedShadeValue || "";

  const activeUndertone =
    (selectedOptions as any)?.undertone ||
    (selectedOptions as any)?.Undertone ||
    getUndertoneLabel(activeShadeText || variantLabel || "");

  const hasExplicitShade = Boolean(String(activeShadeText).trim());
  const shadeHex = hasExplicitShade
    ? getSwatchHex(String(activeShadeText))
    : "#8E3B52";
  const lightShade = hasExplicitShade && isLightHex(shadeHex);

  const ctaButtonStyle: React.CSSProperties = hasExplicitShade
    ? {
        background: `linear-gradient(135deg, ${hexToRgba(
          shadeHex,
          0.84
        )} 0%, ${hexToRgba(shadeHex, 0.64)} 52%, rgba(255, 255, 255, 0.24) 100%)`,
        borderColor: hexToRgba(shadeHex, 0.9),
        color: lightShade ? "#1E191B" : "#FFFFFF",
        boxShadow: `0 14px 32px -12px ${hexToRgba(
          shadeHex,
          0.65
        )}, inset 0 1px 1px rgba(255, 255, 255, 0.65)`,
      }
    : {
        background:
          "linear-gradient(135deg, rgba(142, 59, 82, 0.88) 0%, rgba(59, 24, 34, 0.82) 55%, rgba(255, 255, 255, 0.22) 100%)",
        borderColor: "rgba(142, 59, 82, 0.75)",
        color: "#FFFFFF",
        boxShadow:
          "0 14px 32px -12px rgba(142, 59, 82, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.6)",
      };

  const addToBag = async () => {
    const payload = buildCartAddPayload();
    if (!payload) return;
    if ("error" in payload) {
      if (payload.error === "missing-options") {
        buyRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    setAddingPulse(true);
    setTimeout(() => setAddingPulse(false), 520);
    await add(payload.item, payload.qty);
    setTimeout(open, 350);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {}
  };

  const hasThumbs = images.length > 1;
  const activeImage = hoveredImage || images[imgIndex];
  const isWishlisted = wish.has(String(product.id));

  return (
    <section className="min-h-screen bg-gradient-to-b from-[#FFF8FA] via-white to-[#FCF2F5] pb-20 text-[#1E191B] sm:pb-12">
      <style jsx global>{`
        @keyframes roopGlassSweep {
          0% {
            transform: translateX(-145%) skewX(-20deg);
          }
          100% {
            transform: translateX(265%) skewX(-20deg);
          }
        }
        @keyframes roopGlassSpringPress {
          0% {
            transform: scale(1);
          }
          35% {
            transform: scale(0.965);
          }
          75% {
            transform: scale(1.02);
          }
          100% {
            transform: scale(1);
          }
        }
        @keyframes roopAuraFloat {
          0%,
          100% {
            opacity: 0.55;
            transform: scale(1);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.06);
          }
        }
        .roop-glass-cta {
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(14px) saturate(165%);
          -webkit-backdrop-filter: blur(14px) saturate(165%);
          transition:
            transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 360ms ease,
            filter 260ms ease,
            background 360ms ease,
            border-color 360ms ease;
        }
        .roop-glass-cta::before {
          content: "";
          position: absolute;
          inset: 1px;
          border-radius: inherit;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.42) 0%,
            rgba(255, 255, 255, 0.04) 55%,
            rgba(0, 0, 0, 0.08) 100%
          );
          pointer-events: none;
        }
        .roop-glass-cta::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 52%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.55),
            transparent
          );
          transform: translateX(-145%) skewX(-20deg);
          pointer-events: none;
        }
        .roop-glass-cta:hover:not(:disabled) {
          transform: translateY(-1.5px);
          filter: brightness(1.06);
        }
        .roop-glass-cta:hover:not(:disabled)::after {
          animation: roopGlassSweep 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .roop-glass-cta:active:not(:disabled),
        .roop-glass-cta-pulse {
          animation: roopGlassSpringPress 480ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .roop-aura-glow {
          animation: roopAuraFloat 4.5s ease-in-out infinite;
        }
      `}</style>

      <div className="mx-auto max-w-[1440px] px-4 pt-3 sm:px-6 lg:px-10 lg:pt-4">
        {/* Compact Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-200/60 pb-2.5">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#6B5B60]">
            <Link
              href={`${base}?page=products`}
              className="transition hover:text-[#8E3B52]"
            >
              Home
            </Link>
            {product.category && (
              <>
                <span>/</span>
                <Link
                  href={`${base}?page=collection&category=${slugifyCategoryParam(
                    product.category
                  )}`}
                  className="capitalize transition hover:text-[#8E3B52]"
                >
                  {formatQueryValue(product.category)}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="max-w-[200px] truncate font-semibold text-[#1E191B] sm:max-w-md">
              {product.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200/90 bg-white/85 px-3 py-1 text-[11px] font-semibold text-[#1E191B] shadow-2xs backdrop-blur-md transition hover:border-[#8E3B52] hover:text-[#8E3B52]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        {/* Main 2-Column Beauty Product Grid */}
        <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:mt-5 lg:grid-cols-12 lg:gap-10">
          {/* Left: Viewport-Aware Luxury Image Frame */}
          <div className="lg:col-span-6">
            <div
              ref={mainImgRef}
              onMouseEnter={() => setIsZooming(true)}
              onMouseLeave={() => {
                setIsZooming(false);
                setHoveredImage(null);
              }}
              onMouseMove={(e) => {
                if (!mainImgRef.current) return;
                const r = mainImgRef.current.getBoundingClientRect();
                setZoomPos({
                  x: ((e.clientX - r.left) / r.width) * 100,
                  y: ((e.clientY - r.top) / r.height) * 100,
                });
              }}
              onClick={() => images.length > 0 && openLightbox()}
              className={`group relative aspect-square max-h-[420px] w-full cursor-zoom-in overflow-hidden rounded-xl bg-gradient-to-br from-[#FBECEF] via-[#F6DCE3] to-[#EBC1CC] shadow-[0_22px_48px_-22px_rgba(142,59,82,0.32)] ring-1 ring-white/80 sm:max-h-[480px] ${ROOP_TEMPLATE_CONFIG.productPage.desktopImageMaxHeightClass}`}
            >
              {/* Ambient Shade Aura */}
              <div
                className="roop-aura-glow pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-2xl transition-colors duration-500"
                style={{ backgroundColor: hexToRgba(shadeHex, 0.35) }}
                aria-hidden="true"
              />

              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.name}
                  draggable={false}
                  style={
                    isZooming
                      ? {
                          transform: "scale(1.65)",
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                        }
                      : undefined
                  }
                  className="h-full w-full object-cover object-center transition-transform duration-300"
                />
              ) : null}

              {/* Transparent Glass Sheen Pill inside Image Frame */}
              <div className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/30 px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#1E191B] shadow-sm backdrop-blur-md">
                <Sparkles className="h-3 w-3" style={{ color: shadeHex }} />
                <span>{hasExplicitShade ? String(activeShadeText) : "Gloss Edit"}</span>
              </div>

              {!inStock && (
                <span className="absolute left-3 top-3 rounded-full bg-[#1E191B]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                  Sold Out
                </span>
              )}
            </div>

            {hasThumbs && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {images.map((src: string, i: number) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImgIndex(i)}
                    className={`relative h-12 w-12 cursor-pointer overflow-hidden rounded-md border bg-[#F8EAEC] transition sm:h-14 sm:w-14 ${
                      imgIndex === i
                        ? "border-[#8E3B52] ring-2 ring-[#8E3B52]/25"
                        : "border-rose-200/60 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Glassmorphic Editorial Beauty Panel */}
          <div
            className="rounded-xl border border-white/85 bg-white/75 p-5 shadow-[0_20px_46px_-24px_rgba(142,59,82,0.25)] backdrop-blur-xl sm:p-6 lg:col-span-6"
            style={{
              backgroundImage: `linear-gradient(155deg, rgba(255,255,255,0.88) 0%, ${hexToRgba(
                shadeHex,
                0.08
              )} 100%)`,
            }}
          >
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8E3B52]">
              <Sparkles className="h-3 w-3" />
              <span>{product.brand || product.category || "ROOP ATELIER"}</span>
            </div>

            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#1E191B] sm:text-3xl lg:text-[34px]">
              {product.name}
            </h1>

            {effectiveReviewCount > 0 && effectiveRating > 0 && (
              <div className="mt-2 flex items-center gap-2 text-xs text-[#5C4E53]">
                <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {effectiveRating.toFixed(1)}
                </span>
                <span>({effectiveReviewCount} reviews)</span>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5 tabular-nums">
              <span className="font-display text-2xl font-bold text-[#1E191B]">
                {formatMoney(displayPrice)}
              </span>
              {hasSale && originalPrice && (
                <>
                  <span className="text-sm text-[#8D7A80] line-through">
                    {formatMoney(originalPrice)}
                  </span>
                  {salePercent > 0 && (
                    <span className="rounded-full border border-white/60 bg-white/65 px-2.5 py-0.5 text-[10.5px] font-bold text-[#8E3B52] backdrop-blur-xs">
                      −{salePercent}% OFF
                    </span>
                  )}
                </>
              )}
            </div>

            {activeStoreDiscount?.code && (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-dashed border-rose-300/90 bg-white/60 px-3.5 py-2 text-xs backdrop-blur-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1E191B]">
                  <Tag className="h-3.5 w-3.5 text-[#8E3B52]" />
                  Use code at checkout
                </span>
                <span className="font-mono font-bold text-[#8E3B52]">
                  {activeStoreDiscount.code}
                </span>
              </div>
            )}

            {(activeShadeText || activeUndertone) && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/65 px-3.5 py-1 text-xs shadow-2xs backdrop-blur-md">
                {activeShadeText && (
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]"
                    style={{ backgroundColor: shadeHex }}
                  />
                )}
                {activeShadeText && (
                  <span className="font-semibold text-[#1E191B]">
                    {String(activeShadeText)}
                  </span>
                )}
                {activeUndertone && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8E3B52]">
                    {activeShadeText ? `· ${activeUndertone}` : activeUndertone}
                  </span>
                )}
              </div>
            )}

            <div className="mt-4 border-t border-rose-200/50 pt-4">
              <ProductVariantSelector
                product={product}
                variants={variants}
                optionKeys={optionKeys}
                optionValues={optionValues}
                selectedOptions={selectedOptions}
                hoveredColor={hoveredColor}
                optionError={optionError}
                displayPrice={displayPrice}
                hasSizeGuide={Boolean(activeSizeGuide)}
                onOpenSizeGuide={() => setShowSizeGuide(true)}
                onSelectOption={handleOptionClick}
                onHoverColorChange={(color, previewImg) => {
                  setHoveredColor(color);
                  setHoveredImage(previewImg);
                }}
                getOptionStock={getOptionStock}
                isOptionOutOfStock={isOptionOutOfStock}
                findBestVariantForValue={findBestVariantForValue}
              />
            </div>

            {product.description && (
              <div className="mt-4">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E191B]">
                  Formula &amp; Details
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C4E53]">
                  {product.description}
                </p>
              </div>
            )}

            <div ref={buyRef} className="mt-5 space-y-2.5">
              {variantLabel && (
                <p className="text-xs font-medium text-[#5C4E53]">
                  Selected:{" "}
                  <strong className="text-[#1E191B]">{variantLabel}</strong>
                </p>
              )}

              {!inStock ? (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                  <AlertTriangle className="h-3.5 w-3.5" /> Out of Stock
                </p>
              ) : low && remainingStock > 0 ? (
                <p className="text-xs font-semibold text-[#8E3B52]">
                  Only {remainingStock} left in stock
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex h-11 items-center rounded-lg border border-white/80 bg-white/65 shadow-2xs backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    disabled={qty <= 1 || !inStock || isMaxStockReached}
                    className="flex h-full w-10 cursor-pointer items-center justify-center text-[#1E191B] transition hover:text-[#8E3B52] disabled:opacity-35"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center text-xs font-bold tabular-nums">
                    {isMaxStockReached ? 0 : qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(Math.min(remainingStock, qty + 1))}
                    disabled={
                      qty >= remainingStock || !inStock || isMaxStockReached
                    }
                    className="flex h-full w-10 cursor-pointer items-center justify-center text-[#1E191B] transition hover:text-[#8E3B52] disabled:opacity-35"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Transparent Glass Filled Shade-Colored Add to Cart CTA */}
                <button
                  type="button"
                  onClick={addToBag}
                  disabled={!inStock || isMaxStockReached}
                  style={ctaButtonStyle}
                  className={`roop-glass-cta flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-6 text-[11px] font-bold uppercase tracking-[0.17em] disabled:cursor-not-allowed disabled:opacity-45 ${
                    addingPulse ? "roop-glass-cta-pulse" : ""
                  }`}
                >
                  <ShoppingBag className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">
                    {!inStock
                      ? "Sold Out"
                      : isMaxStockReached
                        ? "Max in Bag"
                        : `Add to Cart · ${formatMoney(displayPrice * qty)}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => wish.toggle(String(product.id))}
                  aria-label="Wishlist"
                  className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border backdrop-blur-md transition ${
                    isWishlisted
                      ? "border-[#8E3B52] bg-white/85 text-[#8E3B52] shadow-xs"
                      : "border-white/80 bg-white/65 text-[#1E191B] hover:border-[#8E3B52] hover:text-[#8E3B52]"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isWishlisted ? "fill-[#8E3B52]" : ""}`}
                  />
                </button>
              </div>
            </div>

            {attributeSections.length > 0 && (
              <div className="mt-6 divide-y divide-rose-200/50 border-t border-rose-200/50">
                {attributeSections.map((sec) => (
                  <div key={sec.id} className="py-3">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAcc(openAcc === sec.id ? null : sec.id)
                      }
                      className="flex w-full cursor-pointer items-center justify-between text-left text-xs font-bold uppercase tracking-[0.14em] text-[#1E191B] transition hover:text-[#8E3B52]"
                    >
                      <span>{sec.heading}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          openAcc === sec.id ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openAcc === sec.id && (
                      <dl className="mt-2.5 space-y-1.5">
                        {sec.rows.map((r, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between gap-4 text-xs"
                          >
                            <dt className="text-[#6B5B60]">{r.label}</dt>
                            <dd className="font-semibold text-[#1E191B]">
                              {r.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div ref={relRef} className="mt-14 border-t border-rose-200/70 pt-10">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                Pair It{" "}
                <span className="italic font-normal text-[#8E3B52]">With</span>
              </h2>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {related.slice(0, 6).map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  base={base}
                  index={i}
                  stock={
                    explicitStockMap[String(p.id)] ??
                    (p as any).stock ??
                    p.inventory
                  }
                  discounts={discounts}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Mobile Bar with Matching Transparent Glass Shade CTA */}
      {showStickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/80 bg-white/80 px-4 py-2.5 shadow-lg backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#1E191B]">
                {product.name}
              </p>
              <p className="text-sm font-bold tabular-nums text-[#8E3B52]">
                {formatMoney(displayPrice)}
              </p>
            </div>
            <button
              type="button"
              onClick={addToBag}
              disabled={!inStock || isMaxStockReached}
              style={ctaButtonStyle}
              className="roop-glass-cta h-9 shrink-0 cursor-pointer rounded-lg border px-4 text-[10px] font-bold uppercase tracking-[0.16em] disabled:opacity-45"
            >
              <span className="relative z-10">Add to Cart</span>
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightbox && images.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          onWheel={(e) => {
            e.preventDefault();
            e.stopPropagation();
            applyZoom(e.deltaY < 0 ? zoom + 0.25 : zoom - 0.25);
          }}
          className="fixed inset-0 z-[10000] flex h-screen w-screen flex-col justify-between overflow-hidden bg-[#1C1719] text-white"
          onClick={closeLightbox}
        >
          <div
            className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tabular-nums">
              {imgIndex + 1} / {images.length}
            </span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-full bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => applyZoom(zoom - 0.5)}
                  disabled={zoom <= 1}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full disabled:opacity-30"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[42px] text-center text-[11px] font-semibold tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => applyZoom(zoom + 0.5)}
                  disabled={zoom >= 3}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full disabled:opacity-30"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                {zoom > 1 && (
                  <button
                    type="button"
                    onClick={() => applyZoom(1)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-amber-300"
                    aria-label="Reset zoom"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-rose-700"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            onTouchStart={(e) => {
              if (e.targetTouches.length !== 1) return;
              const t = e.targetTouches[0];
              lbTouchRef.current = {
                startX: t.clientX,
                startY: t.clientY,
                lastX: t.clientX,
                lastY: t.clientY,
                moved: false,
                panX: pan.x,
                panY: pan.y,
              };
            }}
            onTouchMove={(e) => {
              if (e.targetTouches.length !== 1 || !lbTouchRef.current) return;
              const t = e.targetTouches[0];
              const dx = t.clientX - lbTouchRef.current.startX;
              const dy = t.clientY - lbTouchRef.current.startY;
              if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
                lbTouchRef.current.moved = true;
              }
              lbTouchRef.current.lastX = t.clientX;
              lbTouchRef.current.lastY = t.clientY;
              if (zoom > 1) {
                setIsDraggingPan(true);
                setPan({
                  x: lbTouchRef.current.panX + dx,
                  y: lbTouchRef.current.panY + dy,
                });
              }
            }}
            onTouchEnd={() => {
              const td = lbTouchRef.current;
              lbTouchRef.current = null;
              setIsDraggingPan(false);
              if (td && zoom <= 1 && images.length > 1) {
                const dx = td.startX - td.lastX;
                const dy = td.startY - td.lastY;
                if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.35) {
                  goToLightboxImage(dx > 0 ? imgIndex + 1 : imgIndex - 1);
                }
              }
            }}
            onMouseDown={(e) => {
              if (zoom <= 1) return;
              e.preventDefault();
              setIsDraggingPan(true);
              lbMouseDrag.current = {
                active: true,
                moved: false,
                startX: e.clientX,
                startY: e.clientY,
                panX: pan.x,
                panY: pan.y,
              };
            }}
            onMouseMove={(e) => {
              if (!lbMouseDrag.current.active || zoom <= 1) return;
              const dx = e.clientX - lbMouseDrag.current.startX;
              const dy = e.clientY - lbMouseDrag.current.startY;
              if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                lbMouseDrag.current.moved = true;
              }
              setPan({
                x: lbMouseDrag.current.panX + dx,
                y: lbMouseDrag.current.panY + dy,
              });
            }}
            onMouseUp={() => {
              lbMouseDrag.current.active = false;
              setIsDraggingPan(false);
            }}
            onMouseLeave={() => {
              lbMouseDrag.current.active = false;
              setIsDraggingPan(false);
            }}
            onClick={(e) => e.stopPropagation()}
            style={{ touchAction: zoom > 1 ? "none" : "pan-y pinch-zoom" }}
            className="relative flex flex-1 items-center justify-center overflow-hidden px-12 py-4"
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={() => goToLightboxImage(imgIndex - 1)}
                className="absolute left-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 hover:bg-white hover:text-[#1C1719]"
                aria-label="Previous"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            <img
              src={images[imgIndex]}
              alt={product.name}
              onClick={() => {
                if (lbMouseDrag.current.moved) {
                  lbMouseDrag.current.moved = false;
                  return;
                }
                if (lbTouchRef.current?.moved) return;
                applyZoom(zoom > 1 ? 1 : 2);
              }}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: isDraggingPan ? "none" : "transform 200ms ease-out",
                cursor: zoom > 1 ? (isDraggingPan ? "grabbing" : "grab") : "zoom-in",
              }}
              className="m-auto max-h-[72vh] max-w-[88vw] select-none rounded-sm object-contain"
              draggable={false}
            />

            {images.length > 1 && (
              <button
                type="button"
                onClick={() => goToLightboxImage(imgIndex + 1)}
                className="absolute right-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 hover:bg-white hover:text-[#1C1719]"
                aria-label="Next"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div
              className="shrink-0 border-t border-white/10 px-4 py-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto flex flex-wrap items-center justify-center gap-2">
                {images.map((src: string, i: number) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goToLightboxImage(i)}
                    className={`h-11 w-11 cursor-pointer overflow-hidden rounded-sm border-2 transition ${
                      imgIndex === i
                        ? "border-amber-300 opacity-100"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Size Guide Modal */}
      {showSizeGuide && activeSizeGuide && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setShowSizeGuide(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-sm bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-rose-100 pb-3">
              <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#1E191B]">
                Shade &amp; Size Guide
              </h3>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm bg-[#FBF2F3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4">
              {activeSizeGuide.imageUrl && (
                <img
                  src={activeSizeGuide.imageUrl}
                  alt="Size guide"
                  className="mx-auto max-h-[60vh] w-auto object-contain"
                />
              )}
              {activeSizeGuide.fitNote && (
                <p className="mt-3 rounded-sm bg-[#FBF2F3] p-3 text-xs text-[#5C4E53]">
                  {activeSizeGuide.fitNote}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        html[data-roop-lightbox="open"],
        html[data-roop-lightbox="open"] body {
          overflow: hidden !important;
          overscroll-behavior: none !important;
        }
        html[data-roop-lightbox="open"] header,
        html[data-roop-lightbox="open"] [data-store-header],
        html[data-roop-lightbox="open"] [data-announcement-bar] {
          display: none !important;
        }
      `}</style>
    </section>
  );
}

export default RoopProductPage;