// src/templates/fashion/luxe/pages/OrderPage.tsx

"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  MapPin,
  Calendar,
  Copy,
  Check,
  CreditCard,
  Phone,
  Mail,
  Home,
  Sparkles,
  ShoppingBag,
  Box,
  Search,
} from "lucide-react";
import { formatMoney, formatDate } from "@/lib/format";
import { LuxeOrderItemReviewSection } from "../sections/OrderReviewSection";

type LuxeEmptyStateProps = {
  icon: React.ReactNode;
  title: React.ReactNode;
  body: React.ReactNode;
  action?: { label: string; href: string };
};

function LuxeEmptyState({ icon, title, body, action }: LuxeEmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-[#e9dfcf] bg-[#fffdf8] px-6 py-12 text-center shadow-[0_12px_40px_rgba(55,38,18,0.05)]">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#f4ead8] text-[#9a7138]">
        {icon}
      </div>
      <h2 className="text-xl font-semibold text-[#292116]">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-[#817766]">{body}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#292116] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#9a7138]"
        >
          {action.label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

type Customer = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
} | null;

type OrderItem = {
  productId: string;
  name: string;
  image?: string;
  variantImage?: string;
  price: number;
  qty: number;
  variant?: string;
  variants?: any;
  selectedVariant?: any;
  product?: any;
};

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  fulfillmentStatus?: string;
  paymentStatus?: string;
  subtotal?: number;
  shipping?: number;
  discount?: number;
  total: number;
  currency?: string;
  items: OrderItem[];
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  address?: any;
  createdAt: string;
  updatedAt?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  cancelledAt?: string;
  cancelReason?: string;
};

function extractStoreSlugFromBase(base: string): string {
  const match = String(base || "").match(/\/store\/([^/?#]+)/i);
  if (match?.[1]) {
    try {
      return decodeURIComponent(match[1]).trim();
    } catch {
      return match[1].trim();
    }
  }
  const clean = String(base || "").replace(/^\/+/, "").split("?")[0];
  const parts = clean.split("/").filter(Boolean);
  if (parts[0] === "store" && parts[1]) return parts[1];
  return parts[0] || "default";
}

function extractUrl(v: any): string {
  if (!v) return "";
  if (typeof v === "string") return v.trim();
  if (typeof v === "object") return String(v.url || v.src || "").trim();
  return "";
}

function parseVariantArray(raw: any): any[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function getVariantImagesList(v: any): string[] {
  if (!v || typeof v !== "object") return [];
  const urls: string[] = [];
  const push = (val: any) => {
    const u = extractUrl(val);
    if (u && !urls.includes(u)) urls.push(u);
  };
  push(v.image);
  push(v.variantImage);
  parseVariantArray(v.images).forEach(push);
  parseVariantArray(v.gallery).forEach(push);
  return urls;
}

function getVariantTokens(v: any): string[] {
  const tokens: string[] = [];
  if (v?.options && typeof v.options === "object") {
    Object.values(v.options).forEach((val) => {
      const s = String(val ?? "").trim().toLowerCase();
      if (s) tokens.push(s);
    });
  }
  if (v?.name && v.name !== "__SIZE_GUIDE__") {
    String(v.name)
      .split("/")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .forEach((t) => {
        if (!tokens.includes(t)) tokens.push(t);
      });
  }
  return tokens;
}

function resolveVariantImageFromList(
  rawVariants: any[],
  variantStr: string
): string {
  const cleanVariants = rawVariants.filter(
    (v: any) => v && v.name !== "__SIZE_GUIDE__"
  );
  if (cleanVariants.length === 0 || !variantStr) return "";

  const selectedTokens = variantStr
    .split("/")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (selectedTokens.length === 0) return "";

  const exactVariant = cleanVariants.find((v: any) => {
    const optVals = getVariantTokens(v);
    if (optVals.length === 0) return false;
    return selectedTokens.every((tok) => optVals.includes(tok));
  });

  const exactImgs = getVariantImagesList(exactVariant);
  if (exactImgs.length > 0) return exactImgs[0];

  const partialVariant = cleanVariants.find((v: any) => {
    const imgs = getVariantImagesList(v);
    if (imgs.length === 0) return false;
    const optVals = getVariantTokens(v);
    return selectedTokens.some((tok) => optVals.includes(tok));
  });

  const partialImgs = getVariantImagesList(partialVariant);
  if (partialImgs.length > 0) return partialImgs[0];

  return "";
}

function collectProductVariants(obj: any): any[] {
  if (!obj || typeof obj !== "object") return [];
  return [
    ...parseVariantArray(obj.variants),
    ...parseVariantArray(obj.variantCombinations),
  ];
}

function getOrderItemImage(
  item: any,
  fetchedProductsMap: Record<string, any> = {}
): string {
  const direct =
    extractUrl(item?.variantImage) ||
    extractUrl(item?.selectedVariant?.image) ||
    extractUrl(item?.selectedVariant?.images?.[0]) ||
    extractUrl(item?.variantObj?.image) ||
    extractUrl(item?.variantObj?.images?.[0]);
  if (direct) return direct;

  const variantStr = String(
    item?.variant || item?.variantLabel || item?.selectedVariantName || ""
  ).trim();

  const embeddedVariants = [
    ...collectProductVariants(item),
    ...collectProductVariants(item?.product),
  ];

  const embeddedMatch = resolveVariantImageFromList(
    embeddedVariants,
    variantStr
  );
  if (embeddedMatch) return embeddedMatch;

  const prodId = String(item?.productId || "").trim();
  const fetchedProduct = prodId ? fetchedProductsMap[prodId] : null;
  if (fetchedProduct) {
    const fetchedVariants = collectProductVariants(fetchedProduct);
    const fetchedMatch = resolveVariantImageFromList(
      fetchedVariants,
      variantStr
    );
    if (fetchedMatch) return fetchedMatch;
  }

  return (
    extractUrl(item?.image) ||
    extractUrl(item?.product?.image) ||
    extractUrl(fetchedProduct?.image)
  );
}

function buildOrderItemProductHref(
  base: string,
  item: any,
  fetchedProductsMap: Record<string, any> = {}
): string {
  const params = new URLSearchParams();
  params.set("page", "product");
  params.set("product", String(item.productId));

  const variantStr = String(item?.variant || "").trim();
  const prodId = String(item?.productId || "").trim();
  const fetchedProduct = prodId ? fetchedProductsMap[prodId] : null;

  const allVariants = [
    ...collectProductVariants(item),
    ...collectProductVariants(item?.product),
    ...collectProductVariants(fetchedProduct),
  ];

  if (allVariants.length > 0 && variantStr) {
    const selectedTokens = variantStr
      .split("/")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const exactVariant = allVariants.find((v: any) => {
      const optVals = getVariantTokens(v);
      return (
        optVals.length > 0 &&
        selectedTokens.every((tok) => optVals.includes(tok))
      );
    });

    if (exactVariant?.options && typeof exactVariant.options === "object") {
      Object.entries(exactVariant.options).forEach(([k, v]) => {
        if (v != null && String(v).trim() !== "") {
          params.set(k.toLowerCase(), String(v).trim());
        }
      });
    }
  }

  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}${params.toString()}`;
}

function useFetchedVariantProducts(
  items: OrderItem[],
  base: string
): Record<string, any> {
  const [fetchedProductsMap, setFetchedProductsMap] = useState<
    Record<string, any>
  >({});

  useEffect(() => {
    const slugMatch = base.match(/\/store\/([^/?#]+)/);
    const slug = slugMatch?.[1] || "";

    const missingIds = Array.from(
      new Set(
        (items || [])
          .filter((item: any) => {
            const hasVariantText = Boolean(
              item?.variant || item?.variantLabel || item?.selectedVariantName
            );
            const hasDirectVariantImg = Boolean(
              item?.variantImage ||
                item?.selectedVariant?.image ||
                item?.selectedVariant?.images?.[0]
            );
            const hasEmbeddedVariants =
              collectProductVariants(item).length > 0 ||
              collectProductVariants(item?.product).length > 0;
            return (
              hasVariantText &&
              !hasDirectVariantImg &&
              !hasEmbeddedVariants &&
              item?.productId
            );
          })
          .map((item: any) => String(item.productId))
      )
    );

    if (missingIds.length === 0) return;

    let cancelled = false;
    (async () => {
      const results: Record<string, any> = {};

      if (slug) {
        try {
          const storeRes = await fetch(
            `/api/store/${encodeURIComponent(slug)}/products`,
            { cache: "no-store" }
          );
          if (storeRes.ok) {
            const storeJson = await storeRes.json();
            const list: any[] = Array.isArray(storeJson)
              ? storeJson
              : Array.isArray(storeJson?.products)
                ? storeJson.products
                : Array.isArray(storeJson?.data)
                  ? storeJson.data
                  : [];
            list.forEach((p: any) => {
              const idStr = String(p?.id ?? "");
              if (idStr && missingIds.includes(idStr)) {
                results[idStr] = p;
              }
            });
          }
        } catch {}
      }

      const stillMissing = missingIds.filter((pid) => !results[pid]);
      if (stillMissing.length > 0) {
        await Promise.all(
          stillMissing.map(async (pid) => {
            const candidates = [
              slug
                ? `/api/store/${encodeURIComponent(slug)}/products/${encodeURIComponent(pid)}`
                : "",
              slug
                ? `/api/products/${encodeURIComponent(pid)}?slug=${encodeURIComponent(slug)}`
                : `/api/products/${encodeURIComponent(pid)}`,
            ].filter(Boolean);

            for (const url of candidates) {
              try {
                const res = await fetch(url, { cache: "no-store" });
                if (!res.ok) continue;
                const json = await res.json();
                const prod = json?.product || json?.data || json;
                if (
                  prod &&
                  typeof prod === "object" &&
                  (prod.id || prod.variants || prod.variantCombinations)
                ) {
                  results[pid] = prod;
                  break;
                }
              } catch {}
            }
          })
        );
      }

      if (!cancelled && Object.keys(results).length > 0) {
        setFetchedProductsMap((prev) => ({ ...prev, ...results }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [items, base]);

  return fetchedProductsMap;
}

export function AtelierOrdersPage({
  base,
  customer,
  orders = [],
}: {
  base: string;
  customer: Customer;
  orders: Order[];
}) {
  const [activeFilter, setActiveFilter] = useState<
    "all" | "active" | "delivered" | "cancelled"
  >("all");

  if (!customer) {
    return (
      <LuxeEmptyState
        icon={<Package className="h-7 w-7" />}
        title="Sign in to see orders"
        body="Your order history lives in your account."
        action={{ label: "Sign in", href: `${base}?page=account-login` }}
      />
    );
  }

  const now = Date.now();
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

  const recentOrders: Order[] = [];
  const olderOrders: Order[] = [];

  orders.forEach((o) => {
    const placedAt = new Date(o.createdAt).getTime();
    if (now - placedAt <= THIRTY_DAYS) {
      recentOrders.push(o);
    } else {
      olderOrders.push(o);
    }
  });

  const filterFn = (o: Order) => {
    const s = (o.fulfillmentStatus || o.status || "processing").toLowerCase();
    if (activeFilter === "all") return true;
    if (activeFilter === "active") {
      return [
        "processing",
        "confirmed",
        "shipped",
        "out-for-delivery",
        "placed",
        "pending",
      ].includes(s);
    }
    if (activeFilter === "delivered")
      return s === "delivered" || s === "fulfilled";
    if (activeFilter === "cancelled")
      return s === "cancelled" || s === "failed";
    return true;
  };

  const filteredRecent = recentOrders.filter(filterFn);
  const filteredOlder = olderOrders.filter(filterFn);

  const counts = {
    all: orders.length,
    active: orders.filter((o) => {
      const s = (o.fulfillmentStatus || o.status || "").toLowerCase();
      return [
        "processing",
        "confirmed",
        "shipped",
        "out-for-delivery",
        "placed",
        "pending",
      ].includes(s);
    }).length,
    delivered: orders.filter((o) => {
      const s = (o.fulfillmentStatus || o.status || "").toLowerCase();
      return s === "delivered" || s === "fulfilled";
    }).length,
    cancelled: orders.filter((o) => {
      const s = (o.fulfillmentStatus || o.status || "").toLowerCase();
      return s === "cancelled" || s === "failed";
    }).length,
  };

  return (
    <section className="relative min-h-screen overflow-x-hidden bg-[#fffdf8]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[400px]">
        <div className="absolute -left-40 top-20 h-[400px] w-[400px] rounded-full bg-amber-500/5 blur-[140px]" />
        <div className="absolute -right-40 top-40 h-[350px] w-[350px] rounded-full bg-amber-500/10 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-5xl px-5 pt-10 pb-16 lg:px-10 lg:pt-14">
        <div className="border-b border-amber-200/70 pb-6">
          <div className="flex items-center gap-2">
            <span className="flex h-1.5 w-1.5 rounded-full bg-amber-700" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-stone-500">
              Order History
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-[clamp(2rem,5vw,3.5rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#292116]">
                Your <em className="italic font-normal text-amber-700">orders</em>
              </h1>
              <p className="mt-2 text-[13px] text-stone-700">
                {orders.length} {orders.length === 1 ? "order" : "orders"}{" "}
                placed
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {(
              [
                ["all", "All", counts.all],
                ["active", "Active", counts.active],
                ["delivered", "Delivered", counts.delivered],
                ["cancelled", "Cancelled", counts.cancelled],
              ] as const
            ).map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveFilter(id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.14em] transition-all duration-200 cursor-pointer ${
                  activeFilter === id
                    ? "border-amber-800 bg-[#292116] text-white"
                    : "border-amber-200/70 bg-white text-stone-700 hover:border-amber-800 hover:text-[#292116]"
                }`}
              >
                {label}
                <span
                  className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9.5px] font-bold ${
                    activeFilter === id
                      ? "bg-white/20 text-white"
                      : "bg-amber-50 text-stone-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-10">
          {filteredRecent.length === 0 && filteredOlder.length === 0 ? (
            <LuxeEmptyState
              icon={<Package className="h-7 w-7" />}
              title={
                activeFilter === "all"
                  ? "No orders yet"
                  : `No ${activeFilter} orders`
              }
              body={
                activeFilter === "all"
                  ? "When you place an order it will show up here."
                  : "Try a different filter."
              }
              action={
                activeFilter === "all"
                  ? { label: "Start shopping", href: `${base}?page=products` }
                  : undefined
              }
            />
          ) : (
            <>
              {filteredRecent.length > 0 && (
                <div>
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    <h2 className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#292116]">
                      Recent Orders
                    </h2>
                    <span className="text-[11px] text-stone-500">
                      ({filteredRecent.length})
                    </span>
                    <span className="flex-1 border-t border-dashed border-amber-200/70" />
                    <span className="text-[10px] uppercase tracking-[0.16em] text-stone-500">
                      Last 30 days
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {filteredRecent.map((o) => (
                      <OrderListCard key={o.id} order={o} base={base} />
                    ))}
                  </ul>
                </div>
              )}

              {filteredOlder.length > 0 && (
                <div>
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-2 w-2 rounded-full bg-stone/50" />
                    <h2 className="text-[11px] font-bold uppercase tracking-[0.24em] text-stone-500">
                      Older Orders
                    </h2>
                    <span className="text-[11px] text-stone-500">
                      ({filteredOlder.length})
                    </span>
                    <span className="flex-1 border-t border-dashed border-amber-200/70" />
                    <span className="text-[10px] uppercase tracking-[0.16em] text-stone-500">
                      Before last 30 days
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {filteredOlder.map((o) => (
                      <OrderListCard key={o.id} order={o} base={base} />
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function OrderListCard({ order, base }: { order: Order; base: string }) {
  const fetchedProductsMap = useFetchedVariantProducts(
    order.items || [],
    base
  );

  const status = String(
    order.fulfillmentStatus || order.status || "processing"
  ).toLowerCase();
  const statusInfo = getStatusInfo(status);
  const StatusIcon = statusInfo.icon;

  const itemCount =
    order.items?.reduce((s, i) => s + (i.qty || 1), 0) || 0;

  const resolvedItems = (order.items || []).map((it) => ({
    ...it,
    resolvedImage: getOrderItemImage(it, fetchedProductsMap),
  }));

  const previewImages = resolvedItems
    .filter((i) => i.resolvedImage)
    .slice(0, 3);

  const remaining = (order.items?.length || 0) - previewImages.length;

  return (
    <li className="group overflow-hidden rounded-2xl border border-amber-200/70 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-800/40 hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.12)]">
      <Link
        href={`${base}?page=order&order=${order.orderNumber}`}
        className="block cursor-pointer"
      >
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex min-w-0 shrink-0 items-center">
            <div className="flex -space-x-4 overflow-hidden py-2 pl-2">
              {previewImages.length > 0 ? (
                previewImages.map((it, i) => (
                  <div
                    key={i}
                    className="relative h-16 w-16 overflow-hidden rounded-xl border-2 border-white bg-amber-50 shadow-md ring-1 ring-line sm:h-20 sm:w-20"
                    style={{ zIndex: previewImages.length - i }}
                  >
                    <img
                      src={it.resolvedImage}
                      alt={it.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-amber-50 ring-1 ring-line sm:h-20 sm:w-20">
                  <ShoppingBag className="h-6 w-6 text-stone-500" />
                </div>
              )}
              {remaining > 0 && (
                <div className="relative flex h-16 w-16 items-center justify-center rounded-xl border-2 border-white bg-[#292116] text-[11px] font-bold text-white shadow-md sm:h-20 sm:w-20">
                  +{remaining}
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">
                Order
              </p>
              <span className="font-serif text-base font-bold text-[#292116]">
                #{order.orderNumber}
              </span>
            </div>

            <p className="mt-1.5 line-clamp-1 text-[13px] text-stone-700">
              {order.items
                ?.slice(0, 2)
                .map((i) => i.name)
                .join(", ")}
              {(order.items?.length || 0) > 2 && (
                <span className="text-stone-500">
                  {" "}
                  +{(order.items?.length || 0) - 2} more
                </span>
              )}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3 w-3" />
                {formatDate(order.createdAt)}
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-line sm:block" />
              <span className="flex items-center gap-1.5">
                <Box className="h-3 w-3" />
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] ${statusInfo.className}`}
            >
              <StatusIcon className="h-3 w-3" strokeWidth={2.4} />
              {statusInfo.label}
            </span>

            <div className="text-right">
              <p className="font-serif text-lg font-bold text-[#292116] tabular-nums sm:text-xl">
                {formatMoney(order.total)}
              </p>
            </div>
          </div>

          <div className="hidden items-center justify-center sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-200/70 text-stone-500 transition-all duration-300 group-hover:border-amber-800 group-hover:bg-[#292116] group-hover:text-white">
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </div>
          </div>
        </div>
      </Link>
    </li>
  );
}

export function AtelierOrderDetailPage({
  base,
  order,
}: {
  base: string;
  order: Order | null;
}) {
  const [copied, setCopied] = useState(false);

  const [itemFilter, setItemFilter] = useState<
    "all" | "not-reviewed" | "reviewed"
  >("all");
  const [reviewMap, setReviewMap] = useState<
    Record<string, { submitted: boolean }>
  >({});

  const fetchedProductsMap = useFetchedVariantProducts(
    order?.items || [],
    base
  );

  const indexedItems = useMemo(
    () => (order?.items || []).map((item, index) => ({ item, index })),
    [order?.items]
  );

  const handleReviewStateChange = useCallback(
    (key: string, state: { submitted: boolean; pending: boolean }) => {
      setReviewMap((prev) => {
        if (prev[key]?.submitted === state.submitted) return prev;
        return {
          ...prev,
          [key]: { submitted: state.submitted },
        };
      });
    },
    []
  );

  const status = String(
    order?.fulfillmentStatus || order?.status || "processing"
  ).toLowerCase();
  const isCancelled = status === "cancelled" || status === "failed";
  const isDelivered = status === "delivered" || status === "fulfilled";

  const reviewCounts = useMemo(() => {
    let reviewed = 0;
    let notReviewed = 0;

    if (!isDelivered || isCancelled) {
      return { all: indexedItems.length, notReviewed: 0, reviewed: 0 };
    }

    indexedItems.forEach(({ item, index }) => {
      const itemKey = `${order?.id || order?.orderNumber}:${item.productId}:${item.variant || index}`;
      if (reviewMap[itemKey]?.submitted) {
        reviewed += 1;
      } else {
        notReviewed += 1;
      }
    });

    return {
      all: indexedItems.length,
      notReviewed,
      reviewed,
    };
  }, [indexedItems, order?.id, order?.orderNumber, reviewMap, isDelivered, isCancelled]);

  const filteredItems = useMemo(() => {
    if (!isDelivered || isCancelled || itemFilter === "all") {
      return indexedItems;
    }

    return indexedItems.filter(({ item, index }) => {
      const itemKey = `${order?.id || order?.orderNumber}:${item.productId}:${item.variant || index}`;
      const isReviewed = reviewMap[itemKey]?.submitted === true;

      if (itemFilter === "reviewed") return isReviewed;
      if (itemFilter === "not-reviewed") return !isReviewed;
      return true;
    });
  }, [indexedItems, order?.id, order?.orderNumber, itemFilter, reviewMap, isDelivered, isCancelled]);

  if (!order) {
    return (
      <section className="bg-[#fffdf8]">
        <div className="mx-auto max-w-3xl px-5 py-20 lg:py-28">
          <LuxeEmptyState
            icon={<Package className="h-7 w-7" />}
            title="Order not found"
            body="We couldn't find this order. It may have been removed."
            action={{
              label: "View all orders",
              href: `${base}?page=orders`,
            }}
          />
        </div>
      </section>
    );
  }

  const storeSlug = extractStoreSlugFromBase(base);
  const statusInfo = getStatusInfo(status);
  const StatusIcon = statusInfo.icon;
  const itemCount =
    order.items?.reduce((s, i) => s + (i.qty || 1), 0) || 0;

  const copyTracking = async () => {
    if (!order.trackingNumber || !navigator.clipboard?.writeText) return;

    try {
      await navigator.clipboard.writeText(order.trackingNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const actualSubtotal =
    order.subtotal ??
    order.items?.reduce((acc, item) => acc + item.price * item.qty, 0) ??
    order.total;
  const discountAmt = order.discount || 0;
  const shippingAmt = order.shipping || 0;
  const finalTotal = actualSubtotal - discountAmt + shippingAmt;

  return (
    <section className="relative min-h-screen overflow-x-hidden bg-[#fffdf8]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[400px]">
        <div className="absolute -left-40 top-20 h-[400px] w-[400px] rounded-full bg-amber-500/5 blur-[140px]" />
        <div className="absolute -right-40 top-40 h-[350px] w-[350px] rounded-full bg-amber-500/10 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-5xl px-5 pt-10 pb-16 lg:px-10 lg:pt-14">
        <Link
          href={`${base}?page=orders`}
          className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500 transition hover:text-[#292116] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
          Back to orders
        </Link>

        <div className="mt-8 border-b border-amber-200/70 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                Order #{order.orderNumber}
              </p>
              <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#292116]">
                {isCancelled ? (
                  <>
                    Order{" "}
                    <em className="italic font-normal text-red-500">
                      cancelled
                    </em>
                  </>
                ) : (
                  <>
                    Order{" "}
                    <em className="italic font-normal text-amber-700">
                      {statusInfo.label.toLowerCase()}
                    </em>
                  </>
                )}
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone-700">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(order.createdAt)}
                </span>
                <span className="h-1 w-1 rounded-full bg-line" />
                <span className="flex items-center gap-1.5">
                  <Box className="h-3.5 w-3.5" />
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.1em] ${statusInfo.className}`}
            >
              <StatusIcon className="h-4 w-4" strokeWidth={2.4} />
              {statusInfo.label}
            </span>
          </div>
        </div>

        {!isCancelled && (
          <div className="mt-8 rounded-2xl border border-amber-200/70 bg-white p-6 sm:p-8">
            <OrderTimeline
              status={status}
              createdAt={order.createdAt}
              updatedAt={order.updatedAt}
              estimatedDelivery={order.estimatedDelivery}
            />
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-amber-200/70 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-700" strokeWidth={2.2} />
            <p className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-stone-500">
              Items ({order.items?.length || 0})
            </p>
          </div>

          {!isCancelled && isDelivered && (
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "All", reviewCounts.all],
                  ["not-reviewed", "Not Reviewed", reviewCounts.notReviewed],
                  ["reviewed", "Reviewed", reviewCounts.reviewed],
                ] as const
              ).map(([id, label, cnt]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setItemFilter(id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10.5px] font-bold transition ${
                    itemFilter === id
                      ? "border-amber-800 bg-[#292116] text-white"
                      : "border-amber-200/70 bg-white text-stone-700 hover:border-amber-800 hover:text-[#292116]"
                  }`}
                >
                  <span>{label}</span>
                  <span className="opacity-75">({cnt})</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-amber-200/70 bg-white">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 mb-4">
                <Search className="h-5 w-5 text-stone-500" />
              </div>
              <p className="text-sm font-semibold text-[#292116]">No items found</p>
              <p className="mt-1 text-xs text-stone-700 max-w-xs">
                There are no items matching the &quot;
                {itemFilter.replace("-", " ")}&quot; filter in this order.
              </p>
              <button
                type="button"
                onClick={() => setItemFilter("all")}
                className="mt-4 text-[11px] font-bold uppercase tracking-wider text-amber-700 hover:underline"
              >
                Clear Filter
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {filteredItems.map(({ item, index }) => {
                const itemImg = getOrderItemImage(item, fetchedProductsMap);
                const itemHref = buildOrderItemProductHref(
                  base,
                  item,
                  fetchedProductsMap
                );
                const itemKey = `${order.id || order.orderNumber}:${item.productId}:${item.variant || index}`;

                return (
                  <li
                    key={itemKey}
                    className="group p-5 transition hover:bg-[#fffdf8]/40 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center gap-4">
                      <Link
                        href={itemHref}
                        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-amber-200/70 bg-amber-50 sm:h-28 sm:w-24 cursor-pointer"
                      >
                        {itemImg ? (
                          <img
                            src={itemImg}
                            alt={item.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ShoppingBag className="h-6 w-6 text-stone-500" />
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={itemHref}
                          className="line-clamp-2 font-serif text-[14px] font-semibold text-[#292116] transition hover:text-amber-700 sm:text-[15px]"
                        >
                          {item.name}
                        </Link>
                        {item.variant && (
                          <p className="mt-0.5 text-[11.5px] text-stone-500">
                            {item.variant}
                          </p>
                        )}
                        <p className="mt-2 text-[11.5px] text-stone-500">
                          Qty:{" "}
                          <span className="font-semibold text-[#292116]">
                            {item.qty}
                          </span>{" "}
                          × {formatMoney(item.price)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-serif text-base font-bold text-[#292116] tabular-nums sm:text-lg">
                          {formatMoney(item.price * item.qty)}
                        </p>
                      </div>
                    </div>

                    {!isCancelled && isDelivered && (
                      <LuxeOrderItemReviewSection
                        slug={storeSlug}
                        itemKey={itemKey}
                        orderId={order.id}
                        orderNumber={order.orderNumber}
                        productId={item.productId}
                        productName={item.name}
                        variantLabel={item.variant || ""}
                        authorName={
                          order.customerName ||
                          order.address?.name ||
                          "Verified Customer"
                        }
                        authorEmail={order.customerEmail || ""}
                        isDelivered={isDelivered}
                        isCancelled={isCancelled}
                        onStateChange={handleReviewStateChange}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {filteredItems.length > 0 && (
            <div className="border-t border-amber-200/70 bg-[#fffdf8]/50 px-6 py-5">
              <dl className="ml-auto max-w-xs space-y-2.5 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-stone-700">Subtotal</dt>
                  <dd className="font-semibold text-[#292116] tabular-nums">
                    {formatMoney(actualSubtotal)}
                  </dd>
                </div>

                {shippingAmt > 0 ? (
                  <div className="flex justify-between">
                    <dt className="text-stone-700">Shipping</dt>
                    <dd className="font-semibold text-[#292116] tabular-nums">
                      {formatMoney(shippingAmt)}
                    </dd>
                  </div>
                ) : (
                  <div className="flex justify-between">
                    <dt className="text-stone-700">Shipping</dt>
                    <dd className="font-semibold text-amber-700">Free</dd>
                  </div>
                )}

                {discountAmt > 0 && (
                  <div className="flex justify-between text-amber-700">
                    <dt>Discount</dt>
                    <dd className="font-semibold tabular-nums">
                      −{formatMoney(discountAmt)}
                    </dd>
                  </div>
                )}

                <div className="flex items-baseline justify-between border-t border-amber-200/70 pt-3">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-stone-500">
                    Total
                  </dt>
                  <dd className="font-serif text-2xl font-bold text-[#292116] tabular-nums">
                    {formatMoney(finalTotal > 0 ? finalTotal : order.total)}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-amber-200/70 bg-white">
            <div className="flex items-center gap-2 border-b border-amber-200/70 bg-gradient-to-r from-accent/5 to-transparent px-5 py-3.5">
              <MapPin className="h-3.5 w-3.5 text-amber-700" strokeWidth={2.2} />
              <p className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-stone-500">
                Delivery Details
              </p>
            </div>

            <div className="space-y-4 p-5 text-[13px]">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50">
                  <Home className="h-3.5 w-3.5 text-[#292116]" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-[#292116]">
                    {order.customerName || order.address?.name || "Customer"}
                  </p>
                  <p className="mt-0.5 text-stone-700">
                    {order.address?.line1 || order.address?.address || "—"}
                  </p>
                  {order.address?.city && (
                    <p className="text-stone-700">
                      {order.address.city}
                      {order.address.pincode && `, ${order.address.pincode}`}
                    </p>
                  )}
                </div>
              </div>

              {order.customerPhone && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50">
                    <Phone className="h-3.5 w-3.5 text-[#292116]" strokeWidth={1.8} />
                  </div>
                  <p className="text-stone-700">{order.customerPhone}</p>
                </div>
              )}

              {order.customerEmail && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50">
                    <Mail className="h-3.5 w-3.5 text-[#292116]" strokeWidth={1.8} />
                  </div>
                  <p className="truncate text-stone-700">
                    {order.customerEmail}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-amber-200/70 bg-white">
            <div className="flex items-center gap-2 border-b border-amber-200/70 bg-gradient-to-r from-accent/5 to-transparent px-5 py-3.5">
              <Truck className="h-3.5 w-3.5 text-amber-700" strokeWidth={2.2} />
              <p className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-stone-500">
                Tracking &amp; Payment
              </p>
            </div>

            <div className="space-y-4 p-5 text-[13px]">
              {order.trackingNumber ? (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
                    Tracking Number
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <code className="flex-1 truncate rounded-lg border border-amber-200/70 bg-[#fffdf8] px-3 py-2 text-[12px] font-mono text-[#292116]">
                      {order.trackingNumber}
                    </code>
                    <button
                      onClick={copyTracking}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200/70 text-stone-500 transition hover:border-amber-800 hover:text-[#292116] cursor-pointer"
                      aria-label="Copy tracking"
                    >
                      {copied ? (
                        <Check
                          className="h-3.5 w-3.5 text-emerald-600"
                          strokeWidth={2.4}
                        />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={2} />
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[12.5px] italic text-stone-500">
                  Tracking will appear once shipped.
                </p>
              )}

              {order.estimatedDelivery && !isCancelled && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
                    Estimated Delivery
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50">
                      <Calendar
                        className="h-3.5 w-3.5 text-[#292116]"
                        strokeWidth={1.8}
                      />
                    </div>
                    <p className="font-semibold text-[#292116]">
                      {formatDate(order.estimatedDelivery)}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 border-t border-amber-200/70 pt-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50">
                  <CreditCard
                    className="h-3.5 w-3.5 text-[#292116]"
                    strokeWidth={1.8}
                  />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
                    Payment Status
                  </p>
                  <p className="mt-0.5 font-semibold capitalize text-[#292116]">
                    {order.paymentStatus || "Pending"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-amber-200/70 bg-white p-6 sm:flex-row">
          <div>
            <p className="font-serif font-semibold text-[#292116]">
              Need help with this order?
            </p>
            <p className="mt-1 text-[13px] text-stone-700">
              Our team is here to assist you.
            </p>
          </div>
          <Link
            href={`${base}?page=contact`}
            className="group inline-flex items-center gap-2 rounded-xl bg-[#292116] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-amber-700 cursor-pointer"
          >
            Contact Support
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
              strokeWidth={2.4}
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

function OrderTimeline({
  status,
  createdAt,
  updatedAt,
  estimatedDelivery,
}: {
  status: string;
  createdAt: string;
  updatedAt?: string;
  estimatedDelivery?: string;
}) {
  void updatedAt;
  const s = status.toLowerCase();

  let activeIndex = 1;
  if (s === "placed" || s === "pending") activeIndex = 0;
  else if (s === "processing" || s === "confirmed") activeIndex = 1;
  else if (s === "shipped" || s === "out-for-delivery") activeIndex = 2;
  else if (s === "delivered" || s === "fulfilled") activeIndex = 3;

  const steps = [
    {
      key: "placed",
      label: "Order Placed",
      icon: Package,
      date: formatDate(createdAt),
    },
    {
      key: "processing",
      label: "Processing",
      icon: Clock,
      date: activeIndex >= 1 ? "Confirmed" : "",
    },
    {
      key: "shipped",
      label: "Shipped",
      icon: Truck,
      date: activeIndex >= 2 ? "In transit" : "",
    },
    {
      key: "delivered",
      label: "Delivered",
      icon: CheckCircle2,
      date:
        activeIndex >= 3
          ? "Delivered"
          : estimatedDelivery
            ? `Est. ${formatDate(estimatedDelivery)}`
            : "",
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5 text-amber-700" strokeWidth={2.2} />
        <p className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-stone-500">
          Order Progress
        </p>
      </div>

      <div className="relative mt-8 hidden sm:block">
        <div className="absolute left-0 right-0 top-5 h-0.5 bg-line" />
        <div
          className="absolute left-0 top-5 h-0.5 bg-amber-700 transition-all duration-700"
          style={{
            width: `${(activeIndex / (steps.length - 1)) * 100}%`,
          }}
        />

        <div className="relative flex items-start justify-between">
          {steps.map((step, i) => {
            const Icon = step.icon;
            const isDone = i <= activeIndex;
            const isActive = i === activeIndex;

            return (
              <div
                key={step.key}
                className="relative z-10 flex flex-1 flex-col items-center gap-3 text-center"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                    isDone
                      ? "border-accent bg-amber-700 text-white"
                      : "border-amber-200/70 bg-white text-stone-500"
                  } ${
                    isActive ? "scale-110 shadow-lg ring-4 ring-accent/20" : ""
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.2} />
                </div>

                <div>
                  <p
                    className={`text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                      isDone ? "text-[#292116]" : "text-stone-500"
                    }`}
                  >
                    {step.label}
                  </p>
                  {step.date && (
                    <p className="mt-1 text-[10px] text-stone-500">{step.date}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 space-y-4 sm:hidden">
        {steps.map((step, i) => {
          const Icon = step.icon;
          const isDone = i <= activeIndex;
          const isActive = i === activeIndex;

          return (
            <div key={step.key} className="flex items-start gap-4">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                  isDone
                    ? "border-accent bg-amber-700 text-white"
                    : "border-amber-200/70 bg-white text-stone-500"
                } ${isActive ? "scale-110 ring-4 ring-accent/20" : ""}`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.2} />
              </div>
              <div className="pt-1">
                <p
                  className={`text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                    isDone ? "text-[#292116]" : "text-stone-500"
                  }`}
                >
                  {step.label}
                </p>
                {step.date && (
                  <p className="mt-1 text-[10px] text-stone-500">{step.date}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function getStatusInfo(status: string) {
  const s = status.toLowerCase();

  if (s === "delivered" || s === "fulfilled") {
    return {
      label: "Delivered",
      icon: CheckCircle2,
      className: "bg-emerald-100 text-emerald-800",
    };
  }
  if (s === "shipped" || s === "out-for-delivery") {
    return {
      label: "Shipped",
      icon: Truck,
      className: "bg-blue-100 text-blue-800",
    };
  }
  if (s === "cancelled" || s === "failed") {
    return {
      label: "Cancelled",
      icon: XCircle,
      className: "bg-red-100 text-red-800",
    };
  }
  if (s === "confirmed" || s === "placed") {
    return {
      label: "Confirmed",
      icon: CheckCircle2,
      className: "bg-emerald-100 text-emerald-800",
    };
  }
  return {
    label: "Processing",
    icon: Clock,
    className: "bg-amber-100 text-amber-800",
  };
}


// ======================================================
// LUXE TEMPLATE ADAPTERS
// These exports match src/templates/fashion/luxe/Template.tsx.
// ======================================================

type LuxeOrderPageProps = {
  slug: string;
  store: any;
  orderId: string;
  order: Order | null;
};

type LuxeOrdersListPageProps = {
  slug: string;
  store: any;
  customer: Customer;
  orders?: Order[];
};

function resolveLuxeOrderBase(slug: string, store: any): string {
  const resolvedSlug =
    slug && slug !== "undefined" ? slug : store?.slug || "";
  return resolvedSlug ? `/store/${resolvedSlug}` : "";
}

export function FashionOrdersListPage({
  slug,
  store,
  customer,
  orders = [],
}: LuxeOrdersListPageProps) {
  const base = resolveLuxeOrderBase(slug, store);

  return (
    <AtelierOrdersPage
      base={base}
      customer={customer}
      orders={orders}
    />
  );
}

export function FashionOrderPage({
  slug,
  store,
  orderId,
  order,
}: LuxeOrderPageProps) {
  const base = resolveLuxeOrderBase(slug, store);

  // The order object is already resolved by the store page loader.
  // Keep orderId in the public props to match the existing Luxe Template API.
  void orderId;

  return (
    <AtelierOrderDetailPage
      base={base}
      order={order}
    />
  );
}

// Optional aliases for code that prefers Luxe-prefixed names.
export const LuxeOrdersListPage = FashionOrdersListPage;
export const LuxeOrderPage = FashionOrderPage;
