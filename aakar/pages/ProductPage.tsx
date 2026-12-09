// src/templates/fashion/aakar/pages/ProductPage.tsx

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ProductReviewsSection from "../sections/ProductReviewsSection";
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
  Rotate3d,
  Maximize2,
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

export function AakarProductPage({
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

  // Interactive 3D Stage State
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [is3DActive, setIs3DActive] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const didSwipe = useRef(false);

  // Lightbox Zoom + Pan + Scroller State
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDraggingPan, setIsDraggingPan] = useState(false);
  const [copied, setCopied] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);
  const relRef = useReveal<HTMLDivElement>(0.05);

  const lbScrollRef = useRef<HTMLDivElement>(null);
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

  const resetLightboxView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDraggingPan(false);
    lbMouseDrag.current.active = false;
    if (lbScrollRef.current) {
      lbScrollRef.current.scrollLeft = 0;
      lbScrollRef.current.scrollTop = 0;
    }
  }, []);

  const openLightbox = useCallback(() => {
    resetLightboxView();
    setLightbox(true);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
      document.documentElement.setAttribute("data-aakar-lightbox", "open");
    }
  }, [resetLightboxView]);

  const closeLightbox = useCallback(() => {
    setLightbox(false);
    resetLightboxView();
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
      document.documentElement.removeAttribute("data-aakar-lightbox");
    }
  }, [resetLightboxView]);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = "";
        document.documentElement.removeAttribute("data-aakar-lightbox");
      }
    };
  }, []);

  const applyZoom = useCallback((nextZoom: number) => {
    const clamped = Math.max(1, Math.min(3, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    if (clamped <= 1) {
      setPan({ x: 0, y: 0 });
      if (lbScrollRef.current) {
        lbScrollRef.current.scrollLeft = 0;
        lbScrollRef.current.scrollTop = 0;
      }
    }
  }, []);

  const goToLightboxImage = useCallback(
    (nextIdx: number) => {
      if (images.length === 0) return;
      const wrapped = ((nextIdx % images.length) + images.length) % images.length;
      setImgIndex(wrapped);
      resetLightboxView();
    },
    [images.length, setImgIndex, resetLightboxView]
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft" && images.length > 1) {
        goToLightboxImage(imgIndex - 1);
      } else if (e.key === "ArrowRight" && images.length > 1) {
        goToLightboxImage(imgIndex + 1);
      } else if (e.key === "+" || e.key === "=") {
        applyZoom(zoom + 0.5);
      } else if (e.key === "-") {
        applyZoom(zoom - 0.5);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox, images.length, imgIndex, zoom, closeLightbox, goToLightboxImage, applyZoom]);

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
        body="This piece may have sold out or been moved to the Aakar archive."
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

  const handle3DMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = (nx - 0.5) * 18;
    const rx = (0.5 - ny) * 18;
    setTilt({
      rx,
      ry,
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
    });
  };

  const handle3DMouseLeave = () => {
    setIs3DActive(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
    setHoveredImage(null);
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

  // Mobile & Desktop Lightbox Touch Handlers (prevents accidental image switch while zoomed/panning)
  const handleLightboxTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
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
  };

  const handleLightboxTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.targetTouches.length !== 1 || !lbTouchRef.current) return;
    const t = e.targetTouches[0];
    const totalDx = t.clientX - lbTouchRef.current.startX;
    const totalDy = t.clientY - lbTouchRef.current.startY;
    if (Math.abs(totalDx) > 8 || Math.abs(totalDy) > 8) {
      lbTouchRef.current.moved = true;
    }
    lbTouchRef.current.lastX = t.clientX;
    lbTouchRef.current.lastY = t.clientY;

    if (zoom > 1) {
      setIsDraggingPan(true);
      setPan({
        x: lbTouchRef.current.panX + totalDx,
        y: lbTouchRef.current.panY + totalDy,
      });
    }
  };

  const handleLightboxTouchEnd = () => {
    const touchData = lbTouchRef.current;
    lbTouchRef.current = null;
    setIsDraggingPan(false);

    if (!touchData) return;
    if (zoom <= 1 && images.length > 1) {
      const deltaX = touchData.startX - touchData.lastX;
      const deltaY = touchData.startY - touchData.lastY;
      if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.35) {
        goToLightboxImage(deltaX > 0 ? imgIndex + 1 : imgIndex - 1);
      }
    }
  };

  const hasThumbs = images.length > 1;
  const activeImage = hoveredImage || images[imgIndex];
  const isWishlisted = wish.has(String(product.id));

  return (
    <section className="relative min-h-screen bg-[#FAF7F2] pb-24 text-[#0D2842] sm:pb-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{
          background:
            "radial-gradient(circle at 12% 10%, rgba(243, 156, 0, 0.14), transparent 46%), radial-gradient(circle at 86% 12%, rgba(0, 158, 176, 0.11), transparent 45%), linear-gradient(180deg, rgba(253, 226, 200, 0.45) 0%, transparent 100%)",
        }}
      />

      <div className="relative mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/80 pb-3.5">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wide text-stone">
            <Link
              href={`${base}?page=products`}
              className="transition-colors hover:text-[#0D2842]"
            >
              Home
            </Link>
            {product.category && (
              <>
                <span className="text-stone-300">/</span>
                <Link
                  href={`${base}?page=collection&category=${slugifyCategoryParam(
                    product.category
                  )}`}
                  className="capitalize transition-colors hover:text-[#0D2842]"
                >
                  {formatQueryValue(product.category)}
                </Link>
              </>
            )}
            {product.subcategory && (
              <>
                <span className="text-stone-300">/</span>
                <Link
                  href={`${base}?page=collection&category=${slugifyCategoryParam(
                    product.category || ""
                  )}&subcategory=${slugifyCategoryParam(product.subcategory)}`}
                  className="capitalize transition-colors hover:text-[#0D2842]"
                >
                  {formatQueryValue(product.subcategory)}
                </Link>
              </>
            )}
            <span className="text-stone-300">/</span>
            <span className="max-w-[200px] truncate font-bold text-[#0D2842] sm:max-w-md">
              {product.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-200 bg-white/90 px-3.5 py-1.5 text-[11px] font-bold text-[#0D2842] shadow-2xs transition hover:border-[#0D2842] hover:bg-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#C87D4B]" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:mt-8 lg:grid-cols-12 lg:gap-8 xl:gap-10">
          <div className="min-w-0 lg:sticky lg:top-20 lg:col-span-6 xl:col-span-5">
            <div className="flex flex-col-reverse items-start gap-3 sm:flex-row">
              {hasThumbs && (
                <div className="flex shrink-0 flex-wrap justify-center gap-2.5 py-0.5 sm:max-h-[520px] sm:w-[66px] sm:flex-col sm:justify-start lg:w-[72px]">
                  {images.map((src: string, i: number) => (
                    <button
                      key={i}
                      type="button"
                      onMouseEnter={() => setImgIndex(i)}
                      onClick={() => setImgIndex(i)}
                      aria-label={`View image ${i + 1}`}
                      className={`group relative aspect-square w-14 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 bg-white transition-all duration-200 sm:w-full ${
                        imgIndex === i
                          ? "border-[#F39C00] ring-2 ring-[#F39C00]/25 shadow-sm"
                          : "border-stone-200/80 opacity-65 hover:border-[#0D2842]/40 hover:opacity-100"
                      }`}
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
                ref={stageRef}
                onMouseEnter={() => setIs3DActive(true)}
                onMouseMove={handle3DMouseMove}
                onMouseLeave={handle3DMouseLeave}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onClick={() => {
                  if (didSwipe.current) {
                    didSwipe.current = false;
                    return;
                  }
                  if (images.length > 0) {
                    openLightbox();
                  }
                }}
                style={{ perspective: "1050px" }}
                className="group relative mx-auto aspect-square w-full max-w-[520px] touch-pan-y cursor-zoom-in rounded-[28px]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1.5 rounded-[30px] opacity-60 blur-md transition-opacity duration-500 group-hover:opacity-90"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(243,156,0,0.28), rgba(242,139,156,0.22), rgba(0,158,176,0.24))",
                  }}
                />

                <div
                  style={{
                    transform: is3DActive
                      ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
                          2
                        )}deg) translateZ(12px) scale(1.02)`
                      : "rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)",
                    transformStyle: "preserve-3d",
                  }}
                  className="relative h-full w-full overflow-hidden rounded-[26px] border-2 border-white bg-white shadow-[0_22px_50px_-18px_rgba(13,40,66,0.25)] transition-transform duration-300 ease-out"
                >
                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt={product.name}
                      draggable={false}
                      className={`h-full w-full object-cover object-center transition-transform duration-500 ${
                        !inStock || isMaxStockReached
                          ? "opacity-60 grayscale-[25%]"
                          : ""
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-stone">
                      <ShoppingBag className="h-16 w-16" strokeWidth={1} />
                    </div>
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: is3DActive ? 0.48 : 0,
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.8) 0%, rgba(253,226,200,0.2) 42%, transparent 72%)`,
                    }}
                  />

                  <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex flex-col gap-1.5">
                    {hasSale && inStock && !isMaxStockReached && (
                      <span className="rounded-full bg-[#F39C00] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#0D2842] shadow-sm">
                        −{salePercent}% OFF
                      </span>
                    )}
                    {!inStock && (
                      <span className="rounded-full bg-[#0D2842] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-sm">
                        Sold Out
                      </span>
                    )}
                    {isMaxStockReached && (
                      <span className="rounded-full bg-amber-600 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-sm">
                        Max in Bag
                      </span>
                    )}
                  </div>

                  {hasThumbs && (
                    <span className="pointer-events-none absolute right-3.5 top-3.5 z-10 rounded-full border border-black/5 bg-white/90 px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#0D2842] shadow-2xs backdrop-blur-md">
                      {imgIndex + 1} / {images.length}
                    </span>
                  )}

                  <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 z-10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0D2842]/80 px-3 py-1 text-[10.5px] font-semibold text-white shadow-sm backdrop-blur-md">
                      <Rotate3d className="h-3.5 w-3.5 text-[#F39C00]" />
                      <span>Click for full mode</span>
                    </span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#0D2842] shadow-sm">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {hasThumbs && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setImgIndex(
                            (i) => (i - 1 + images.length) % images.length
                          );
                        }}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#0D2842] opacity-0 shadow-md backdrop-blur-md transition hover:bg-[#0D2842] hover:text-white group-hover:opacity-100 sm:flex"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setImgIndex((i) => (i + 1) % images.length);
                        }}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#0D2842] opacity-0 shadow-md backdrop-blur-md transition hover:bg-[#0D2842] hover:text-white group-hover:opacity-100 sm:flex"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:col-span-6 xl:col-span-4">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <span className="rounded-full bg-[#FDE2C8] px-2.5 py-0.5 text-[10.5px] font-black uppercase tracking-[0.14em] text-[#0D2842]">
                  {product.brand}
                </span>
              )}
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C87D4B]">
                {product.category || "Aakar Edit"}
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

            <h1 className="mt-2 font-display text-[26px] font-black italic uppercase leading-[1.12] tracking-tight text-[#0D2842] sm:text-[31px]">
              {product.name}
            </h1>

            {effectiveReviewCount > 0 && effectiveRating > 0 && (
              <div className="mt-2.5 flex items-center gap-2.5">
                <div className="inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5">
                  <span className="text-[12px] font-bold text-amber-900 tabular-nums">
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
                  className="cursor-pointer text-[12px] font-semibold text-graphite underline decoration-stone-300 underline-offset-4 transition hover:text-[#0D2842] hover:decoration-[#0D2842]"
                >
                  {effectiveReviewCount}{" "}
                  {effectiveReviewCount === 1
                    ? "verified review"
                    : "verified reviews"}
                </button>
              </div>
            )}

            <div className="mt-4 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-2xs xl:hidden">
              <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
                <span className="font-display text-[28px] font-black leading-none text-[#0D2842]">
                  {formatMoney(displayPrice)}
                </span>
                {hasSale && originalPrice > 0 && (
                  <>
                    <span className="text-[14px] text-stone line-through">
                      {formatMoney(originalPrice)}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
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
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-dashed border-[#F39C00]/60 bg-[#FDE2C8]/30 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 shrink-0 text-[#C87D4B]" />
                  <div>
                    <p className="text-[12px] font-bold text-[#0D2842]">
                      Extra savings available
                    </p>
                    <p className="text-[11px] text-graphite">
                      Apply code at checkout
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#C87D4B]/25 bg-white px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#0D2842] shadow-2xs">
                  {activeStoreDiscount.code}
                </span>
              </div>
            )}

            <hr className="my-5 border-stone-200/80" />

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
              <div className="mt-6 rounded-2xl border border-stone-200/70 bg-white/80 p-4">
                <h3 className="text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-[#0D2842]">
                  About this Piece
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.68] text-graphite">
                  {product.description}
                </p>
              </div>
            )}

            {attributeSections.length > 0 && (
              <div className="mt-6 rounded-3xl border border-stone-200/80 bg-white p-4 shadow-2xs sm:p-5">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="text-[14px] font-extrabold tracking-tight text-[#0D2842]">
                    Piece Specifications
                  </h3>
                  <button
                    type="button"
                    onClick={() => openSpecsDrawer()}
                    className="cursor-pointer rounded-full bg-[#FDE2C8]/70 px-3 py-1 text-[11px] font-extrabold text-[#0D2842] transition hover:bg-[#0D2842] hover:text-white"
                  >
                    View full table
                  </button>
                </div>

                <div className="divide-y divide-stone-100">
                  {attributeSections.map((section) => (
                    <div key={section.id} className="py-3 last:pb-0">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenAcc(openAcc === section.id ? null : section.id)
                        }
                        className="group flex w-full cursor-pointer items-center justify-between text-left"
                      >
                        <span className="text-[13px] font-bold text-[#0D2842] transition-colors group-hover:text-[#C87D4B]">
                          {section.heading}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-stone transition-transform duration-200 ${
                            openAcc === section.id
                              ? "rotate-180 text-[#0D2842]"
                              : ""
                          }`}
                        />
                      </button>

                      {openAcc === section.id && (
                        <dl className="mt-2.5 space-y-1.5">
                          {section.rows.map((row, idx) => (
                            <div
                              key={idx}
                              className="grid grid-cols-[120px_1fr] gap-2 rounded-xl bg-[#FAF7F2] px-3 py-1.5 text-[12.5px] sm:grid-cols-[150px_1fr]"
                            >
                              <dt className="font-medium text-stone">
                                {row.label}
                              </dt>
                              <dd className="font-semibold text-[#0D2842]">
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
            className="self-start lg:col-span-12 xl:sticky xl:top-28 xl:col-span-3"
          >
            <div className="overflow-hidden rounded-[26px] border border-stone-200/80 bg-white shadow-[0_18px_40px_-20px_rgba(13,40,66,0.22)]">
              <div className="relative hidden px-6 pt-5 pb-6 xl:block">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-full"
                  style={{
                    background:
                      "linear-gradient(125deg, #F39C00 0%, #F28B9C 55%, #009EB0 100%)",
                    clipPath: "polygon(0 0, 100% 0, 100% 74%, 0 100%)",
                  }}
                />
                <div className="relative z-10">
                  <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
                    <span className="font-display text-[30px] font-black leading-none text-[#0D2842]">
                      {formatMoney(displayPrice)}
                    </span>
                    {hasSale && originalPrice > 0 && (
                      <span className="text-[14px] font-semibold text-white/90 line-through">
                        {formatMoney(originalPrice)}
                      </span>
                    )}
                  </div>

                  {hasSale && savingsAmount > 0 && (
                    <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-extrabold text-[#0D2842] shadow-2xs">
                      <Sparkles className="h-3 w-3 shrink-0 text-[#F39C00]" />
                      <span>
                        Save {formatMoney(savingsAmount)}
                        {salePercent > 0 ? ` (${salePercent}% off)` : ""}
                      </span>
                    </p>
                  )}

                  <p className="mt-1.5 text-[11px] font-semibold text-white/95">
                    Inclusive of all taxes
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 xl:pt-3">
                {variantLabel && (
                  <div className="flex items-center justify-between rounded-2xl border border-stone-200/70 bg-[#FAF7F2] px-3.5 py-2 text-[12px]">
                    <span className="text-stone">Selected</span>
                    <span className="font-bold text-[#0D2842]">
                      {variantLabel}
                    </span>
                  </div>
                )}

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-[13px] font-bold">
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
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        In Stock {cartQty > 0 ? `(${cartQty} in bag)` : ""}
                      </span>
                    )}
                  </div>

                  {low && (
                    <p className="rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-1.5 text-[12px] font-semibold text-amber-800">
                      Hurry — only {remainingStock} left in stock
                    </p>
                  )}
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between rounded-full border border-stone-200 bg-[#FAF7F2] px-4 py-1.5">
                    <span className="text-[12px] font-bold text-[#0D2842]">
                      Quantity
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setQty(Math.max(1, qty - 1))}
                        disabled={qty <= 1 || !inStock || isMaxStockReached}
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-white text-[#0D2842] transition hover:bg-[#0D2842] hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-[#0D2842]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-[14px] font-black tabular-nums text-[#0D2842]">
                        {isMaxStockReached ? 0 : qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(Math.min(remainingStock, qty + 1))}
                        disabled={
                          qty >= remainingStock || !inStock || isMaxStockReached
                        }
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-white text-[#0D2842] transition hover:bg-[#0D2842] hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-[#0D2842]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={addToBag}
                    disabled={!inStock || isMaxStockReached}
                    className="group relative flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-[#0B3253] px-5 text-[11.5px] font-extrabold uppercase tracking-[0.15em] text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#C87D4B] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {!isMaxStockReached && inStock && (
                      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    )}
                    <ShoppingBag className="relative h-4 w-4" />
                    <span className="relative tabular-nums">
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
                    className={`flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border text-[12px] font-bold transition-all ${
                      isWishlisted
                        ? "border-rose-300 bg-rose-50 text-rose-600"
                        : "border-stone-200 bg-white text-[#0D2842] hover:border-[#0D2842]"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isWishlisted ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                    <span>
                      {isWishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div ref={reviewsRef} className="mt-10">
          <ProductReviewsSection
            slug={resolvedSlug}
            productId={String(product.id)}
            productName={product.name}
          />
        </div>

        {related.length > 0 && (
          <div
            ref={relRef}
            className="mt-16 border-t border-stone-200/80 pt-12 sm:mt-20 sm:pt-14"
          >
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#C87D4B]">
                  Complete The Look
                </p>
                <h2 className="mt-1.5 font-display text-[22px] font-black italic uppercase tracking-tight text-[#0D2842] sm:text-[26px]">
                  You May Also Like
                </h2>
              </div>
              <Link
                href={`${base}?page=products`}
                className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0D2842] underline-offset-4 hover:text-[#C87D4B] hover:underline"
              >
                Shop All →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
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
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(13,40,66,0.08)] backdrop-blur-md xl:hidden">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[12px] font-extrabold text-[#0D2842]">
                {product.name}
              </p>
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="text-[15px] font-black text-[#0D2842]">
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
              className="flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0B3253] px-5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white shadow-sm transition hover:bg-[#C87D4B] disabled:opacity-40"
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

      {/* FULL-SCREEN CENTERED ZOOM & PAN LIGHTBOX WITH SUBTLE SCROLLER (Background page locked until closed) */}
  {/* FULL-SCREEN CENTERED ZOOM & PAN LIGHTBOX */}
      {lightbox && images.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          onWheel={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.deltaY < 0) {
              applyZoom(zoom + 0.25);
            } else if (e.deltaY > 0) {
              applyZoom(zoom - 0.25);
            }
          }}
          className="fixed top-0 right-0 bottom-0 left-0 z-[99999] flex h-screen w-screen flex-col justify-between overflow-hidden bg-[#141210] text-white select-none"
          onClick={closeLightbox}
        >
          {/* Top Bar */}
          <div
            className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#141210] px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold tabular-nums text-white">
              {imgIndex + 1} / {images.length}
            </span>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-full bg-white/12 p-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    applyZoom(zoom - 0.5);
                  }}
                  disabled={zoom <= 1}
                  aria-label="Zoom out"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[44px] text-center text-[11px] font-semibold tabular-nums text-white">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    applyZoom(zoom + 0.5);
                  }}
                  disabled={zoom >= 3}
                  aria-label="Zoom in"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                {zoom > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetLightboxView();
                    }}
                    aria-label="Reset zoom"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-amber-300 transition hover:bg-white/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  closeLightbox();
                }}
                aria-label="Close image preview"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-red-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Exact Centered Image Stage */}
          <div
            ref={lbScrollRef}
            onTouchStart={handleLightboxTouchStart}
            onTouchMove={handleLightboxTouchMove}
            onTouchEnd={handleLightboxTouchEnd}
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
            style={{
              overscrollBehavior: "contain",
              touchAction: zoom > 1 ? "none" : "pan-y pinch-zoom",
            }}
            className={`aakar-lb-subtle-scroll relative flex h-full w-full flex-1 items-center justify-center px-11 py-4 sm:px-16 ${
              zoom > 1 ? "overflow-auto" : "overflow-hidden"
            }`}
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={() => goToLightboxImage(imgIndex - 1)}
                aria-label="Previous image"
                className="absolute left-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:bg-white hover:text-[#141210] sm:left-5 sm:h-10 sm:w-10"
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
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
              className="m-auto max-h-[68vh] max-w-[88vw] rounded-xl object-contain shadow-2xl sm:max-h-[76vh] sm:max-w-[82vw]"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: "center center",
                transition: isDraggingPan
                  ? "none"
                  : "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
                cursor:
                  zoom > 1
                    ? isDraggingPan
                      ? "grabbing"
                      : "grab"
                    : "zoom-in",
              }}
              draggable={false}
            />

            {images.length > 1 && (
              <button
                type="button"
                onClick={() => goToLightboxImage(imgIndex + 1)}
                aria-label="Next image"
                className="absolute right-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:bg-white hover:text-[#141210] sm:right-5 sm:h-10 sm:w-10"
              >
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnail Strip (No Scroller) */}
          {images.length > 1 && (
            <div
              className="shrink-0 border-t border-white/10 bg-[#141210] px-4 py-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2">
                {images.map((src: string, i: number) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goToLightboxImage(i)}
                    aria-label={`View image ${i + 1}`}
                    className={`relative aspect-square h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 bg-white/10 transition sm:h-12 sm:w-12 ${
                      imgIndex === i
                        ? "scale-105 border-amber-400 opacity-100"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {/* Specifications Drawer */}
      {showSpecsModal && (
        <div
          className={`fixed inset-0 z-[210] flex items-end transition-colors duration-300 sm:items-stretch sm:justify-end ${
            drawerEntered ? "bg-black/50 backdrop-blur-[2px]" : "bg-black/0"
          }`}
          onClick={closeSpecsDrawer}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative flex h-[88vh] w-full flex-col rounded-t-3xl bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-full sm:max-w-[560px] sm:rounded-none ${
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
                  <h3 className="text-[22px] font-bold tracking-tight text-gray-950 sm:text-[25px]">
                    Piece specifications
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[12px] text-gray-500">
                    {product.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeSpecsDrawer}
                  aria-label="Close specifications"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-600 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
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
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] transition-all duration-200 ${
                        isActive
                          ? "border-2 border-[#007185] bg-[#edfdff] font-bold text-[#007185] shadow-2xs"
                          : "border border-gray-300 bg-white font-medium text-gray-700 hover:border-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      <span>{sec.heading}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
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
              className="flex-1 space-y-8 overflow-y-auto scroll-smooth px-5 py-6 sm:px-7"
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
                          ? "border-l-4 border-[#007185] bg-[#f0f8fa]"
                          : "border-l-4 border-gray-300 bg-gray-50"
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
                          className="grid grid-cols-[135px_1fr] gap-4 px-2 py-3 transition-colors hover:bg-gray-50/80 sm:grid-cols-[185px_1fr]"
                        >
                          <dt className="text-[13px] font-semibold leading-snug text-gray-500">
                            {row.label}
                          </dt>
                          <dd className="text-[13.5px] font-medium leading-snug text-gray-900">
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
                  Specifications are provided by the house. Actual piece may
                  vary slightly.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Size Guide Modal */}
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
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-bone text-stone transition hover:bg-ink hover:text-white"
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

      {/* Hide Global Site Header & Lock Background Page Scroll While Lightbox Is Open */}
{/* Hide Global Site Header & Top Announcement Strips While Lightbox Is Open */}
      <style jsx global>{`
        html[data-aakar-lightbox="open"],
        html[data-aakar-lightbox="open"] body {
          overflow: hidden !important;
          overscroll-behavior: none !important;
        }

        html[data-aakar-lightbox="open"] header,
        html[data-aakar-lightbox="open"] nav,
        html[data-aakar-lightbox="open"] [data-store-header],
        html[data-aakar-lightbox="open"] [data-site-header],
        html[data-aakar-lightbox="open"] [data-announcement-bar],
        html[data-aakar-lightbox="open"] [data-promo-bar] {
          display: none !important;
          height: 0 !important;
          min-height: 0 !important;
          max-height: 0 !important;
          overflow: hidden !important;
          pointer-events: none !important;
        }

        .aakar-lb-subtle-scroll::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }

        .aakar-lb-subtle-scroll::-webkit-scrollbar-track {
          background: transparent;
        }

        .aakar-lb-subtle-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.22);
          border-radius: 9999px;
        }

        .aakar-lb-subtle-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(105, 105, 103, 0.6);
        }
      `}</style>
    </section>
  );

}

export default AakarProductPage;