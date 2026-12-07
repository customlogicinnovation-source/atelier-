
  "use client";

  import { useEffect, useMemo, useRef, useState } from "react";
  import Link from "next/link";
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
    Crown,
    Gem,
    BadgeCheck,
  } from "lucide-react";

  import { useCart, useReveal } from "@/components/cart";
  import { useWishlist } from "@/components/wishlist";
  import { useProductVariants, toArray } from "@/hooks/useProductVariants";
  import { ProductVariantSelector } from "@/components/variant/ProductVariantSelector";
  import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";
  import { formatMoney } from "@/lib/format";
  import type { UIProduct, UIReview } from "@/lib/store-data";

  import { LuxeProductCard } from "../ui/ProductCard";
  import LuxeProductReviewsSection from "../sections/LuxeProductReviewsSection";

  /* ─────────────────────── HELPERS ─────────────────────── */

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

    return raw.replace(/\s+/g, " ").replace(/\s*&\s*/g, " & ").trim();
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

  /* ─────────────────────── PRODUCT PAGE ─────────────────────── */

  export function LuxeProductPage({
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

    /* ─────────── STORE SLUG ─────────── */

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

    /* ─────────── PRODUCT VARIANTS ─────────── */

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

    /* ─────────── LIVE REVIEW STATS ─────────── */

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
          const res = await fetch(reviewsListEndpoint, {
            cache: "no-store",
          });

          if (!res.ok) return;

          const data = await res.json().catch(() => ({}));

          const rawList = Array.isArray(data?.reviews)
            ? data.reviews
            : Array.isArray(data?.data?.reviews)
              ? data.data.reviews
              : [];

          if (cancelled) return;

          const verifiedList = rawList.filter(
            (r: any) =>
              r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
          );

          const count = verifiedList.length;

          const avg =
            count > 0
              ? Number(
                  (
                    verifiedList.reduce(
                      (acc: number, r: any) =>
                        acc + Number(r?.rating || 0),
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
            setLiveReviewStats({
              averageRating: 0,
              reviewCount: 0,
            });
          }
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [reviewsListEndpoint]);

    /* ─────────── PAGE STATES ─────────── */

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

    const [zoomPos, setZoomPos] = useState({
      x: 50,
      y: 50,
    });

    const [isZooming, setIsZooming] = useState(false);
    const mainImgRef = useRef<HTMLDivElement>(null);

    const [lightbox, setLightbox] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [copied, setCopied] = useState(false);

    const buyRef = useRef<HTMLDivElement>(null);
    const reviewsRef = useRef<HTMLDivElement>(null);

    const relRef = useReveal<HTMLDivElement>(0.05);

    /* ─────────── SIZE GUIDE ─────────── */

    const activeSizeGuide = useMemo(() => {
      if (!product) return null;

      if (product.sizeGuide?.imageUrl || product.sizeGuideImage) {
        return {
          imageUrl: product.sizeGuide?.imageUrl || product.sizeGuideImage,
          fitNote: product.sizeGuide?.fitNote,
        };
      }

      const rawVariants = Array.isArray(product.variants)
        ? product.variants
        : [];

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

    /* ─────────── PRODUCT SPECIFICATIONS ─────────── */

    const attributeSections = useMemo(
      () => parseAttributeSections(product),
      [product]
    );

    useEffect(() => {
      if (
        attributeSections.length > 0 &&
        !hasInitializedAcc.current
      ) {
        setOpenAcc(attributeSections[0].id);
        hasInitializedAcc.current = true;
      }

      if (attributeSections.length > 0 && !activeSpecTab) {
        setActiveSpecTab(attributeSections[0].id);
      }
    }, [attributeSections, activeSpecTab]);

    const scrollToSpecSection = (
      sectionId: string,
      smooth = true
    ) => {
      setActiveSpecTab(sectionId);

      const container = specsScrollRef.current;
      const target = sectionRefs.current[sectionId];

      if (!container || !target) return;

      isManualScrolling.current = true;

      const topOffset =
        target.offsetTop - container.offsetTop - 12;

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
      const targetId =
        initialSectionId || attributeSections[0]?.id || "";

      setActiveSpecTab(targetId);
      setShowSpecsModal(true);

      document.body.style.overflow = "hidden";

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setDrawerEntered(true);

          if (initialSectionId) {
            setTimeout(
              () => scrollToSpecSection(initialSectionId, false),
              120
            );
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
      if (isManualScrolling.current || !specsScrollRef.current) {
        return;
      }

      const container = specsScrollRef.current;
      const scrollTop = container.scrollTop + 48;

      let currentId = attributeSections[0]?.id || "";

      for (const sec of attributeSections) {
        const el = sectionRefs.current[sec.id];

        if (
          el &&
          el.offsetTop - container.offsetTop <= scrollTop
        ) {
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

    /* ─────────── ACTIVE DISCOUNT ─────────── */

    const activeStoreDiscount = useMemo(() => {
      if (
        !Array.isArray(discounts) ||
        discounts.length === 0 ||
        !product
      ) {
        return null;
      }

      return (
        discounts.find((d: any) => {
          if (d.status !== "active") return false;

          const appliesTo = d.appliesTo as string | undefined;

          if (!appliesTo || appliesTo === "order") return false;

          if (appliesTo === "product" && d.productId) {
            return String(d.productId) === String(product.id);
          }

          if (appliesTo === "category" && d.category) {
            return (
              (product.category || "").toLowerCase() ===
              String(d.category).toLowerCase()
            );
          }

          return false;
        }) || null
      );
    }, [discounts, product]);

    /* ─────────── STICKY BUY BAR ─────────── */

    useEffect(() => {
      const el = buyRef.current;

      if (!el) return;

      const obs = new IntersectionObserver(
        ([entry]) => {
          setShowStickyBar(!entry.isIntersecting);
        },
        {
          threshold: 0.1,
        }
      );

      obs.observe(el);

      return () => obs.disconnect();
    }, []);

    /* ─────────── PRODUCT NOT FOUND ─────────── */

    if (!product) {
      return (
        <section className="flex min-h-[60vh] items-center justify-center bg-gradient-to-b from-[#fdfaf3] to-[#fbf6ec] px-4 py-16">
          <div className="mx-auto flex max-w-md flex-col items-center text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-amber-200 bg-white text-amber-700 shadow-sm">
              <ShoppingBag
                className="h-7 w-7"
                strokeWidth={1.5}
              />
            </div>

            <h1 className="font-serif text-2xl font-semibold text-ink">
              Piece not found
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-stone">
              This piece may have sold out or been moved to the archive.
            </p>

            <Link
              href={`${base}?page=products`}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-amber-700 to-amber-800 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-sm transition hover:from-amber-800 hover:to-amber-900"
            >
              Back to shop
            </Link>
          </div>
        </section>
      );
    }

    /* ─────────── REVIEW SUMMARY ─────────── */

    const productTableRating = Number(
      (product as any)?.rating ?? 0
    );

    const productTableReviewCount = Number(
      (product as any)?.reviewCount ??
        (product as any)?.review_count ??
        0
    );

    const verifiedPropReviews = (reviews || []).filter(
      (r: any) =>
        r?.isVerifiedBuyer !== false &&
        Number(r?.rating || 0) > 0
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
                  (acc: number, r: any) =>
                    acc + Number(r?.rating || 0),
                  0
                ) / verifiedPropReviews.length
              ).toFixed(1)
            )
          : 0;

    /* ─────────── ADD TO BAG ─────────── */

    const addToBag = async () => {
      const payload = buildCartAddPayload();

      if (!payload) return;

      if ("error" in payload) {
        if (payload.error === "missing-options") {
          buyRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }

        return;
      }

      await add(payload.item, payload.qty);

      setTimeout(open, 350);
    };

    /* ─────────── IMAGE ZOOM ─────────── */

    const handleMouseMove = (
      e: React.MouseEvent<HTMLDivElement>
    ) => {
      if (!mainImgRef.current) return;

      const r = mainImgRef.current.getBoundingClientRect();

      setZoomPos({
        x: ((e.clientX - r.left) / r.width) * 100,
        y: ((e.clientY - r.top) / r.height) * 100,
      });
    };

    /* ─────────── SHARE PRODUCT ─────────── */

    const handleShare = async () => {
      try {
        if (navigator.share) {
          await navigator.share({
            title: product.name,
            url: window.location.href,
          });
        } else {
          await navigator.clipboard.writeText(
            window.location.href
          );

          setCopied(true);

          setTimeout(() => setCopied(false), 1800);
        }
      } catch {}
    };

    const hasThumbs = images.length > 1;
    const activeImage = hoveredImage || images[imgIndex];

    /* ─────────────────────── RENDER ─────────────────────── */

    return (
      <section className="relative min-h-screen bg-gradient-to-b from-[#fdfaf3] via-[#fdfcf9] to-[#fbf6ec] pb-20 text-ink sm:pb-12">

        {/* Luxe ambient glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-amber-100/40 via-amber-50/20 to-transparent" />

        <div className="relative mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pt-8">

          {/* ─────── Breadcrumb bar ─────── */}

          <div className="flex items-center justify-between gap-4 border-b border-amber-200/50 pb-3.5">
            <nav className="flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-wide text-stone">

              <Link
                href={`${base}?page=products`}
                className="transition-colors hover:text-amber-700"
              >
                Home
              </Link>

              {product.category && (
                <>
                  <span className="text-amber-300">/</span>

                  <Link
                    href={`${base}?page=collection&category=${slugifyCategoryParam(
                      product.category
                    )}`}
                    className="capitalize transition-colors hover:text-amber-700"
                  >
                    {formatQueryValue(product.category)}
                  </Link>
                </>
              )}

              {product.subcategory && (
                <>
                  <span className="text-amber-300">/</span>

                  <Link
                    href={`${base}?page=collection&category=${slugifyCategoryParam(
                      product.category || ""
                    )}&subcategory=${slugifyCategoryParam(
                      product.subcategory
                    )}`}
                    className="capitalize transition-colors hover:text-amber-700"
                  >
                    {formatQueryValue(product.subcategory)}
                  </Link>
                </>
              )}

              <span className="text-amber-300">/</span>

              <span className="max-w-[200px] truncate font-serif font-semibold text-ink sm:max-w-md">
                {product.name}
              </span>
            </nav>

            <button
              onClick={handleShare}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-200/70 bg-white/80 px-3 py-1 text-[11px] font-medium text-ink shadow-sm transition hover:border-amber-400 hover:bg-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">
                    Link copied
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-amber-600" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>
          </div>

          {/* ─────── Main grid ─────── */}

          <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:mt-8 lg:grid-cols-12 lg:gap-8 xl:gap-10">

            {/* ── Gallery ── */}

            <div className="lg:col-span-6 lg:sticky lg:top-20 xl:col-span-5">
              <div className="flex flex-col-reverse gap-3 sm:flex-row">

                {hasThumbs && (
                  <div className="no-scrollbar flex shrink-0 gap-2.5 overflow-x-auto py-0.5 sm:max-h-[580px] sm:w-[64px] sm:flex-col sm:overflow-y-auto lg:w-[70px]">
                    {images.map((src: string, i: number) => (
                      <button
                        key={i}
                        onMouseEnter={() => setImgIndex(i)}
                        onClick={() => setImgIndex(i)}
                        className={`group relative aspect-[4/5] w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border bg-white transition-all duration-200 sm:w-full ${
                          imgIndex === i
                            ? "border-amber-500 shadow-[0_0_0_2px_rgba(251,191,36,0.35)]"
                            : "border-amber-200/60 opacity-70 hover:border-amber-400 hover:opacity-100"
                        }`}
                        aria-label={`View image ${i + 1}`}
                      >
                        <img
                          src={src}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover object-center"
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
                  onClick={() => {
                    if (images.length > 0) {
                      setZoom(1);
                      setLightbox(true);
                    }
                  }}
                  className="group relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-3xl border border-amber-200/70 bg-gradient-to-br from-[#fdfaf3] to-[#f5ecdb] shadow-[0_2px_24px_-12px_rgba(180,120,20,0.4)] lg:max-h-[580px]"
                >
                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt={product.name}
                      draggable={false}
                      className={`absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out ${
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
                    <div className="flex h-full items-center justify-center text-amber-300">
                      <ShoppingBag
                        className="h-16 w-16"
                        strokeWidth={1}
                      />
                    </div>
                  )}

                  {/* Gilded badges */}

                  <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex flex-col gap-1.5">
                    {hasSale && inStock && !isMaxStockReached && (
                      <span className="rounded-md bg-gradient-to-r from-amber-600 to-amber-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                        −{salePercent}% OFF
                      </span>
                    )}

                    {!inStock && (
                      <span className="rounded-md bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                        Sold Out
                      </span>
                    )}

                    {isMaxStockReached && (
                      <span className="rounded-md bg-amber-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                        Max in Bag
                      </span>
                    )}
                  </div>

                  {hasThumbs && (
                    <span className="pointer-events-none absolute right-3.5 top-3.5 z-10 rounded-full border border-amber-200/70 bg-white/90 px-2.5 py-1 text-[11px] font-serif font-semibold text-ink shadow-sm backdrop-blur-md">
                      {imgIndex + 1} / {images.length}
                    </span>
                  )}

                  <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-10 flex items-center gap-1.5 rounded-full border border-amber-200/60 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-ink opacity-0 shadow-sm backdrop-blur-md transition duration-200 group-hover:opacity-100">
                    <ZoomIn className="h-3.5 w-3.5 text-amber-600" />
                    <span>
                      Hover to zoom · Click for fullscreen
                    </span>
                  </div>

                  {hasThumbs && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          setImgIndex(
                            (i) =>
                              (i - 1 + images.length) % images.length
                          );
                        }}
                        className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-amber-200/70 bg-white/90 text-ink opacity-0 shadow-md backdrop-blur-md transition hover:bg-amber-50 group-hover:opacity-100"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          setImgIndex(
                            (i) => (i + 1) % images.length
                          );
                        }}
                        className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-amber-200/70 bg-white/90 text-ink opacity-0 shadow-md backdrop-blur-md transition hover:bg-amber-50 group-hover:opacity-100"
                        aria-label="Next image"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ── Center column ── */}

            <div className="flex flex-col lg:col-span-6 xl:col-span-4">

              <div className="flex flex-wrap items-center gap-2">
                {product.brand && (
                  <span className="rounded-md border border-amber-300/60 bg-gradient-to-r from-[#fdfaf3] to-[#fbf6ec] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-900">
                    {product.brand}
                  </span>
                )}

                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
                  {product.category || "Luxe Collection"}
                </span>

                {product.subcategory && (
                  <>
                    <span className="text-amber-300">·</span>

                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
                      {product.subcategory}
                    </span>
                  </>
                )}
              </div>

              <h1 className="mt-2 font-serif text-[26px] font-semibold leading-[1.18] tracking-[-0.015em] text-ink sm:text-[30px]">
                {product.name}
              </h1>

              {effectiveReviewCount > 0 && effectiveRating > 0 && (
                <div className="mt-2.5 flex items-center gap-2.5">
                  <div className="inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-amber-50/80 px-2.5 py-0.5">
                    <span className="font-serif text-[12px] font-semibold text-amber-900">
                      {effectiveRating.toFixed(1)}
                    </span>

                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3 w-3 ${
                            n <= Math.round(effectiveRating)
                              ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_2px_rgba(251,191,36,0.5)]"
                              : "fill-amber-100/70 text-amber-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      reviewsRef.current?.scrollIntoView({
                        behavior: "smooth",
                      })
                    }
                    className="cursor-pointer text-[12px] font-medium text-graphite underline decoration-amber-300 underline-offset-4 transition hover:text-amber-700 hover:decoration-amber-600"
                  >
                    {effectiveReviewCount}{" "}
                    {effectiveReviewCount === 1
                      ? "verified review"
                      : "verified reviews"}
                  </button>
                </div>
              )}

              {/* Mobile price card */}

              <div className="mt-4 rounded-2xl border border-amber-200/70 bg-white/80 p-4 shadow-sm backdrop-blur-sm xl:hidden">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-serif text-[28px] font-semibold leading-none text-ink">
                    {formatMoney(displayPrice)}
                  </span>

                  {hasSale && originalPrice > 0 && (
                    <>
                      <span className="text-[14px] text-stone/80 line-through">
                        {formatMoney(originalPrice)}
                      </span>

                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        Save {formatMoney(savingsAmount)} ({salePercent}%)
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-1 text-[11px] text-stone">
                  Inclusive of all taxes · Complimentary shipping over ₹2,999
                </p>
              </div>

              {activeStoreDiscount?.code && (
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-dashed border-amber-400/50 bg-amber-50/40 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 shrink-0 text-amber-700" />

                    <div>
                      <p className="text-[12px] font-semibold text-ink">
                        An exclusive offer awaits
                      </p>

                      <p className="text-[11px] text-graphite">
                        Apply code at checkout
                      </p>
                    </div>
                  </div>

                  <span className="rounded-md border border-amber-300/70 bg-white px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-amber-800 shadow-sm">
                    {activeStoreDiscount.code}
                  </span>
                </div>
              )}

              <hr className="my-5 border-amber-200/50" />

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
                  <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink">
                    <Gem className="h-3.5 w-3.5 text-amber-600" />
                    About This Piece
                  </h3>

                  <p className="mt-2 text-[13.5px] leading-[1.7] text-graphite">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Product specifications */}

              {attributeSections.length > 0 && (
                <div className="mt-7 rounded-2xl border border-amber-200/70 bg-white/80 p-4 shadow-sm backdrop-blur-sm sm:p-5">
                  <div className="flex items-center justify-between border-b border-amber-200/50 pb-3">
                    <h3 className="flex items-center gap-1.5 font-serif text-[15px] font-semibold tracking-tight text-ink">
                      <Crown className="h-4 w-4 text-amber-600" />
                      The Specifications
                    </h3>

                    <button
                      onClick={() => openSpecsDrawer()}
                      className="cursor-pointer text-[12px] font-semibold text-amber-700 hover:underline"
                    >
                      View full table
                    </button>
                  </div>

                  <div className="divide-y divide-amber-200/40">
                    {attributeSections.map((section) => (
                      <div
                        key={section.id}
                        className="py-3 last:pb-0"
                      >
                        <button
                          onClick={() =>
                            setOpenAcc(
                              openAcc === section.id
                                ? null
                                : section.id
                            )
                          }
                          className="group flex w-full cursor-pointer items-center justify-between text-left"
                        >
                          <span className="text-[13px] font-bold text-ink transition-colors group-hover:text-amber-700">
                            {section.heading}
                          </span>

                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              openAcc === section.id
                                ? "rotate-180 text-amber-700"
                                : "text-stone"
                            }`}
                          />
                        </button>

                        {openAcc === section.id && (
                          <dl className="mt-2.5 space-y-1.5">
                            {section.rows.map((row, idx) => (
                              <div
                                key={idx}
                                className="grid grid-cols-[120px_1fr] gap-2 rounded-lg bg-amber-50/50 px-2.5 py-1.5 text-[12.5px] sm:grid-cols-[150px_1fr]"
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

            {/* ── Buy box ── */}

            <div
              ref={buyRef}
              className="self-start lg:col-span-12 xl:sticky xl:top-32 xl:col-span-3"
            >
              <div className="rounded-2xl border border-amber-200/70 bg-white/90 p-5 shadow-[0_2px_24px_-16px_rgba(180,120,20,0.4)] backdrop-blur-sm sm:p-6">

                <div className="hidden border-b border-amber-200/50 pb-4 xl:block">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-serif text-[30px] font-semibold leading-none text-ink">
                      {formatMoney(displayPrice)}
                    </span>

                    {hasSale && originalPrice > 0 && (
                      <span className="text-[14px] text-stone/80 line-through">
                        {formatMoney(originalPrice)}
                      </span>
                    )}
                  </div>

                  {hasSale && savingsAmount > 0 && (
                    <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      <Sparkles className="h-3 w-3 shrink-0" />

                      <span>
                        You save {formatMoney(savingsAmount)}
                        {salePercent > 0
                          ? ` (${salePercent}% off)`
                          : ""}
                      </span>
                    </p>
                  )}

                  <p className="mt-1.5 text-[11px] text-stone">
                    Inclusive of all taxes
                  </p>
                </div>

                {variantLabel && (
                  <div className="mt-0 flex items-center justify-between rounded-xl border border-amber-200/60 bg-amber-50/50 px-3.5 py-2 text-[12px] xl:mt-4">
                    <span className="text-stone">Selected</span>

                    <span className="font-semibold text-ink">
                      {variantLabel}
                    </span>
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
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        In Stock {cartQty > 0 ? `(${cartQty} in bag)` : ""}
                      </span>
                    )}
                  </div>

                  {low && (
                    <p className="rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-1.5 text-[12px] font-medium text-amber-800">
                      A rare find — only {remainingStock} left
                    </p>
                  )}
                </div>

                <div className="mt-5 space-y-3">

                  {/* Quantity selector */}

                  <div className="flex items-center justify-between rounded-xl border border-amber-200/60 bg-amber-50/40 px-3.5 py-1.5">
                    <span className="text-[12px] font-semibold text-graphite">
                      Quantity
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setQty(Math.max(1, qty - 1))
                        }
                        disabled={
                          qty <= 1 ||
                          !inStock ||
                          isMaxStockReached
                        }
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-amber-200/70 bg-white text-ink transition hover:border-amber-700 hover:bg-amber-700 hover:text-white disabled:opacity-35 disabled:hover:border-amber-200/70 disabled:hover:bg-white disabled:hover:text-ink"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>

                      <span className="w-9 text-center text-[14px] font-bold text-ink">
                        {isMaxStockReached ? 0 : qty}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setQty(
                            Math.min(remainingStock, qty + 1)
                          )
                        }
                        disabled={
                          qty >= remainingStock ||
                          !inStock ||
                          isMaxStockReached
                        }
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-amber-200/70 bg-white text-ink transition hover:border-amber-700 hover:bg-amber-700 hover:text-white disabled:opacity-35 disabled:hover:border-amber-200/70 disabled:hover:bg-white disabled:hover:text-ink"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Add to bag */}

                  <button
                    type="button"
                    onClick={addToBag}
                    disabled={!inStock || isMaxStockReached}
                    className="group relative flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-amber-700 to-amber-800 px-5 text-[12px] font-bold uppercase tracking-[0.14em] text-white shadow-md transition-all hover:from-amber-800 hover:to-amber-900 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {!isMaxStockReached && inStock && (
                      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    )}

                    <ShoppingBag className="relative h-4 w-4" />

                    <span className="relative">
                      {!inStock
                        ? "Sold Out"
                        : isMaxStockReached
                          ? "Maximum Added"
                          : `Add to Bag · ${formatMoney(
                              displayPrice * qty
                            )}`}
                    </span>
                  </button>

                  {/* Wishlist */}

                  <button
                    type="button"
                    onClick={() => wish.toggle(String(product.id))}
                    className={`flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-all ${
                      wish.has(String(product.id))
                        ? "border-amber-500 bg-amber-50 text-amber-800"
                        : "border-amber-200/70 bg-white text-ink hover:border-amber-500"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        wish.has(String(product.id))
                          ? "fill-current"
                          : ""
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

          {/* ─────────────────────────────────────────
              LUXE CUSTOMER REVIEWS
              Product-specific reviews
          ────────────────────────────────────────── */}

          <div
            ref={reviewsRef}
            id="customer-reviews"
            className="scroll-mt-24"
          >
            <LuxeProductReviewsSection
              key={`${resolvedSlug}-${String(product.id)}`}
              slug={resolvedSlug}
              productId={String(product.id)}
              productName={product.name}
              initialReviews={reviews as any[]}
            />
          </div>

          {/* ── Related Products ── */}

          {related.length > 0 && (
            <div
              ref={relRef}
              className="mt-16 border-t border-amber-200/50 pt-12 sm:mt-20 sm:pt-14"
            >
              <div className="flex items-end justify-between">
                <div>
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-stone">
                    <Sparkles className="h-3 w-3 text-amber-600" />
                    Complete The Look
                  </p>

                  <h2 className="mt-1.5 font-serif text-[22px] font-semibold text-ink sm:text-[26px]">
                    You May Also Adore
                  </h2>
                </div>

                <Link
                  href={`${base}?page=products`}
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink underline-offset-4 hover:text-amber-700 hover:underline"
                >
                  Shop All →
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
                {related.slice(0, 4).map((p) => (
                  <LuxeProductCard
                    key={p.id}
                    product={p as any}
                    base={base}
                    stock={
                      explicitStockMap[String(p.id)] ??
                      (p as any).stock ??
                      p.inventory
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ─────────────────────────────────────────
            STICKY BUY BAR
        ────────────────────────────────────────── */}

        {showStickyBar && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-amber-200/60 bg-white/95 px-4 py-3 shadow-[0_-4px_24px_rgba(180,120,20,0.12)] backdrop-blur-md xl:hidden">
            <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-ink">
                  {product.name}
                </p>

                <div className="flex items-baseline gap-1.5">
                  <span className="font-serif text-[16px] font-bold text-ink">
                    {formatMoney(displayPrice)}
                  </span>

                  {hasSale && (
                    <span className="text-[11px] text-stone/80 line-through">
                      {formatMoney(originalPrice)}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={addToBag}
                disabled={!inStock || isMaxStockReached}
                className="flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-700 to-amber-800 px-5 text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-sm disabled:opacity-40"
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

        {/* ─────────────────────────────────────────
            IMAGE LIGHTBOX
        ────────────────────────────────────────── */}

        {lightbox && images.length > 0 && (
          <div
            className="fixed inset-0 z-[200] flex animate-in flex-col bg-ink/95 backdrop-blur-md duration-200 fade-in"
            onClick={() => {
              setLightbox(false);
              setZoom(1);
            }}
          >
            <div
              className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="rounded-full bg-amber-500/20 px-3 py-1 font-serif text-[11px] font-semibold text-amber-200 backdrop-blur">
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
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30"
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
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30"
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
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-red-500"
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
                    setImgIndex(
                      (i) => (i - 1 + images.length) % images.length
                    );
                    setZoom(1);
                  }}
                  className="absolute left-2 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-ink sm:left-4"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <img
                src={images[imgIndex]}
                alt={product.name}
                className="max-h-full max-w-full select-none object-contain transition-transform duration-200"
                style={{
                  transform: `scale(${zoom})`,
                }}
                draggable={false}
              />

              {images.length > 1 && (
                <button
                  onClick={() => {
                    setImgIndex(
                      (i) => (i + 1) % images.length
                    );
                    setZoom(1);
                  }}
                  className="absolute right-2 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-ink sm:right-4"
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
                      className={`relative aspect-square h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition sm:h-14 sm:w-14 ${
                        imgIndex === i
                          ? "scale-105 border-amber-400"
                          : "border-white/20 opacity-60 hover:opacity-100"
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
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────
            PRODUCT SPECIFICATIONS DRAWER
        ────────────────────────────────────────── */}

        {showSpecsModal && (
          <div
            className={`fixed inset-0 z-[210] flex items-end transition-colors duration-300 sm:items-stretch sm:justify-end ${
              drawerEntered
                ? "bg-black/50 backdrop-blur-[2px]"
                : "bg-black/0"
            }`}
            onClick={closeSpecsDrawer}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative flex h-[88vh] w-full flex-col rounded-t-3xl bg-gradient-to-b from-[#fdfaf3] to-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-full sm:max-w-[560px] sm:rounded-none ${
                drawerEntered
                  ? "translate-y-0 sm:translate-x-0"
                  : "translate-y-full sm:translate-x-full sm:translate-y-0"
              }`}
            >
              <div className="flex justify-center pb-1 pt-2.5 sm:hidden">
                <span className="h-1.5 w-11 rounded-full bg-amber-200" />
              </div>

              {/* Drawer header */}

              <div className="sticky top-0 z-20 border-b border-amber-200/60 bg-gradient-to-b from-[#fdfaf3] to-white px-5 pb-4 pt-3.5 sm:px-7 sm:pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="flex items-center gap-2 font-serif text-[22px] font-semibold tracking-tight text-ink sm:text-[25px]">
                      <Crown className="h-5 w-5 text-amber-600" />
                      Product Specifications
                    </h3>

                    <p className="mt-0.5 line-clamp-1 text-[12px] text-stone">
                      {product.name}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeSpecsDrawer}
                    aria-label="Close specifications"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-amber-200/70 bg-white text-stone transition hover:border-amber-700 hover:bg-amber-700 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Specification tabs */}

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
                        onClick={() =>
                          scrollToSpecSection(sec.id, true)
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] transition-all duration-200 ${
                          isActive
                            ? "border-2 border-amber-600 bg-amber-50 font-bold text-amber-800 shadow-sm"
                            : "border border-amber-200/70 bg-white font-medium text-graphite hover:border-amber-400 hover:bg-amber-50/50"
                        }`}
                      >
                        <span>{sec.heading}</span>

                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            isActive
                              ? "bg-amber-600/15 text-amber-800"
                              : "bg-amber-100/60 text-amber-700"
                          }`}
                        >
                          {sec.rows.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Drawer content */}

              <div
                ref={specsScrollRef}
                onScroll={handleSpecsScroll}
                className="flex-1 space-y-8 overflow-y-auto scroll-smooth px-5 py-6 sm:px-7"
              >
                {attributeSections.map((section) => {
                  const isHighlighted =
                    activeSpecTab === section.id;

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
                            ? "border-l-4 border-amber-600 bg-amber-50/80"
                            : "border-l-4 border-amber-200 bg-white"
                        }`}
                      >
                        <div>
                          <h4 className="font-serif text-[17px] font-semibold tracking-tight text-ink">
                            {section.heading}
                          </h4>

                          {section.subheading && (
                            <p className="text-[11.5px] text-stone">
                              {section.subheading}
                            </p>
                          )}
                        </div>

                        <span className="text-[11px] font-semibold text-amber-700/70">
                          {section.rows.length} specs
                        </span>
                      </div>

                      <dl className="divide-y divide-amber-200/50 border-b border-t border-amber-200/50">
                        {section.rows.map((row, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-[135px_1fr] gap-4 px-2 py-3 transition-colors hover:bg-amber-50/40 sm:grid-cols-[185px_1fr]"
                          >
                            <dt className="text-[13px] font-semibold leading-snug text-stone">
                              {row.label}
                            </dt>

                            <dd className="text-[13.5px] font-medium leading-snug text-ink">
                              {row.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  );
                })}

                <div className="pb-8 pt-4 text-center">
                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-stone/80">
                    <BadgeCheck className="h-3.5 w-3.5 text-amber-600" />

                    Specifications are verified by the atelier. Actual product may vary slightly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────
            SIZE GUIDE
        ────────────────────────────────────────── */}

        {showSizeGuide && activeSizeGuide && (
          <div
            className="fixed inset-0 z-[220] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setShowSizeGuide(false)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-amber-200/60 px-5 py-3.5">
                <h3 className="font-serif text-[16px] font-semibold text-ink">
                  Size Guide
                </h3>

                <button
                  type="button"
                  onClick={() => setShowSizeGuide(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-amber-50 text-amber-700 transition hover:bg-amber-700 hover:text-white"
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
                  <p className="mt-4 rounded-lg bg-amber-50/60 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-graphite">
                    <span className="font-semibold text-ink">
                      Fit note:
                    </span>{" "}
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

  export default LuxeProductPage;
