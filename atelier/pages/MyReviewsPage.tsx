"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  CornerDownRight,
  Package,
  Search,
  ShoppingBag,
  Star,
} from "lucide-react";
import { EmptyState } from "../ui/primitives";

type Customer = {
  id: number | string;
  name: string;
  email: string;
} | null;

type CustomerReviewItem = {
  id: string;
  productId: string;
  productName?: string;
  productImage?: string;
  orderNumber?: string;
  variantLabel?: string;
  rating: number;
  title?: string;
  comment: string;
  adminReply?: string | null;
  adminRepliedAt?: string | null;
  createdAt?: string;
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

export function AtelierMyReviewsPage({
  base,
  slug: propSlug,
  customer: propCustomer,
  initialReviews = [],
}: {
  base: string;
  slug?: string;
  customer: Customer;
  initialReviews?: CustomerReviewItem[];
}) {
  const [resolvedCustomer, setResolvedCustomer] =
    useState<Customer>(propCustomer);
  const [authChecked, setAuthChecked] = useState<boolean>(
    Boolean(propCustomer)
  );
  const [reviews, setReviews] =
    useState<CustomerReviewItem[]>(initialReviews);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");

  const slug = propSlug || extractStoreSlugFromBase(base);

  useEffect(() => {
    if (propCustomer) {
      setResolvedCustomer(propCustomer);
      setAuthChecked(true);
    }
  }, [propCustomer]);

  const loadMyReviews = useCallback(async () => {
    setLoading(true);
    try {
      let activeCust = propCustomer;

      // If parent router didn't pass customer for ?page=my-reviews, verify active session cookie
      if (!activeCust) {
        const sessionUrls = [
          `/api/customer/me?slug=${encodeURIComponent(slug)}`,
          `/api/customer/profile?slug=${encodeURIComponent(slug)}`,
        ];
        for (const sUrl of sessionUrls) {
          try {
            const sRes = await fetch(sUrl, { cache: "no-store" });
            if (!sRes.ok) continue;
            const sData = await sRes.json().catch(() => ({}));
            const c = sData?.customer ?? sData?.user ?? sData?.data ?? null;
            if (c && (c.email || c.id)) {
              activeCust = c;
              setResolvedCustomer(c);
              break;
            }
          } catch {}
        }
      }

      const qs = new URLSearchParams({ slug, scope: "my" });
      if (activeCust?.email) qs.set("email", String(activeCust.email));
      if (activeCust?.id) qs.set("customerId", String(activeCust.id));

      // GET /api/reviews?slug=...&scope=my also reads session cookie directly on the server
      const urls = [
        `/api/reviews?${qs.toString()}`,
        `/api/db/reviews?${qs.toString()}`,
      ];

      for (const url of urls) {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) continue;
        const data = await res.json().catch(() => ({}));
        const list = data?.reviews ?? data?.data?.reviews ?? null;
        if (Array.isArray(list)) {
          setReviews(list);
          if (!activeCust && list.length > 0) {
            const first: any = list[0];
            setResolvedCustomer({
              id: first.customerId || "member",
              name: first.authorName || "Member",
              email: first.authorEmail || "",
            });
          }
          break;
        }
      }
    } catch {
      // keep existing state
    } finally {
      setAuthChecked(true);
      setLoading(false);
    }
  }, [propCustomer, slug]);

  useEffect(() => {
    loadMyReviews();
  }, [loadMyReviews]);

  if (!authChecked || loading) {
    return (
      <section className="min-h-[60vh] bg-bone">
        <div className="mx-auto max-w-5xl px-5 py-16 lg:px-10">
          <div className="rounded-2xl border border-line bg-white p-8 text-center text-xs text-stone">
            Loading your reviews...
          </div>
        </div>
      </section>
    );
  }

  if (!resolvedCustomer && reviews.length === 0) {
    return (
      <EmptyState
        icon={<Star className="h-7 w-7" />}
        title="Sign in to view your reviews"
        body="See all products you've reviewed and store responses in one place."
        action={{
          label: "Sign in",
          href: `${base}?page=account-login&redirect=${encodeURIComponent(
            `${base}?page=my-reviews`
          )}`,
        }}
      />
    );
  }

  const visibleReviews = reviews.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const hay = `${r.productName || ""} ${r.variantLabel || ""} ${r.orderNumber || ""} ${r.title || ""} ${r.comment || ""}`.toLowerCase();
    return hay.includes(q);
  });

  return (
    <section className="relative min-h-screen bg-bone pb-16">
      <div className="mx-auto max-w-5xl px-5 pt-10 lg:px-10 lg:pt-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`${base}?page=orders`}
            className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
            Back to orders
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-stone">
              Verified Purchases
            </p>
            <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,3rem)] font-medium leading-[1.05] text-ink">
              My <em className="italic font-normal text-accent">Reviews</em>
            </h1>
            <p className="mt-1.5 text-xs text-graphite">
              {reviews.length}{" "}
              {reviews.length === 1 ? "product reviewed" : "products reviewed"}
              {resolvedCustomer?.name ? (
                <>
                  {" "}
                  by{" "}
                  <span className="font-semibold text-ink">
                    {resolvedCustomer.name}
                  </span>
                </>
              ) : null}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-stone" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reviewed products..."
              className="w-full rounded-xl border border-line bg-white py-2 pr-3 pl-8 text-xs text-ink outline-none focus:border-ink"
            />
          </div>
        </div>

        <div className="mt-8">
          {visibleReviews.length === 0 ? (
            <EmptyState
              icon={<Package className="h-7 w-7" />}
              title={
                reviews.length === 0
                  ? "No reviews submitted yet"
                  : "No matching reviews"
              }
              body={
                reviews.length === 0
                  ? "Once your orders are delivered, you can review your items from Order Details."
                  : "Try a different product name or order number."
              }
              action={{
                label: "View My Orders",
                href: `${base}?page=orders`,
              }}
            />
          ) : (
            <div className="space-y-4">
              {visibleReviews.map((rev) => {
                const productHref = `${base}?page=product&product=${encodeURIComponent(
                  String(rev.productId)
                )}`;

                return (
                  <article
                    key={rev.id}
                    className="rounded-2xl border border-line bg-white p-5 sm:p-6 shadow-2xs space-y-4"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-4 min-w-0">
                        <Link
                          href={productHref}
                          className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-bone-2"
                        >
                          {rev.productImage ? (
                            <img
                              src={rev.productImage}
                              alt={rev.productName || "Product"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-stone">
                              <ShoppingBag className="h-5 w-5" />
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0 space-y-1">
                          <Link
                            href={productHref}
                            className="line-clamp-1 font-display text-base font-semibold text-ink hover:text-accent transition"
                          >
                            {rev.productName || "Product"}
                          </Link>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone">
                            {rev.variantLabel && (
                              <span className="rounded-md bg-bone px-2 py-0.5 font-medium text-graphite">
                                {rev.variantLabel}
                              </span>
                            )}
                            {rev.orderNumber && (
                              <span>Order #{rev.orderNumber}</span>
                            )}
                            {rev.createdAt && (
                              <>
                                <span>•</span>
                                <span>
                                  {new Date(rev.createdAt).toLocaleDateString(
                                    "en-IN",
                                    {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    }
                                  )}
                                </span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-2 pt-0.5">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <Star
                                  key={n}
                                  className={`h-3.5 w-3.5 ${
                                    n <= Number(rev.rating || 0)
                                      ? "fill-amber-400 text-amber-400"
                                      : "fill-line text-line"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {rev.orderNumber && (
                          <Link
                            href={`${base}?page=order&order=${encodeURIComponent(
                              rev.orderNumber
                            )}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-line bg-bone px-3 py-2 text-[11px] font-semibold text-ink hover:border-ink"
                          >
                            Order
                          </Link>
                        )}
                        <Link
                          href={productHref}
                          className="inline-flex items-center gap-1 rounded-xl bg-ink px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-accent transition"
                        >
                          <span>View Product</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>

                    <div className="rounded-xl bg-bone/60 px-4 py-3 text-xs text-graphite space-y-1">
                      {rev.title && (
                        <div className="font-bold text-ink">{rev.title}</div>
                      )}
                      <p className="leading-relaxed">{rev.comment}</p>
                    </div>

                    {rev.adminReply && (
                      <div className="flex items-start gap-2 rounded-xl border border-line bg-white px-4 py-3 text-xs text-graphite">
                        <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
                        <div>
                          <span className="font-semibold text-ink">
                            Store Reply:{" "}
                          </span>
                          <span>{rev.adminReply}</span>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AtelierMyReviewsPage;