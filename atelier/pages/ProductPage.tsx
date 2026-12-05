"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ProductReviewsSection from "../sections/ProductReviewsSection";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  X,
  ZoomIn,
  ZoomOut,
  Star,
  Check,
  ChevronDown,
  Share2,
  AlertTriangle,
  Tag,
  Sparkles,
} from "lucide-react";
import { useCart, useReveal } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import { useProductVariants, toArray } from "@/hooks/useProductVariants";
import { ProductVariantSelector } from "@/components/variant/ProductVariantSelector";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";
import { formatMoney } from "@/lib/format";
import type { UIProduct, UIReview } from "@/lib/store-data";
import { ProductCard } from "../ui/ProductCard";
import { EmptyState } from "../ui/primitives";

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

export function AtelierProductPage({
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
    savingsAmount,
    inStock,
    cartQty,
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
  const [showSpecsModal, setShowSpecsModal] = useState(false);
  const [drawerEntered, setDrawerEntered] = useState(false);
  const [activeSpecTab, setActiveSpecTab] = useState<string>("");
  const [showStickyBar, setShowStickyBar] = useState(false);

  const specsScrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const tabBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isManualScrolling = useRef(false);

  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);
  const mainImgRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const didSwipe = useRef(false);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [copied, setCopied] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);
  const relRef = useReveal<HTMLDivElement>(0.05);

  const activeSizeGuide = useMemo(() => {
    if (!product) return null;

    if (product.sizeGuide?.imageUrl || product.sizeGuideImage) {
      return {
        imageUrl: product.sizeGuide?.imageUrl || product.sizeGuideImage,
        fitNote: product.sizeGuide?.fitNote,
      };
    }

    const rawVariants = Array.isArray(product.variants) ? product.variants : [];
    const sizeGuideVariant = rawVariants.find(
      (v: any) => v.name === "__SIZE_GUIDE__"
    );

    if (sizeGuideVariant?.imageUrl) {
      return {
        imageUrl: sizeGuideVariant.imageUrl,
        fitNote: sizeGuideVariant.fitNote,
      };
    }

    return null;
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
    if (attributeSections.length > 0 && !activeSpecTab) {
      setActiveSpecTab(attributeSections[0].id);
    }
  }, [attributeSections, activeSpecTab]);

  const scrollToSpecSection = (sectionId: string, smooth = true) => {
    setActiveSpecTab(sectionId);
    const container = specsScrollRef.current;
    const target = sectionRefs.current[sectionId];
    if (!container || !target) return;

    isManualScrolling.current = true;
    const topOffset = target.offsetTop - container.offsetTop - 12;
    container.scrollTo({
      top: topOffset,
      behavior: smooth ? "smooth" : "auto",
    });

    tabBtnRefs.current[sectionId]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });

    setTimeout(() => {
      isManualScrolling.current = false;
    }, 450);
  };

  const openSpecsDrawer = (initialSectionId?: string) => {
    const targetId = initialSectionId || attributeSections[0]?.id || "";
    setActiveSpecTab(targetId);
    setShowSpecsModal(true);
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setDrawerEntered(true);
        if (initialSectionId) {
          setTimeout(() => scrollToSpecSection(initialSectionId, false), 120);
        }
      });
    });
  };

  const closeSpecsDrawer = () => {
    setDrawerEntered(false);
    document.body.style.overflow = "";
    setTimeout(() => {
      setShowSpecsModal(false);
    }, 280);
  };

  const handleSpecsScroll = () => {
    if (isManualScrolling.current || !specsScrollRef.current) return;
    const container = specsScrollRef.current;
    const scrollTop = container.scrollTop + 48;

    let currentId = attributeSections[0]?.id || "";
    for (const sec of attributeSections) {
      const el = sectionRefs.current[sec.id];
      if (el && el.offsetTop - container.offsetTop <= scrollTop) {
        currentId = sec.id;
      }
    }

    if (currentId && currentId !== activeSpecTab) {
      setActiveSpecTab(currentId);
      tabBtnRefs.current[currentId]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  };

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
        title="Piece not found"
        body="This piece may have sold out or been moved to the archive."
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

  const addToBag = async () => {
    const payload = buildCartAddPayload();
    if (!payload) return;

    if ("error" in payload) {
      if (payload.error === "missing-options") {
        buyRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    await add(payload.item, payload.qty);
    setTimeout(open, 350);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mainImgRef.current) return;
    const r = mainImgRef.current.getBoundingClientRect();
    setZoomPos({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (images.length <= 1) return;
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
    didSwipe.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 40;

    if (Math.abs(distance) > minSwipeDistance) {
      didSwipe.current = true;
      if (distance > 0) {
        setImgIndex((i) => (i + 1) % images.length);
      } else {
        setImgIndex((i) => (i - 1 + images.length) % images.length);
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleShare = async () => {
    try {
      if (navigator.share)
        await navigator.share({
          title: product.name,
          url: window.location.href,
        });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {}
  };

  const hasThumbs = images.length > 1;
  const activeImage = hoveredImage || images[imgIndex];

  return (
    <section className="relative min-h-screen bg-bone pb-20 sm:pb-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-stone/5 via-amber-50/30 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pt-8">
        <div className="flex items-center justify-between gap-4 border-b border-line/60 pb-3.5">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-wide text-stone">
            <Link
              href={`${base}?page=products`}
              className="hover:text-ink transition-colors"
            >
              Home
            </Link>
            {product.category && (
              <>
                <span className="text-line">/</span>
                <Link
                  href={`${base}?page=collection&category=${slugifyCategoryParam(
                    product.category
                  )}`}
                  className="hover:text-ink transition-colors capitalize"
                >
                  {formatQueryValue(product.category)}
                </Link>
              </>
            )}
            {product.subcategory && (
              <>
                <span className="text-line">/</span>
                <Link
                  href={`${base}?page=collection&category=${slugifyCategoryParam(
                    product.category || ""
                  )}&subcategory=${slugifyCategoryParam(product.subcategory)}`}
                  className="hover:text-ink transition-colors capitalize"
                >
                  {formatQueryValue(product.subcategory)}
                </Link>
              </>
            )}
            <span className="text-line">/</span>
            <span className="truncate max-w-[200px] sm:max-w-md text-ink font-semibold">
              {product.name}
            </span>
          </nav>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-3 py-1 text-[11px] font-medium text-ink shadow-2xs transition hover:border-ink hover:bg-white cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-stone" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-6 lg:mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10 items-start">
          <div className="lg:col-span-6 xl:col-span-5 lg:sticky lg:top-20 min-w-0">
            <div className="flex flex-col-reverse sm:flex-row gap-3 items-start">
              {hasThumbs && (
                <div className="no-scrollbar flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:w-[64px] lg:w-[70px] shrink-0 sm:max-h-[520px] py-0.5">
                  {images.map((src: string, i: number) => (
                    <button
                      key={i}
                      onMouseEnter={() => setImgIndex(i)}
                      onClick={() => setImgIndex(i)}
                      className={`group relative aspect-square w-14 sm:w-full shrink-0 overflow-hidden rounded-xl border transition-all duration-200 cursor-pointer bg-white ${
                        imgIndex === i
                          ? "border-ink ring-2 ring-ink/15 shadow-sm"
                          : "border-line/80 opacity-65 hover:opacity-100 hover:border-ink/50"
                      }`}
                      aria-label={`View image ${i + 1}`}
                    >
                      <img
                        src={src}
                        alt={`${product.name} - Image ${i + 1}`}
                        loading="lazy"
                        draggable={false}
                        className="h-full w-full object-cover object-center p-0"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div
                ref={mainImgRef}
                onMouseEnter={() => setIsZooming(true)}
                onMouseLeave={() => {
                  setIsZooming(false);
                  setHoveredImage(null);
                }}
                onMouseMove={handleMouseMove}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onClick={() => {
                  if (didSwipe.current) {
                    didSwipe.current = false;
                    return;
                  }
                  if (images.length > 0) {
                    setZoom(1);
                    setLightbox(true);
                  }
                }}
                className="group relative aspect-square w-full max-w-[520px] mx-auto cursor-zoom-in overflow-hidden rounded-2xl border border-line/70 bg-white shadow-sm touch-pan-y"
              >
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={product.name}
                    draggable={false}
                    className={`absolute inset-0 h-full w-full object-cover object-center p-0 transition-transform duration-300 ease-out ${
                      !inStock || isMaxStockReached
                        ? "opacity-60 grayscale-[25%]"
                        : ""
                    }`}
                    style={
                      isZooming
                        ? {
                            transform: "scale(1.85)",
                            transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                          }
                        : {}
                    }
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-stone">
                    <ShoppingBag className="h-16 w-16" strokeWidth={1} />
                  </div>
                )}

                <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex flex-col gap-1.5">
                  {hasSale && inStock && !isMaxStockReached && (
                    <span className="rounded-md bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                      −{salePercent}% OFF
                    </span>
                  )}
                  {!inStock && (
                    <span className="rounded-md bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                      Sold Out
                    </span>
                  )}
                  {isMaxStockReached && (
                    <span className="rounded-md bg-amber-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                      Max in Bag
                    </span>
                  )}
                </div>

                {hasThumbs && (
                  <span className="pointer-events-none absolute right-3.5 top-3.5 z-10 rounded-full border border-black/5 bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-2xs backdrop-blur-md">
                    {imgIndex + 1} / {images.length}
                  </span>
                )}

                <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-10 flex items-center gap-1.5 rounded-full border border-black/5 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-ink opacity-0 shadow-sm backdrop-blur-md transition duration-200 group-hover:opacity-100">
                  <ZoomIn className="h-3.5 w-3.5 text-stone" />
                  <span>Hover to zoom · Click for fullscreen</span>
                </div>

                {hasThumbs && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setImgIndex(
                          (i) => (i - 1 + images.length) % images.length
                        );
                      }}
                      className="hidden sm:flex absolute left-3 top-1/2 z-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-ink opacity-0 shadow-md backdrop-blur-md transition hover:bg-white group-hover:opacity-100 cursor-pointer h-9 w-9"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setImgIndex((i) => (i + 1) % images.length);
                      }}
                      className="hidden sm:flex absolute right-3 top-1/2 z-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-ink opacity-0 shadow-md backdrop-blur-md transition hover:bg-white group-hover:opacity-100 cursor-pointer h-9 w-9"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-4 flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <span className="rounded-md bg-bone-2 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
                  {product.brand}
                </span>
              )}
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
                {product.category || "Atelier Collection"}
              </span>
              {product.subcategory && (
                <>
                  <span className="text-stone/50">·</span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                    {product.subcategory}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-2 font-display text-[24px] sm:text-[28px] font-medium leading-[1.18] tracking-[-0.015em] text-ink">
              {product.name}
            </h1>

            {effectiveReviewCount > 0 && effectiveRating > 0 && (
              <div className="mt-2.5 flex items-center gap-2.5">
                <div className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 border border-amber-200/70">
                  <span className="text-[12px] font-bold text-amber-900">
                    {effectiveRating.toFixed(1)}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3 w-3 ${
                          n <= Math.round(effectiveRating)
                            ? "fill-amber-400 text-amber-400"
                            : "fill-amber-200/40 text-amber-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    reviewsRef.current?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="text-[12px] font-medium text-graphite underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink transition cursor-pointer"
                >
                  {effectiveReviewCount}{" "}
                  {effectiveReviewCount === 1
                    ? "verified review"
                    : "verified reviews"}
                </button>
              </div>
            )}

            <div className="mt-4 xl:hidden rounded-xl border border-line/80 bg-white p-4">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-display text-[28px] font-semibold leading-none text-ink">
                  {formatMoney(displayPrice)}
                </span>
                {hasSale && originalPrice > 0 && (
                  <>
                    <span className="text-[14px] text-stone line-through">
                      {formatMoney(originalPrice)}
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                      Save {formatMoney(savingsAmount)} ({salePercent}%)
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1 text-[11px] text-stone">
                Inclusive of all taxes · Free shipping on orders over ₹2,999
              </p>
            </div>

            {activeStoreDiscount?.code && (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-accent/40 bg-accent/[0.04] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-accent shrink-0" />
                  <div>
                    <p className="text-[12px] font-semibold text-ink">
                      Extra savings available
                    </p>
                    <p className="text-[11px] text-graphite">
                      Apply code at checkout
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-white px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-accent border border-accent/20 shadow-2xs">
                  {activeStoreDiscount.code}
                </span>
              </div>
            )}

            <hr className="my-5 border-line/80" />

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

            {product.description && (
              <div className="mt-6">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
                  About this Product
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.65] text-graphite">
                  {product.description}
                </p>
              </div>
            )}

            {attributeSections.length > 0 && (
              <div className="mt-7 rounded-2xl border border-line/80 bg-white p-4 sm:p-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-line/70">
                  <h3 className="text-[14px] font-bold tracking-tight text-ink">
                    Product Specifications
                  </h3>
                  <button
                    onClick={() => openSpecsDrawer()}
                    className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
                  >
                    View full table
                  </button>
                </div>

                <div className="divide-y divide-line/70">
                  {attributeSections.map((section) => (
                    <div key={section.id} className="py-3 last:pb-0">
                      <button
                        onClick={() =>
                          setOpenAcc(openAcc === section.id ? null : section.id)
                        }
                        className="flex w-full items-center justify-between text-left cursor-pointer group"
                      >
                        <span className="text-[13px] font-bold text-ink group-hover:text-accent transition-colors">
                          {section.heading}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-stone transition-transform duration-200 ${
                            openAcc === section.id
                              ? "rotate-180 text-ink"
                              : ""
                          }`}
                        />
                      </button>

                      {openAcc === section.id && (
                        <dl className="mt-2.5 space-y-1.5">
                          {section.rows.map((row, idx) => (
                            <div
                              key={idx}
                              className="grid grid-cols-[120px_1fr] sm:grid-cols-[150px_1fr] gap-2 rounded-lg bg-bone/60 px-2.5 py-1.5 text-[12.5px]"
                            >
                              <dt className="font-medium text-stone">
                                {row.label}
                              </dt>
                              <dd className="font-medium text-ink">
                                {row.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            ref={buyRef}
            className="lg:col-span-12 xl:col-span-3 xl:sticky xl:top-32 self-start"
          >
            <div className="rounded-2xl border border-line bg-white p-5 sm:p-6 shadow-sm">
              <div className="hidden xl:block pb-4 border-b border-line/70">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-[30px] font-semibold leading-none text-ink">
                    {formatMoney(displayPrice)}
                  </span>
                  {hasSale && originalPrice > 0 && (
                    <span className="text-[14px] text-stone line-through">
                      {formatMoney(originalPrice)}
                    </span>
                  )}
                </div>

                {hasSale && savingsAmount > 0 && (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    <Sparkles className="h-3 w-3 shrink-0" />
                    <span>
                      You save {formatMoney(savingsAmount)}
                      {salePercent > 0 ? ` (${salePercent}% off)` : ""}
                    </span>
                  </p>
                )}

                <p className="mt-1.5 text-[11px] text-stone">
                  Inclusive of all taxes
                </p>
              </div>

              {variantLabel && (
                <div className="mt-0 xl:mt-4 flex items-center justify-between rounded-xl border border-line/60 bg-bone px-3.5 py-2 text-[12px]">
                  <span className="text-stone">Selected</span>
                  <span className="font-semibold text-ink">{variantLabel}</span>
                </div>
              )}

              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  {!inStock ? (
                    <span className="flex items-center gap-1.5 text-red-600">
                      <span className="h-2 w-2 rounded-full bg-red-500" />
                      Currently Out of Stock
                    </span>
                  ) : isMaxStockReached ? (
                    <span className="flex items-center gap-1.5 text-amber-600">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      Max stock in bag ({cartQty})
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      In Stock {cartQty > 0 ? `(${cartQty} in bag)` : ""}
                    </span>
                  )}
                </div>

                {low && (
                  <p className="rounded-lg border border-amber-200/70 bg-amber-50 px-3 py-1.5 text-[12px] font-medium text-amber-800">
                    Hurry — only {remainingStock} left in stock
                  </p>
                )}
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-line bg-bone/50 px-3.5 py-1.5">
                  <span className="text-[12px] font-semibold text-graphite">
                    Quantity
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setQty(Math.max(1, qty - 1))}
                      disabled={qty <= 1 || !inStock || isMaxStockReached}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink transition hover:bg-ink hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-ink cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-[14px] font-bold text-ink">
                      {isMaxStockReached ? 0 : qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(Math.min(remainingStock, qty + 1))}
                      disabled={
                        qty >= remainingStock || !inStock || isMaxStockReached
                      }
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink transition hover:bg-ink hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-ink cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addToBag}
                  disabled={!inStock || isMaxStockReached}
                  className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-ink px-5 text-[12px] font-bold uppercase tracking-[0.14em] text-white shadow-md transition-all hover:bg-ink/90 hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {!isMaxStockReached && inStock && (
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  )}
                  <ShoppingBag className="relative h-4 w-4" />
                  <span className="relative">
                    {!inStock
                      ? "Sold Out"
                      : isMaxStockReached
                        ? "Maximum Added"
                        : `Add to Bag · ${formatMoney(displayPrice * qty)}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => wish.toggle(String(product.id))}
                  className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-all cursor-pointer ${
                    wish.has(String(product.id))
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-line bg-white text-ink hover:border-ink"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      wish.has(String(product.id)) ? "fill-current" : ""
                    }`}
                  />
                  <span>
                    {wish.has(String(product.id))
                      ? "Saved to Wishlist"
                      : "Add to Wishlist"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div ref={reviewsRef}>
          <ProductReviewsSection
            slug={resolvedSlug}
            productId={String(product.id)}
            productName={product.name}
          />
        </div>

        {related.length > 0 && (
          <div
            ref={relRef}
            className="mt-16 sm:mt-20 border-t border-line pt-12 sm:pt-14"
          >
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-stone">
                  Complete The Look
                </p>
                <h2 className="mt-1.5 font-display text-[22px] sm:text-[26px] font-medium text-ink">
                  You May Also Like
                </h2>
              </div>
              <Link
                href={`${base}?page=products`}
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink underline-offset-4 hover:text-accent hover:underline"
              >
                Shop All →
              </Link>
            </div>
            <div className="mt-6 sm:mt-8 grid gap-x-4 gap-y-8 grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
              {related.slice(0, 4).map((p, i) => (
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
                  discounts={discounts.filter(
                    (d: any) => d.appliesTo && d.appliesTo !== "order"
                  )}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {showStickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.06)] xl:hidden">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold text-ink">
                {product.name}
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[15px] font-bold text-ink">
                  {formatMoney(displayPrice)}
                </span>
                {hasSale && (
                  <span className="text-[11px] text-stone line-through">
                    {formatMoney(originalPrice)}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={addToBag}
              disabled={!inStock || isMaxStockReached}
              className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-sm disabled:opacity-40 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>
                {!inStock
                  ? "Sold Out"
                  : isMaxStockReached
                    ? "Max Added"
                    : "Add to Bag"}
              </span>
            </button>
          </div>
        </div>
      )}

      {lightbox && images.length > 0 && (
        <div
          className="fixed inset-0 z-[200] flex flex-col bg-ink/95 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => {
            setLightbox(false);
            setZoom(1);
          }}
        >
          <div
            className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
              {imgIndex + 1} / {images.length}
            </span>
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur sm:flex">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoom((z) => Math.max(1, z - 0.5));
                  }}
                  disabled={zoom <= 1}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[42px] text-center text-[11px] font-semibold text-white">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoom((z) => Math.min(4, z + 0.5));
                  }}
                  disabled={zoom >= 4}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox(false);
                  setZoom(1);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-red-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {images.length > 1 && (
              <button
                onClick={() => {
                  setImgIndex((i) => (i - 1 + images.length) % images.length);
                  setZoom(1);
                }}
                className="absolute left-2 sm:left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-ink cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <img
              src={images[imgIndex]}
              alt={product.name}
              className="max-h-full max-w-full select-none object-contain transition-transform duration-200"
              style={{ transform: `scale(${zoom})` }}
              draggable={false}
            />
            {images.length > 1 && (
              <button
                onClick={() => {
                  setImgIndex((i) => (i + 1) % images.length);
                  setZoom(1);
                }}
                className="absolute right-2 sm:right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-ink cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
          {images.length > 1 && (
            <div
              className="border-t border-white/10 px-4 py-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="no-scrollbar mx-auto flex max-w-3xl items-center justify-center gap-2 overflow-x-auto">
                {images.map((src: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => {
                      setImgIndex(i);
                      setZoom(1);
                    }}
                    className={`relative aspect-square h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer ${
                      imgIndex === i
                        ? "border-amber-400 scale-105"
                        : "border-white/20 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showSpecsModal && (
        <div
          className={`fixed inset-0 z-[210] flex items-end sm:items-stretch sm:justify-end transition-colors duration-300 ${
            drawerEntered ? "bg-black/50 backdrop-blur-[2px]" : "bg-black/0"
          }`}
          onClick={closeSpecsDrawer}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative flex w-full sm:max-w-[560px] h-[88vh] sm:h-full flex-col rounded-t-3xl sm:rounded-none bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              drawerEntered
                ? "translate-y-0 sm:translate-x-0"
                : "translate-y-full sm:translate-y-0 sm:translate-x-full"
            }`}
          >
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
              <span className="h-1.5 w-11 rounded-full bg-gray-200" />
            </div>

            <div className="sticky top-0 z-20 border-b border-gray-200 bg-white px-5 pt-3.5 pb-4 sm:px-7 sm:pt-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-gray-950">
                    Product specifications
                  </h3>
                  <p className="mt-0.5 text-[12px] text-gray-500 line-clamp-1">
                    {product.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeSpecsDrawer}
                  aria-label="Close specifications"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-600 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="no-scrollbar mt-4 flex flex-wrap gap-2">
                {attributeSections.map((sec) => {
                  const isActive = activeSpecTab === sec.id;
                  return (
                    <button
                      key={sec.id}
                      ref={(el) => {
                        tabBtnRefs.current[sec.id] = el;
                      }}
                      type="button"
                      onClick={() => scrollToSpecSection(sec.id, true)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] transition-all duration-200 cursor-pointer ${
                        isActive
                          ? "border-2 border-[#007185] bg-[#edfdff] font-bold text-[#007185] shadow-2xs"
                          : "border border-gray-300 bg-white font-medium text-gray-700 hover:border-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      <span>{sec.heading}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold ${
                          isActive
                            ? "bg-[#007185]/15 text-[#007185]"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {sec.rows.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              ref={specsScrollRef}
              onScroll={handleSpecsScroll}
              className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 space-y-8 scroll-smooth"
            >
              {attributeSections.map((section) => {
                const isHighlighted = activeSpecTab === section.id;
                return (
                  <div
                    key={section.id}
                    ref={(el) => {
                      sectionRefs.current[section.id] = el;
                    }}
                    className="scroll-mt-4"
                  >
                    <div
                      className={`mb-3 flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-colors duration-200 ${
                        isHighlighted
                          ? "bg-[#f0f8fa] border-l-4 border-[#007185]"
                          : "bg-gray-50 border-l-4 border-gray-300"
                      }`}
                    >
                      <div>
                        <h4 className="text-[17px] font-bold tracking-tight text-gray-950">
                          {section.heading}
                        </h4>
                        {section.subheading && (
                          <p className="text-[11.5px] text-gray-500">
                            {section.subheading}
                          </p>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-gray-400">
                        {section.rows.length} specs
                      </span>
                    </div>

                    <dl className="divide-y divide-gray-200/80 border-t border-b border-gray-200/80">
                      {section.rows.map((row, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-[135px_1fr] sm:grid-cols-[185px_1fr] gap-4 px-2 py-3 transition-colors hover:bg-gray-50/80"
                        >
                          <dt className="text-[13px] font-semibold text-gray-500 leading-snug">
                            {row.label}
                          </dt>
                          <dd className="text-[13.5px] font-medium text-gray-900 leading-snug">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })}

              <div className="pt-4 pb-8 text-center">
                <p className="text-[11px] text-gray-400">
                  Specifications are provided by the manufacturer. Actual
                  product may vary slightly.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSizeGuide && activeSizeGuide && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setShowSizeGuide(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h3 className="text-[16px] font-bold text-ink">Size Guide</h3>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-bone text-stone transition hover:bg-ink hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              {activeSizeGuide.imageUrl ? (
                <img
                  src={activeSizeGuide.imageUrl}
                  alt="Size guide"
                  className="mx-auto max-h-[60vh] w-auto rounded-lg object-contain"
                />
              ) : (
                <p className="text-center text-[13px] text-stone">
                  No size chart available.
                </p>
              )}
              {activeSizeGuide.fitNote && (
                <p className="mt-4 rounded-lg bg-bone px-3.5 py-2.5 text-[12.5px] leading-relaxed text-graphite">
                  <span className="font-semibold text-ink">Fit note:</span>{" "}
                  {activeSizeGuide.fitNote}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default AtelierProductPage;
// "use client";

// import { useEffect, useMemo, useRef, useState } from "react";
// import Link from "next/link";
// import ProductReviewsSection from "../sections/ProductReviewsSection";
// import {
//   ChevronLeft,
//   ChevronRight,
//   Heart,
//   Minus,
//   Plus,
//   ShoppingBag,
//   X,
//   ZoomIn,
//   ZoomOut,
//   Star,
//   Check,
//   ChevronDown,
//   Share2,
//   AlertTriangle,
//   Tag,
//   Sparkles,
// } from "lucide-react";
// import { useCart, useReveal } from "@/components/cart";
// import { useWishlist } from "@/components/wishlist";
// import { useProductVariants, toArray } from "@/hooks/useProductVariants";
// import { ProductVariantSelector } from "@/components/variant/ProductVariantSelector";
// import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";
// import { formatMoney } from "@/lib/format";
// import type { UIProduct, UIReview } from "@/lib/store-data";
// import { ProductCard } from "../ui/ProductCard";
// import { EmptyState } from "../ui/primitives";

// function parseAttributeSections(product: any): Array<{
//   id: string;
//   heading: string;
//   subheading?: string;
//   rows: Array<{ label: string; value: string }>;
// }> {
//   if (!product) return [];
//   const raw =
//     product.attributeSections ??
//     product.attribute_sections ??
//     product.attributes ??
//     [];
//   const arr = Array.isArray(raw) ? raw : toArray(raw);

//   return arr
//     .map((s: any, idx: number) => ({
//       id: String(s?.id || `sec-${idx}`),
//       heading: String(s?.heading || s?.title || "").trim(),
//       subheading:
//         String(s?.subheading || s?.subtitle || "").trim() || undefined,
//       rows: Array.isArray(s?.rows)
//         ? s.rows
//             .map((r: any) => ({
//               label: String(r?.label ?? r?.key ?? "").trim(),
//               value: String(r?.value ?? "").trim(),
//             }))
//             .filter((r: any) => r.label && r.value)
//         : [],
//     }))
//     .filter((s: any) => s.heading && s.rows.length > 0);
// }

// function formatQueryValue(val: unknown): string {
//   let raw = String(val ?? "").trim();
//   try {
//     raw = decodeURIComponent(raw);
//   } catch {}
//   return raw
//     .replace(/\s+/g, " ")
//     .replace(/\s*&\s*/g, " & ")
//     .trim();
// }

// function slugifyCategoryParam(val: unknown): string {
//   let raw = String(val ?? "").trim();
//   try {
//     raw = decodeURIComponent(raw);
//   } catch {}
//   return raw
//     .toLowerCase()
//     .replace(/&/g, "and")
//     .replace(/[^a-z0-9]+/g, "-")
//     .replace(/^-+|-+$/g, "");
// }

// export function AtelierProductPage({
//   base,
//   slug,
//   product,
//   related,
//   reviews = [],
//   stockMap: explicitStockMap = {},
//   discounts = [],
// }: {
//   base: string;
//   slug?: string;
//   product: UIProduct | null;
//   related: UIProduct[];
//   reviews: UIReview[];
//   stockMap?: Record<string, number>;
//   discounts?: any[];
// }) {
//   const { add, open, lines } = useCart();
//   const wish = useWishlist();

//   const resolvedSlug = useMemo(
//     () =>
//       slug ||
//       String(base || "")
//         .replace(/^\/store\//i, "")
//         .replace(/^\/+/, "")
//         .split("/")[0]
//         .split("?")[0]
//         .trim(),
//     [slug, base]
//   );

//   const variantState = useProductVariants({
//     product,
//     cartLines: lines || [],
//     explicitStockMap,
//   });

//   const {
//     variants,
//     optionKeys,
//     optionValues,
//     selectedOptions,
//     qty,
//     setQty,
//     imgIndex,
//     setImgIndex,
//     optionError,
//     hoveredColor,
//     setHoveredColor,
//     hoveredImage,
//     setHoveredImage,
//     variantLabel,
//     displayPrice,
//     originalPrice,
//     hasSale,
//     salePercent,
//     savingsAmount,
//     inStock,
//     cartQty,
//     remainingStock,
//     isMaxStockReached,
//     low,
//     images,
//     getOptionStock,
//     isOptionOutOfStock,
//     findBestVariantForValue,
//     handleOptionClick,
//     buildCartAddPayload,
//   } = variantState;

//   const [liveReviewStats, setLiveReviewStats] = useState<{
//     averageRating: number;
//     reviewCount: number;
//   } | null>(null);

//   const reviewsListEndpoint = useMemo(() => {
//     const pid = String(product?.id || "").trim();
//     if (!resolvedSlug || !pid) return "";
//     return API_ENDPOINTS.db.reviews.list(resolvedSlug, pid);
//   }, [resolvedSlug, product?.id]);

//   useEffect(() => {
//     if (!reviewsListEndpoint) {
//       setLiveReviewStats(null);
//       return;
//     }

//     let cancelled = false;
//     (async () => {
//       try {
//         const res = await fetch(reviewsListEndpoint, { cache: "no-store" });
//         if (!res.ok) return;
//         const data = await res.json().catch(() => ({}));
//         const rawList = Array.isArray(data?.reviews)
//           ? data.reviews
//           : Array.isArray(data?.data?.reviews)
//             ? data.data.reviews
//             : [];

//         if (cancelled) return;

//         const verifiedList = rawList.filter(
//           (r: any) => r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
//         );

//         const count = verifiedList.length;
//         const avg =
//           count > 0
//             ? Number(
//                 (
//                   verifiedList.reduce(
//                     (acc: number, r: any) => acc + Number(r?.rating || 0),
//                     0
//                   ) / count
//                 ).toFixed(1)
//               )
//             : 0;

//         setLiveReviewStats({
//           averageRating: avg,
//           reviewCount: count,
//         });
//       } catch {
//         if (!cancelled) {
//           setLiveReviewStats({ averageRating: 0, reviewCount: 0 });
//         }
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//   }, [reviewsListEndpoint]);

//   const [showSizeGuide, setShowSizeGuide] = useState(false);

//   const [openAcc, setOpenAcc] = useState<string | null>(null);
//   const hasInitializedAcc = useRef(false);
//   const [showSpecsModal, setShowSpecsModal] = useState(false);
//   const [drawerEntered, setDrawerEntered] = useState(false);
//   const [activeSpecTab, setActiveSpecTab] = useState<string>("");
//   const [showStickyBar, setShowStickyBar] = useState(false);

//   const specsScrollRef = useRef<HTMLDivElement>(null);
//   const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
//   const tabBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
//   const isManualScrolling = useRef(false);

//   const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
//   const [isZooming, setIsZooming] = useState(false);
//   const mainImgRef = useRef<HTMLDivElement>(null);
//   const [lightbox, setLightbox] = useState(false);
//   const [zoom, setZoom] = useState(1);
//   const [copied, setCopied] = useState(false);
//   const buyRef = useRef<HTMLDivElement>(null);
//   const reviewsRef = useRef<HTMLDivElement>(null);
//   const relRef = useReveal<HTMLDivElement>(0.05);

//   const activeSizeGuide = useMemo(() => {
//     if (!product) return null;

//     if (product.sizeGuide?.imageUrl || product.sizeGuideImage) {
//       return {
//         imageUrl: product.sizeGuide?.imageUrl || product.sizeGuideImage,
//         fitNote: product.sizeGuide?.fitNote,
//       };
//     }

//     const rawVariants = Array.isArray(product.variants) ? product.variants : [];
//     const sizeGuideVariant = rawVariants.find(
//       (v: any) => v.name === "__SIZE_GUIDE__"
//     );

//     if (sizeGuideVariant?.imageUrl) {
//       return {
//         imageUrl: sizeGuideVariant.imageUrl,
//         fitNote: sizeGuideVariant.fitNote,
//       };
//     }

//     return null;
//   }, [product]);

//   const attributeSections = useMemo(
//     () => parseAttributeSections(product),
//     [product]
//   );

//   useEffect(() => {
//     if (attributeSections.length > 0 && !hasInitializedAcc.current) {
//       setOpenAcc(attributeSections[0].id);
//       hasInitializedAcc.current = true;
//     }
//     if (attributeSections.length > 0 && !activeSpecTab) {
//       setActiveSpecTab(attributeSections[0].id);
//     }
//   }, [attributeSections, activeSpecTab]);

//   const scrollToSpecSection = (sectionId: string, smooth = true) => {
//     setActiveSpecTab(sectionId);
//     const container = specsScrollRef.current;
//     const target = sectionRefs.current[sectionId];
//     if (!container || !target) return;

//     isManualScrolling.current = true;
//     const topOffset = target.offsetTop - container.offsetTop - 12;
//     container.scrollTo({
//       top: topOffset,
//       behavior: smooth ? "smooth" : "auto",
//     });

//     tabBtnRefs.current[sectionId]?.scrollIntoView({
//       behavior: "smooth",
//       block: "nearest",
//       inline: "center",
//     });

//     setTimeout(() => {
//       isManualScrolling.current = false;
//     }, 450);
//   };

//   const openSpecsDrawer = (initialSectionId?: string) => {
//     const targetId = initialSectionId || attributeSections[0]?.id || "";
//     setActiveSpecTab(targetId);
//     setShowSpecsModal(true);
//     document.body.style.overflow = "hidden";
//     requestAnimationFrame(() => {
//       requestAnimationFrame(() => {
//         setDrawerEntered(true);
//         if (initialSectionId) {
//           setTimeout(() => scrollToSpecSection(initialSectionId, false), 120);
//         }
//       });
//     });
//   };

//   const closeSpecsDrawer = () => {
//     setDrawerEntered(false);
//     document.body.style.overflow = "";
//     setTimeout(() => {
//       setShowSpecsModal(false);
//     }, 280);
//   };

//   const handleSpecsScroll = () => {
//     if (isManualScrolling.current || !specsScrollRef.current) return;
//     const container = specsScrollRef.current;
//     const scrollTop = container.scrollTop + 48;

//     let currentId = attributeSections[0]?.id || "";
//     for (const sec of attributeSections) {
//       const el = sectionRefs.current[sec.id];
//       if (el && el.offsetTop - container.offsetTop <= scrollTop) {
//         currentId = sec.id;
//       }
//     }

//     if (currentId && currentId !== activeSpecTab) {
//       setActiveSpecTab(currentId);
//       tabBtnRefs.current[currentId]?.scrollIntoView({
//         behavior: "smooth",
//         block: "nearest",
//         inline: "center",
//       });
//     }
//   };

//   const activeStoreDiscount = useMemo(() => {
//     if (!Array.isArray(discounts) || discounts.length === 0 || !product)
//       return null;
//     return (
//       discounts.find((d: any) => {
//         if (d.status !== "active") return false;
//         const appliesTo = d.appliesTo as string | undefined;
//         if (!appliesTo || appliesTo === "order") return false;
//         if (appliesTo === "product" && d.productId)
//           return String(d.productId) === String(product.id);
//         if (appliesTo === "category" && d.category)
//           return (
//             (product.category || "").toLowerCase() ===
//             String(d.category).toLowerCase()
//           );
//         return false;
//       }) || null
//     );
//   }, [discounts, product]);

//   useEffect(() => {
//     const el = buyRef.current;
//     if (!el) return;
//     const obs = new IntersectionObserver(
//       ([entry]) => setShowStickyBar(!entry.isIntersecting),
//       { threshold: 0.1 }
//     );
//     obs.observe(el);
//     return () => obs.disconnect();
//   }, []);

//   if (!product) {
//     return (
//       <EmptyState
//         icon={<ShoppingBag className="h-7 w-7" strokeWidth={1.5} />}
//         title="Piece not found"
//         body="This piece may have sold out or been moved to the archive."
//         action={{ label: "Back to shop", href: `${base}?page=products` }}
//       />
//     );
//   }

//   const productTableRating = Number((product as any)?.rating ?? 0);
//   const productTableReviewCount = Number(
//     (product as any)?.reviewCount ?? (product as any)?.review_count ?? 0
//   );

//   const verifiedPropReviews = (reviews || []).filter(
//     (r: any) => r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
//   );

//   const effectiveReviewCount = liveReviewStats
//     ? liveReviewStats.reviewCount
//     : productTableReviewCount > 0 && productTableRating > 0
//       ? productTableReviewCount
//       : verifiedPropReviews.length;

//   const effectiveRating = liveReviewStats
//     ? liveReviewStats.averageRating
//     : productTableReviewCount > 0 && productTableRating > 0
//       ? productTableRating
//       : verifiedPropReviews.length > 0
//         ? Number(
//             (
//               verifiedPropReviews.reduce(
//                 (acc: number, r: any) => acc + Number(r?.rating || 0),
//                 0
//               ) / verifiedPropReviews.length
//             ).toFixed(1)
//           )
//         : 0;

//   const addToBag = async () => {
//     const payload = buildCartAddPayload();
//     if (!payload) return;

//     if ("error" in payload) {
//       if (payload.error === "missing-options") {
//         buyRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
//       }
//       return;
//     }

//     await add(payload.item, payload.qty);
//     setTimeout(open, 350);
//   };

//   const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
//     if (!mainImgRef.current) return;
//     const r = mainImgRef.current.getBoundingClientRect();
//     setZoomPos({
//       x: ((e.clientX - r.left) / r.width) * 100,
//       y: ((e.clientY - r.top) / r.height) * 100,
//     });
//   };

//   const handleShare = async () => {
//     try {
//       if (navigator.share)
//         await navigator.share({
//           title: product.name,
//           url: window.location.href,
//         });
//       else {
//         await navigator.clipboard.writeText(window.location.href);
//         setCopied(true);
//         setTimeout(() => setCopied(false), 1800);
//       }
//     } catch {}
//   };

//   const hasThumbs = images.length > 1;
//   const activeImage = hoveredImage || images[imgIndex];

//   return (
//     <section className="relative min-h-screen bg-bone pb-20 sm:pb-12">
//       <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-stone/5 via-amber-50/30 to-transparent" />

//       <div className="relative mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pt-8">
//         <div className="flex items-center justify-between gap-4 border-b border-line/60 pb-3.5">
//           <nav className="flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-wide text-stone">
//             <Link
//               href={`${base}?page=products`}
//               className="hover:text-ink transition-colors"
//             >
//               Home
//             </Link>
//             {product.category && (
//               <>
//                 <span className="text-line">/</span>
//                 <Link
//                   href={`${base}?page=collection&category=${slugifyCategoryParam(
//                     product.category
//                   )}`}
//                   className="hover:text-ink transition-colors capitalize"
//                 >
//                   {formatQueryValue(product.category)}
//                 </Link>
//               </>
//             )}
//             {product.subcategory && (
//               <>
//                 <span className="text-line">/</span>
//                 <Link
//                   href={`${base}?page=collection&category=${slugifyCategoryParam(
//                     product.category || ""
//                   )}&subcategory=${slugifyCategoryParam(product.subcategory)}`}
//                   className="hover:text-ink transition-colors capitalize"
//                 >
//                   {formatQueryValue(product.subcategory)}
//                 </Link>
//               </>
//             )}
//             <span className="text-line">/</span>
//             <span className="truncate max-w-[200px] sm:max-w-md text-ink font-semibold">
//               {product.name}
//             </span>
//           </nav>

//           <button
//             onClick={handleShare}
//             className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-3 py-1 text-[11px] font-medium text-ink shadow-2xs transition hover:border-ink hover:bg-white cursor-pointer"
//           >
//             {copied ? (
//               <>
//                 <Check className="h-3.5 w-3.5 text-emerald-600" />
//                 <span className="text-emerald-700">Link copied</span>
//               </>
//             ) : (
//               <>
//                 <Share2 className="h-3.5 w-3.5 text-stone" />
//                 <span className="hidden sm:inline">Share</span>
//               </>
//             )}
//           </button>
//         </div>

//         <div className="mt-6 lg:mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10 items-start">
//           <div className="lg:col-span-6 xl:col-span-5 lg:sticky lg:top-20 min-w-0">
//             <div className="flex flex-col-reverse sm:flex-row gap-3 items-start">
//               {hasThumbs && (
//                 <div className="no-scrollbar flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:w-[64px] lg:w-[70px] shrink-0 sm:max-h-[520px] py-0.5">
//                   {images.map((src: string, i: number) => (
//                     <button
//                       key={i}
//                       onMouseEnter={() => setImgIndex(i)}
//                       onClick={() => setImgIndex(i)}
//                       className={`group relative aspect-square w-14 sm:w-full shrink-0 overflow-hidden rounded-xl border transition-all duration-200 cursor-pointer bg-white ${
//                         imgIndex === i
//                           ? "border-ink ring-2 ring-ink/15 shadow-sm"
//                           : "border-line/80 opacity-65 hover:opacity-100 hover:border-ink/50"
//                       }`}
//                       aria-label={`View image ${i + 1}`}
//                     >
//                       <img
//   src={src}
//   alt={`${product.name} - Image ${i + 1}`}
//   loading="lazy"
//   draggable={false}
//   className="h-full w-full object-cover object-center p-0"
// />
//                     </button>
//                   ))}
//                 </div>
//               )}

//               <div
//                 ref={mainImgRef}
//                 onMouseEnter={() => setIsZooming(true)}
//                 onMouseLeave={() => {
//                   setIsZooming(false);
//                   setHoveredImage(null);
//                 }}
//                 onMouseMove={handleMouseMove}
//                 onClick={() => {
//                   if (images.length > 0) {
//                     setZoom(1);
//                     setLightbox(true);
//                   }
//                 }}
//                 className="group relative aspect-square w-full max-w-[520px] mx-auto cursor-zoom-in overflow-hidden rounded-2xl border border-line/70 bg-white shadow-sm"
//               >
//                 {activeImage ? (
//                   <img
//                     src={activeImage}
//                     alt={product.name}
//                     draggable={false}
//                    className={`absolute inset-0 h-full w-full object-cover object-center p-0 transition-transform duration-300 ease-out ${
//   !inStock || isMaxStockReached
//     ? "opacity-60 grayscale-[25%]"
//     : ""
// }`}
//                     style={
//                       isZooming
//                         ? {
//                             transform: "scale(1.85)",
//                             transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
//                           }
//                         : {}
//                     }
//                   />
//                 ) : (
//                   <div className="flex h-full w-full items-center justify-center text-stone">
//                     <ShoppingBag className="h-16 w-16" strokeWidth={1} />
//                   </div>
//                 )}

//                 <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex flex-col gap-1.5">
//                   {hasSale && inStock && !isMaxStockReached && (
//                     <span className="rounded-md bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
//                       −{salePercent}% OFF
//                     </span>
//                   )}
//                   {!inStock && (
//                     <span className="rounded-md bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
//                       Sold Out
//                     </span>
//                   )}
//                   {isMaxStockReached && (
//                     <span className="rounded-md bg-amber-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
//                       Max in Bag
//                     </span>
//                   )}
//                 </div>

//                 {hasThumbs && (
//                   <span className="pointer-events-none absolute right-3.5 top-3.5 z-10 rounded-full border border-black/5 bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-2xs backdrop-blur-md">
//                     {imgIndex + 1} / {images.length}
//                   </span>
//                 )}

//                 <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-10 flex items-center gap-1.5 rounded-full border border-black/5 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-ink opacity-0 shadow-sm backdrop-blur-md transition duration-200 group-hover:opacity-100">
//                   <ZoomIn className="h-3.5 w-3.5 text-stone" />
//                   <span>Hover to zoom · Click for fullscreen</span>
//                 </div>

//                 {hasThumbs && (
//                   <>
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setImgIndex(
//                           (i) => (i - 1 + images.length) % images.length
//                         );
//                       }}
//                       className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-ink opacity-0 shadow-md backdrop-blur-md transition hover:bg-white group-hover:opacity-100 cursor-pointer"
//                       aria-label="Previous image"
//                     >
//                       <ChevronLeft className="h-4 w-4" />
//                     </button>
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setImgIndex((i) => (i + 1) % images.length);
//                       }}
//                       className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-ink opacity-0 shadow-md backdrop-blur-md transition hover:bg-white group-hover:opacity-100 cursor-pointer"
//                       aria-label="Next image"
//                     >
//                       <ChevronRight className="h-4 w-4" />
//                     </button>
//                   </>
//                 )}
//               </div>
//             </div>
//           </div>

//           <div className="lg:col-span-6 xl:col-span-4 flex flex-col">
//             <div className="flex flex-wrap items-center gap-2">
//               {product.brand && (
//                 <span className="rounded-md bg-bone-2 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
//                   {product.brand}
//                 </span>
//               )}
//               <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
//                 {product.category || "Atelier Collection"}
//               </span>
//               {product.subcategory && (
//                 <>
//                   <span className="text-stone/50">·</span>
//                   <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
//                     {product.subcategory}
//                   </span>
//                 </>
//               )}
//             </div>

//             <h1 className="mt-2 font-display text-[24px] sm:text-[28px] font-medium leading-[1.18] tracking-[-0.015em] text-ink">
//               {product.name}
//             </h1>

//             {effectiveReviewCount > 0 && effectiveRating > 0 && (
//               <div className="mt-2.5 flex items-center gap-2.5">
//                 <div className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 border border-amber-200/70">
//                   <span className="text-[12px] font-bold text-amber-900">
//                     {effectiveRating.toFixed(1)}
//                   </span>
//                   <div className="flex items-center gap-0.5">
//                     {[1, 2, 3, 4, 5].map((n) => (
//                       <Star
//                         key={n}
//                         className={`h-3 w-3 ${
//                           n <= Math.round(effectiveRating)
//                             ? "fill-amber-400 text-amber-400"
//                             : "fill-amber-200/40 text-amber-300"
//                         }`}
//                       />
//                     ))}
//                   </div>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() =>
//                     reviewsRef.current?.scrollIntoView({ behavior: "smooth" })
//                   }
//                   className="text-[12px] font-medium text-graphite underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink transition cursor-pointer"
//                 >
//                   {effectiveReviewCount}{" "}
//                   {effectiveReviewCount === 1
//                     ? "verified review"
//                     : "verified reviews"}
//                 </button>
//               </div>
//             )}

//             <div className="mt-4 xl:hidden rounded-xl border border-line/80 bg-white p-4">
//               <div className="flex flex-wrap items-baseline gap-2.5">
//                 <span className="font-display text-[28px] font-semibold leading-none text-ink">
//                   {formatMoney(displayPrice)}
//                 </span>
//                 {hasSale && originalPrice > 0 && (
//                   <>
//                     <span className="text-[14px] text-stone line-through">
//                       {formatMoney(originalPrice)}
//                     </span>
//                     <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
//                       Save {formatMoney(savingsAmount)} ({salePercent}%)
//                     </span>
//                   </>
//                 )}
//               </div>
//               <p className="mt-1 text-[11px] text-stone">
//                 Inclusive of all taxes · Free shipping on orders over ₹2,999
//               </p>
//             </div>

//             {activeStoreDiscount?.code && (
//               <div className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-accent/40 bg-accent/[0.04] px-3.5 py-2.5">
//                 <div className="flex items-center gap-2">
//                   <Tag className="h-4 w-4 text-accent shrink-0" />
//                   <div>
//                     <p className="text-[12px] font-semibold text-ink">
//                       Extra savings available
//                     </p>
//                     <p className="text-[11px] text-graphite">
//                       Apply code at checkout
//                     </p>
//                   </div>
//                 </div>
//                 <span className="rounded-md bg-white px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-accent border border-accent/20 shadow-2xs">
//                   {activeStoreDiscount.code}
//                 </span>
//               </div>
//             )}

//             <hr className="my-5 border-line/80" />

//             <ProductVariantSelector
//               product={product}
//               variants={variants}
//               optionKeys={optionKeys}
//               optionValues={optionValues}
//               selectedOptions={selectedOptions}
//               hoveredColor={hoveredColor}
//               optionError={optionError}
//               displayPrice={displayPrice}
//               hasSizeGuide={Boolean(activeSizeGuide)}
//               onOpenSizeGuide={() => setShowSizeGuide(true)}
//               onSelectOption={handleOptionClick}
//               onHoverColorChange={(color, previewImg) => {
//                 setHoveredColor(color);
//                 setHoveredImage(previewImg);
//               }}
//               getOptionStock={getOptionStock}
//               isOptionOutOfStock={isOptionOutOfStock}
//               findBestVariantForValue={findBestVariantForValue}
//             />

//             {product.description && (
//               <div className="mt-6">
//                 <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
//                   About this Product
//                 </h3>
//                 <p className="mt-2 text-[13.5px] leading-[1.65] text-graphite">
//                   {product.description}
//                 </p>
//               </div>
//             )}

//             {attributeSections.length > 0 && (
//               <div className="mt-7 rounded-2xl border border-line/80 bg-white p-4 sm:p-5 shadow-2xs">
//                 <div className="flex items-center justify-between pb-3 border-b border-line/70">
//                   <h3 className="text-[14px] font-bold tracking-tight text-ink">
//                     Product Specifications
//                   </h3>
//                   <button
//                     onClick={() => openSpecsDrawer()}
//                     className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
//                   >
//                     View full table
//                   </button>
//                 </div>

//                 <div className="divide-y divide-line/70">
//                   {attributeSections.map((section) => (
//                     <div key={section.id} className="py-3 last:pb-0">
//                       <button
//                         onClick={() =>
//                           setOpenAcc(openAcc === section.id ? null : section.id)
//                         }
//                         className="flex w-full items-center justify-between text-left cursor-pointer group"
//                       >
//                         <span className="text-[13px] font-bold text-ink group-hover:text-accent transition-colors">
//                           {section.heading}
//                         </span>
//                         <ChevronDown
//                           className={`h-4 w-4 text-stone transition-transform duration-200 ${
//                             openAcc === section.id
//                               ? "rotate-180 text-ink"
//                               : ""
//                           }`}
//                         />
//                       </button>

//                       {openAcc === section.id && (
//                         <dl className="mt-2.5 space-y-1.5">
//                           {section.rows.map((row, idx) => (
//                             <div
//                               key={idx}
//                               className="grid grid-cols-[120px_1fr] sm:grid-cols-[150px_1fr] gap-2 rounded-lg bg-bone/60 px-2.5 py-1.5 text-[12.5px]"
//                             >
//                               <dt className="font-medium text-stone">
//                                 {row.label}
//                               </dt>
//                               <dd className="font-medium text-ink">
//                                 {row.value}
//                               </dd>
//                             </div>
//                           ))}
//                         </dl>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>

//           <div
//             ref={buyRef}
//             className="lg:col-span-12 xl:col-span-3 xl:sticky xl:top-32 self-start"
//           >
//             <div className="rounded-2xl border border-line bg-white p-5 sm:p-6 shadow-sm">
//               <div className="hidden xl:block pb-4 border-b border-line/70">
//                 <div className="flex flex-wrap items-baseline gap-2">
//                   <span className="font-display text-[30px] font-semibold leading-none text-ink">
//                     {formatMoney(displayPrice)}
//                   </span>
//                   {hasSale && originalPrice > 0 && (
//                     <span className="text-[14px] text-stone line-through">
//                       {formatMoney(originalPrice)}
//                     </span>
//                   )}
//                 </div>

//                 {hasSale && savingsAmount > 0 && (
//                   <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
//                     <Sparkles className="h-3 w-3 shrink-0" />
//                     <span>
//                       You save {formatMoney(savingsAmount)}
//                       {salePercent > 0 ? ` (${salePercent}% off)` : ""}
//                     </span>
//                   </p>
//                 )}

//                 <p className="mt-1.5 text-[11px] text-stone">
//                   Inclusive of all taxes
//                 </p>
//               </div>

//               {variantLabel && (
//                 <div className="mt-0 xl:mt-4 flex items-center justify-between rounded-xl border border-line/60 bg-bone px-3.5 py-2 text-[12px]">
//                   <span className="text-stone">Selected</span>
//                   <span className="font-semibold text-ink">{variantLabel}</span>
//                 </div>
//               )}

//               <div className="mt-4 space-y-2">
//                 <div className="flex items-center gap-2 text-[13px] font-semibold">
//                   {!inStock ? (
//                     <span className="flex items-center gap-1.5 text-red-600">
//                       <span className="h-2 w-2 rounded-full bg-red-500" />
//                       Currently Out of Stock
//                     </span>
//                   ) : isMaxStockReached ? (
//                     <span className="flex items-center gap-1.5 text-amber-600">
//                       <AlertTriangle className="h-4 w-4 shrink-0" />
//                       Max stock in bag ({cartQty})
//                     </span>
//                   ) : (
//                     <span className="flex items-center gap-1.5 text-emerald-700">
//                       <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//                       In Stock {cartQty > 0 ? `(${cartQty} in bag)` : ""}
//                     </span>
//                   )}
//                 </div>

//                 {low && (
//                   <p className="rounded-lg border border-amber-200/70 bg-amber-50 px-3 py-1.5 text-[12px] font-medium text-amber-800">
//                     Hurry — only {remainingStock} left in stock
//                   </p>
//                 )}
//               </div>

//               <div className="mt-5 space-y-3">
//                 <div className="flex items-center justify-between rounded-xl border border-line bg-bone/50 px-3.5 py-1.5">
//                   <span className="text-[12px] font-semibold text-graphite">
//                     Quantity
//                   </span>
//                   <div className="flex items-center gap-1">
//                     <button
//                       type="button"
//                       onClick={() => setQty(Math.max(1, qty - 1))}
//                       disabled={qty <= 1 || !inStock || isMaxStockReached}
//                       aria-label="Decrease quantity"
//                       className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink transition hover:bg-ink hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-ink cursor-pointer"
//                     >
//                       <Minus className="h-3.5 w-3.5" />
//                     </button>
//                     <span className="w-9 text-center text-[14px] font-bold text-ink">
//                       {isMaxStockReached ? 0 : qty}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={() => setQty(Math.min(remainingStock, qty + 1))}
//                       disabled={
//                         qty >= remainingStock || !inStock || isMaxStockReached
//                       }
//                       aria-label="Increase quantity"
//                       className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink transition hover:bg-ink hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-ink cursor-pointer"
//                     >
//                       <Plus className="h-3.5 w-3.5" />
//                     </button>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={addToBag}
//                   disabled={!inStock || isMaxStockReached}
//                   className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-ink px-5 text-[12px] font-bold uppercase tracking-[0.14em] text-white shadow-md transition-all hover:bg-ink/90 hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
//                 >
//                   {!isMaxStockReached && inStock && (
//                     <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
//                   )}
//                   <ShoppingBag className="relative h-4 w-4" />
//                   <span className="relative">
//                     {!inStock
//                       ? "Sold Out"
//                       : isMaxStockReached
//                         ? "Maximum Added"
//                         : `Add to Bag · ${formatMoney(displayPrice * qty)}`}
//                   </span>
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => wish.toggle(String(product.id))}
//                   className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-all cursor-pointer ${
//                     wish.has(String(product.id))
//                       ? "border-accent bg-accent/10 text-accent"
//                       : "border-line bg-white text-ink hover:border-ink"
//                   }`}
//                 >
//                   <Heart
//                     className={`h-4 w-4 ${
//                       wish.has(String(product.id)) ? "fill-current" : ""
//                     }`}
//                   />
//                   <span>
//                     {wish.has(String(product.id))
//                       ? "Saved to Wishlist"
//                       : "Add to Wishlist"}
//                   </span>
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div ref={reviewsRef}>
//           <ProductReviewsSection
//             slug={resolvedSlug}
//             productId={String(product.id)}
//             productName={product.name}
//           />
//         </div>

//         {related.length > 0 && (
//           <div
//             ref={relRef}
//             className="mt-16 sm:mt-20 border-t border-line pt-12 sm:pt-14"
//           >
//             <div className="flex items-end justify-between">
//               <div>
//                 <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-stone">
//                   Complete The Look
//                 </p>
//                 <h2 className="mt-1.5 font-display text-[22px] sm:text-[26px] font-medium text-ink">
//                   You May Also Like
//                 </h2>
//               </div>
//               <Link
//                 href={`${base}?page=products`}
//                 className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink underline-offset-4 hover:text-accent hover:underline"
//               >
//                 Shop All →
//               </Link>
//             </div>
//             <div className="mt-6 sm:mt-8 grid gap-x-4 gap-y-8 grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
//               {related.slice(0, 4).map((p, i) => (
//                 <ProductCard
//                   key={p.id}
//                   product={p}
//                   base={base}
//                   index={i}
//                   stock={
//                     explicitStockMap[String(p.id)] ??
//                     (p as any).stock ??
//                     p.inventory
//                   }
//                   discounts={discounts.filter(
//                     (d: any) => d.appliesTo && d.appliesTo !== "order"
//                   )}
//                 />
//               ))}
//             </div>
//           </div>
//         )}
//       </div>

//       {showStickyBar && (
//         <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.06)] xl:hidden">
//           <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
//             <div className="min-w-0">
//               <p className="truncate text-[12px] font-semibold text-ink">
//                 {product.name}
//               </p>
//               <div className="flex items-baseline gap-1.5">
//                 <span className="text-[15px] font-bold text-ink">
//                   {formatMoney(displayPrice)}
//                 </span>
//                 {hasSale && (
//                   <span className="text-[11px] text-stone line-through">
//                     {formatMoney(originalPrice)}
//                   </span>
//                 )}
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={addToBag}
//               disabled={!inStock || isMaxStockReached}
//               className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-sm disabled:opacity-40 cursor-pointer"
//             >
//               <ShoppingBag className="h-3.5 w-3.5" />
//               <span>
//                 {!inStock
//                   ? "Sold Out"
//                   : isMaxStockReached
//                     ? "Max Added"
//                     : "Add to Bag"}
//               </span>
//             </button>
//           </div>
//         </div>
//       )}

//       {lightbox && images.length > 0 && (
//         <div
//           className="fixed inset-0 z-[200] flex flex-col bg-ink/95 backdrop-blur-md animate-in fade-in duration-200"
//           onClick={() => {
//             setLightbox(false);
//             setZoom(1);
//           }}
//         >
//           <div
//             className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
//               {imgIndex + 1} / {images.length}
//             </span>
//             <div className="flex items-center gap-2">
//               <div className="hidden items-center gap-1 rounded-full bg-white/10 p-1 backdrop-blur sm:flex">
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setZoom((z) => Math.max(1, z - 0.5));
//                   }}
//                   disabled={zoom <= 1}
//                   className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30 cursor-pointer"
//                 >
//                   <ZoomOut className="h-3.5 w-3.5" />
//                 </button>
//                 <span className="min-w-[42px] text-center text-[11px] font-semibold text-white">
//                   {Math.round(zoom * 100)}%
//                 </span>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setZoom((z) => Math.min(4, z + 0.5));
//                   }}
//                   disabled={zoom >= 4}
//                   className="flex h-7 w-7 items-center justify-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30 cursor-pointer"
//                 >
//                   <ZoomIn className="h-3.5 w-3.5" />
//                 </button>
//               </div>
//               <button
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   setLightbox(false);
//                   setZoom(1);
//                 }}
//                 className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-red-500 cursor-pointer"
//               >
//                 <X className="h-4 w-4" />
//               </button>
//             </div>
//           </div>
//           <div
//             className="relative flex flex-1 items-center justify-center overflow-hidden p-4"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {images.length > 1 && (
//               <button
//                 onClick={() => {
//                   setImgIndex((i) => (i - 1 + images.length) % images.length);
//                   setZoom(1);
//                 }}
//                 className="absolute left-2 sm:left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-ink cursor-pointer"
//               >
//                 <ChevronLeft className="h-5 w-5" />
//               </button>
//             )}
//             <img
//               src={images[imgIndex]}
//               alt={product.name}
//               className="max-h-full max-w-full select-none object-contain transition-transform duration-200"
//               style={{ transform: `scale(${zoom})` }}
//               draggable={false}
//             />
//             {images.length > 1 && (
//               <button
//                 onClick={() => {
//                   setImgIndex((i) => (i + 1) % images.length);
//                   setZoom(1);
//                 }}
//                 className="absolute right-2 sm:right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-ink cursor-pointer"
//               >
//                 <ChevronRight className="h-5 w-5" />
//               </button>
//             )}
//           </div>
//           {images.length > 1 && (
//             <div
//               className="border-t border-white/10 px-4 py-3"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="no-scrollbar mx-auto flex max-w-3xl items-center justify-center gap-2 overflow-x-auto">
//                 {images.map((src: string, i: number) => (
//                   <button
//                     key={i}
//                     onClick={() => {
//                       setImgIndex(i);
//                       setZoom(1);
//                     }}
//                     className={`relative aspect-square h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer ${
//                       imgIndex === i
//                         ? "border-amber-400 scale-105"
//                         : "border-white/20 opacity-60 hover:opacity-100"
//                     }`}
//                   >
//                     <img
//                       src={src}
//                       alt=""
//                       className="h-full w-full object-contain p-1"
//                     />
//                   </button>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>
//       )}

//       {showSpecsModal && (
//         <div
//           className={`fixed inset-0 z-[210] flex items-end sm:items-stretch sm:justify-end transition-colors duration-300 ${
//             drawerEntered ? "bg-black/50 backdrop-blur-[2px]" : "bg-black/0"
//           }`}
//           onClick={closeSpecsDrawer}
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className={`relative flex w-full sm:max-w-[560px] h-[88vh] sm:h-full flex-col rounded-t-3xl sm:rounded-none bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
//               drawerEntered
//                 ? "translate-y-0 sm:translate-x-0"
//                 : "translate-y-full sm:translate-y-0 sm:translate-x-full"
//             }`}
//           >
//             <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
//               <span className="h-1.5 w-11 rounded-full bg-gray-200" />
//             </div>

//             <div className="sticky top-0 z-20 border-b border-gray-200 bg-white px-5 pt-3.5 pb-4 sm:px-7 sm:pt-6">
//               <div className="flex items-start justify-between gap-4">
//                 <div>
//                   <h3 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-gray-950">
//                     Product specifications
//                   </h3>
//                   <p className="mt-0.5 text-[12px] text-gray-500 line-clamp-1">
//                     {product.name}
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={closeSpecsDrawer}
//                   aria-label="Close specifications"
//                   className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-600 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white cursor-pointer"
//                 >
//                   <X className="h-4 w-4" />
//                 </button>
//               </div>

//               <div className="no-scrollbar mt-4 flex flex-wrap gap-2">
//                 {attributeSections.map((sec) => {
//                   const isActive = activeSpecTab === sec.id;
//                   return (
//                     <button
//                       key={sec.id}
//                       ref={(el) => {
//                         tabBtnRefs.current[sec.id] = el;
//                       }}
//                       type="button"
//                       onClick={() => scrollToSpecSection(sec.id, true)}
//                       className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] transition-all duration-200 cursor-pointer ${
//                         isActive
//                           ? "border-2 border-[#007185] bg-[#edfdff] font-bold text-[#007185] shadow-2xs"
//                           : "border border-gray-300 bg-white font-medium text-gray-700 hover:border-gray-500 hover:bg-gray-50"
//                       }`}
//                     >
//                       <span>{sec.heading}</span>
//                       <span
//                         className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold ${
//                           isActive
//                             ? "bg-[#007185]/15 text-[#007185]"
//                             : "bg-gray-100 text-gray-500"
//                         }`}
//                       >
//                         {sec.rows.length}
//                       </span>
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>

//             <div
//               ref={specsScrollRef}
//               onScroll={handleSpecsScroll}
//               className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 space-y-8 scroll-smooth"
//             >
//               {attributeSections.map((section) => {
//                 const isHighlighted = activeSpecTab === section.id;
//                 return (
//                   <div
//                     key={section.id}
//                     ref={(el) => {
//                       sectionRefs.current[section.id] = el;
//                     }}
//                     className="scroll-mt-4"
//                   >
//                     <div
//                       className={`mb-3 flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-colors duration-200 ${
//                         isHighlighted
//                           ? "bg-[#f0f8fa] border-l-4 border-[#007185]"
//                           : "bg-gray-50 border-l-4 border-gray-300"
//                       }`}
//                     >
//                       <div>
//                         <h4 className="text-[17px] font-bold tracking-tight text-gray-950">
//                           {section.heading}
//                         </h4>
//                         {section.subheading && (
//                           <p className="text-[11.5px] text-gray-500">
//                             {section.subheading}
//                           </p>
//                         )}
//                       </div>
//                       <span className="text-[11px] font-semibold text-gray-400">
//                         {section.rows.length} specs
//                       </span>
//                     </div>

//                     <dl className="divide-y divide-gray-200/80 border-t border-b border-gray-200/80">
//                       {section.rows.map((row, idx) => (
//                         <div
//                           key={idx}
//                           className="grid grid-cols-[135px_1fr] sm:grid-cols-[185px_1fr] gap-4 px-2 py-3 transition-colors hover:bg-gray-50/80"
//                         >
//                           <dt className="text-[13px] font-semibold text-gray-500 leading-snug">
//                             {row.label}
//                           </dt>
//                           <dd className="text-[13.5px] font-medium text-gray-900 leading-snug">
//                             {row.value}
//                           </dd>
//                         </div>
//                       ))}
//                     </dl>
//                   </div>
//                 );
//               })}

//               <div className="pt-4 pb-8 text-center">
//                 <p className="text-[11px] text-gray-400">
//                   Specifications are provided by the manufacturer. Actual
//                   product may vary slightly.
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {showSizeGuide && activeSizeGuide && (
//         <div
//           className="fixed inset-0 z-[220] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
//           onClick={() => setShowSizeGuide(false)}
//         >
//           <div
//             className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
//               <h3 className="text-[16px] font-bold text-ink">Size Guide</h3>
//               <button
//                 type="button"
//                 onClick={() => setShowSizeGuide(false)}
//                 className="flex h-8 w-8 items-center justify-center rounded-full bg-bone text-stone transition hover:bg-ink hover:text-white cursor-pointer"
//               >
//                 <X className="h-4 w-4" />
//               </button>
//             </div>

//             <div className="overflow-y-auto p-5">
//               {activeSizeGuide.imageUrl ? (
//                 <img
//                   src={activeSizeGuide.imageUrl}
//                   alt="Size guide"
//                   className="mx-auto max-h-[60vh] w-auto rounded-lg object-contain"
//                 />
//               ) : (
//                 <p className="text-center text-[13px] text-stone">
//                   No size chart available.
//                 </p>
//               )}
//               {activeSizeGuide.fitNote && (
//                 <p className="mt-4 rounded-lg bg-bone px-3.5 py-2.5 text-[12.5px] leading-relaxed text-graphite">
//                   <span className="font-semibold text-ink">Fit note:</span>{" "}
//                   {activeSizeGuide.fitNote}
//                 </p>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </section>
//   );
// }

// export default AtelierProductPage;