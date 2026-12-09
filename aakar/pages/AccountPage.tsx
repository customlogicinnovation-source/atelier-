// src/templates/fashion/aakar/pages/AccountPage.tsx

"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Heart,
  LogOut,
  Package,
  CreditCard,
  ShoppingBag,
  Eye,
  EyeOff,
  Check,
  X,
  AlertCircle,
  Phone,
  Sparkles,
  Mail,
  Lock,
  User,
  Pencil,
  Search,
  ShieldCheck,
  Star,
  CornerDownRight,
} from "lucide-react";
import { formatMoney, formatDate } from "@/lib/format";
import { EmptyState, PageHeader } from "../ui/primitives";
import { useWishlist } from "@/components/wishlist";
import { useStockContext } from "@/components/stock";
import { ProductCard } from "../ui/ProductCard";
import type { UIProduct } from "@/lib/store-data";

type OrderSummary = {
  id: string;
  orderNumber: string;
  status: string;
  fulfillmentStatus?: string;
  total: number;
  createdAt: string;
  items: any[];
};

type CustomerReviewSummary = {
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
  createdAt?: string;
};

function resolveStoreSlugFromProps(slug?: string, base?: string): string {
  if (slug && String(slug).trim()) return String(slug).trim();
  const match = String(base || "").match(/\/store\/([^/?#]+)/i);
  if (match?.[1]) {
    try {
      return decodeURIComponent(match[1]).trim();
    } catch {
      return match[1].trim();
    }
  }
  return "";
}

export function AakarAccountPage({
  base,
  slug,
  customer,
  mode,
  redirect,
  orders = [],
  storeName,
}: any) {
  const router = useRouter();
  const wish = useWishlist();

  const resolvedSlug = useMemo(
    () => resolveStoreSlugFromProps(slug, base),
    [slug, base]
  );

  const [currentCustomer, setCurrentCustomer] = useState(customer);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(customer?.name || "");
  const [editPhone, setEditPhone] = useState(
    (customer?.phone || customer?.contact || "").replace(/\D/g, "").slice(-10)
  );
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [myReviews, setMyReviews] = useState<CustomerReviewSummary[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(false);

  useEffect(() => {
    setCurrentCustomer(customer);
    setEditName(customer?.name || "");
    setEditPhone(
      (customer?.phone || customer?.contact || "").replace(/\D/g, "").slice(-10)
    );
  }, [customer]);

  const loadMyReviews = useCallback(async () => {
    if (!currentCustomer || (!currentCustomer.email && !currentCustomer.id)) {
      setMyReviews([]);
      return;
    }

    setReviewsLoading(true);
    try {
      const qs = new URLSearchParams({ scope: "my" });
      if (resolvedSlug) qs.set("slug", resolvedSlug);
      if (currentCustomer.email) qs.set("email", String(currentCustomer.email));
      if (currentCustomer.id) qs.set("customerId", String(currentCustomer.id));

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
          setMyReviews(list);
          break;
        }
      }
    } catch {
      // keep existing state
    } finally {
      setReviewsLoading(false);
    }
  }, [currentCustomer, resolvedSlug]);

  useEffect(() => {
    loadMyReviews();
  }, [loadMyReviews]);

  const filteredOrders = useMemo(() => {
    return (orders as OrderSummary[]).filter((o) => {
      const rawStatus = String(
        o.fulfillmentStatus || o.status || "processing"
      ).toLowerCase();
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "delivered" &&
          (rawStatus === "delivered" || rawStatus === "fulfilled")) ||
        (statusFilter === "shipped" &&
          (rawStatus === "shipped" || rawStatus === "out-for-delivery")) ||
        (statusFilter === "cancelled" &&
          (rawStatus === "cancelled" || rawStatus === "failed")) ||
        (statusFilter === "processing" &&
          ![
            "delivered",
            "fulfilled",
            "shipped",
            "out-for-delivery",
            "cancelled",
            "failed",
          ].includes(rawStatus));

      const q = orderSearch.trim().toLowerCase();
      const matchesQuery =
        !q || String(o.orderNumber || "").toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [orders, orderSearch, statusFilter]);

  if (!currentCustomer) {
    if (mode === "dashboard") {
      return (
        <section className="relative min-h-screen overflow-hidden bg-bone">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 top-1/4 h-[600px] w-[600px] rounded-full bg-accent/5 blur-[140px]" />
            <div className="absolute -right-40 bottom-1/4 h-[500px] w-[500px] rounded-full bg-accent/8 blur-[140px]" />
          </div>

          <div className="relative grid min-h-screen lg:grid-cols-2">
            <div className="flex flex-col justify-center px-5 py-16 sm:px-10 lg:px-20">
              <div className="mx-auto w-full max-w-lg animate-[aakarCardUp_420ms_cubic-bezier(0.22,1,0.36,1)_both] lg:mx-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone">
                  account
                </p>
                <h1 className="mt-4 font-display text-[clamp(2.25rem,6vw,5rem)] font-medium leading-[0.98] tracking-[-0.03em] text-ink">
                  welcome to{" "}
                  <em className="italic font-normal text-accent">
                    {storeName}
                  </em>
                </h1>
                <p className="mt-6 text-[15px] leading-relaxed text-graphite">
                  sign in to access your orders, saved silhouettes, and private
                  Aakar releases.
                </p>
                <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link
                    href={`${base}?page=account-login`}
                    className="group inline-flex cursor-pointer items-center justify-center gap-3 rounded-full bg-ink px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white shadow-md transition-all duration-300 hover:scale-[1.02] hover:bg-accent"
                  >
                    sign in
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href={`${base}?page=account-register`}
                    className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-full border border-ink bg-white px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink transition-all duration-300 hover:bg-ink hover:text-white"
                  >
                    create account
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative hidden overflow-hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-end">
              <div className="pointer-events-none absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-accent/20 blur-[140px]" />
              <div className="relative">
                <Sparkles className="h-8 w-8 text-accent" strokeWidth={1.5} />
                <p className="mt-6 font-display text-3xl leading-tight xl:text-4xl">
                  &ldquo;members see every capsule{" "}
                  <em className="italic text-accent">48 hours</em> before
                  anyone else.&rdquo;
                </p>
                <p className="mt-6 text-sm uppercase tracking-[0.22em] text-white/50">
                  {storeName} · private circle
                </p>
              </div>
            </div>
          </div>
        </section>
      );
    }
    return (
      <AuthForm
        mode={mode}
        slug={resolvedSlug}
        base={base}
        redirect={redirect}
        storeName={storeName}
      />
    );
  }

  const customerPhoneDisplay =
    currentCustomer.phone || currentCustomer.contact || "";
  const firstName = (currentCustomer.name || "member").split(" ")[0];
  const avatarInitial = (currentCustomer.name || "M").charAt(0).toUpperCase();
  const totalSpend = orders.reduce(
    (s: number, o: OrderSummary) => s + Number(o.total || 0),
    0
  );

  const handleLogout = async () => {
    try {
      await fetch(`/api/customer/logout?slug=${resolvedSlug}`, {
        method: "POST",
      });
    } catch (err) {
      console.error("[logout] error:", err);
    } finally {
      setCurrentCustomer(null);
      router.replace(`${base}?page=account-login`);
      router.refresh();
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    const trimmedName = editName.trim();
    const digitsPhone = editPhone.replace(/\D/g, "").slice(-10);

    if (trimmedName.length < 2) {
      setProfileError("full name must be at least 2 characters.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(digitsPhone)) {
      setProfileError("please enter a valid 10-digit mobile number.");
      return;
    }

    setProfileSaving(true);
    try {
      const fullPhone = `+91${digitsPhone}`;
      const res = await fetch(`/api/customer/profile?slug=${resolvedSlug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          phone: fullPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "failed to update profile");

      setCurrentCustomer((prev: any) => ({
        ...prev,
        name: trimmedName,
        phone: fullPhone,
        contact: fullPhone,
      }));
      setIsEditingProfile(false);
      setProfileSuccess("profile details updated.");
      router.refresh();
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "failed to update profile"
      );
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <section className="min-h-screen bg-bone">
      <PageHeader
        title={`Hi, ${firstName}`}
        meta={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditName(currentCustomer.name || "");
                setEditPhone(
                  customerPhoneDisplay.replace(/\D/g, "").slice(-10)
                );
                setProfileError("");
                setProfileSuccess("");
                setIsEditingProfile((v) => !v);
              }}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink shadow-2xs transition hover:border-ink"
            >
              <Pencil className="h-3.5 w-3.5 text-accent" /> edit profile
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent"
            >
              <LogOut className="h-3.5 w-3.5" /> sign out
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        {profileSuccess && (
          <div className="mb-6 flex animate-[aakarFadeDown_220ms_cubic-bezier(0.22,1,0.36,1)_both] items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              {profileSuccess}
            </span>
            <button
              type="button"
              onClick={() => setProfileSuccess("")}
              className="cursor-pointer text-emerald-700 hover:text-emerald-950"
              aria-label="dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-lg sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/25 blur-3xl" />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent/70 font-display text-xl font-bold text-white shadow-md">
                  {avatarInitial}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
                    verified collector
                  </p>
                  <h2 className="mt-0.5 truncate font-display text-xl font-medium text-white">
                    {currentCustomer.name}
                  </h2>
                </div>
              </div>
            </div>

            <div className="relative mt-6 space-y-2.5 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="truncate text-xs text-white/90">
                    {currentCustomer.email}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="truncate text-xs text-white/90">
                    {customerPhoneDisplay || "No mobile number added"}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-6 flex items-center justify-between pt-2 text-[10px] uppercase tracking-[0.2em] text-white/45">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {storeName} circle
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditName(currentCustomer.name || "");
                  setEditPhone(
                    customerPhoneDisplay.replace(/\D/g, "").slice(-10)
                  );
                  setProfileError("");
                  setProfileSuccess("");
                  setIsEditingProfile(true);
                }}
                className="cursor-pointer font-semibold text-accent hover:underline"
              >
                update details →
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "orders",
                  value: orders.length,
                  sub: "lifetime orders",
                  Icon: Package,
                },
                {
                  label: "total spend",
                  value: formatMoney(totalSpend),
                  sub: "net order value",
                  Icon: CreditCard,
                },
                {
                  label: "wishlist",
                  value: wish.ids.length,
                  sub: "saved pieces",
                  Icon: Heart,
                },
                {
                  label: "my reviews",
                  value: myReviews.length,
                  sub: "submitted reviews",
                  Icon: Star,
                },
              ].map(({ label, value, sub, Icon }) => (
                <div
                  key={label}
                  className="group rounded-2xl border border-line bg-white p-5 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-ink sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-stone">
                      {label}
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-bone text-ink transition group-hover:bg-ink group-hover:text-white">
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </div>
                  </div>
                  <p className="mt-4 font-display text-3xl font-medium tabular-nums text-ink sm:text-4xl">
                    {value}
                  </p>
                  <p className="mt-1 text-[11px] text-stone">{sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "all orders",
                  desc: "track & inspect shipments",
                  href: `${base}?page=orders`,
                  icon: Package,
                },
                {
                  label: "my reviews",
                  desc: "see all reviewed products",
                  href: `${base}?page=my-reviews`,
                  icon: Star,
                },
                {
                  label: "my wishlist",
                  desc: "revisit saved favorites",
                  href: `${base}?page=wishlist`,
                  icon: Heart,
                },
                {
                  label: "continue shopping",
                  desc: "explore latest collection",
                  href: `${base}?page=products`,
                  icon: ShoppingBag,
                },
              ].map(({ label, desc, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="group flex cursor-pointer items-center justify-between rounded-2xl border border-line bg-white p-5 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-ink"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className="h-4 w-4 shrink-0 text-accent"
                        strokeWidth={2}
                      />
                      <span className="truncate text-sm font-semibold text-ink">
                        {label}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-stone">
                      {desc}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-stone transition group-hover:translate-x-1 group-hover:text-ink" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {isEditingProfile && (
          <div className="mt-8 animate-[aakarFadeDown_220ms_cubic-bezier(0.22,1,0.36,1)_both] rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <h2 className="font-display text-xl font-medium text-ink">
                  edit profile
                </h2>
                <p className="mt-0.5 text-xs text-stone">
                  name and mobile number can be updated · email address is locked
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-stone transition hover:bg-bone hover:text-ink"
                aria-label="close edit profile"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProfile}
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              <div className="min-w-0">
                <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-stone">
                  email (locked)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                  <input
                    type="email"
                    value={currentCustomer.email || ""}
                    readOnly
                    disabled
                    className="h-12 w-full cursor-not-allowed rounded-xl border border-line/60 bg-bone/60 pl-10 pr-9 text-sm text-ink/70"
                  />
                  <Lock className="absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone/60" />
                </div>
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-stone">
                  full name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Full name"
                    className="h-12 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-sm text-ink outline-none transition focus:border-ink"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-stone">
                  mobile number *
                </label>
                <div className="flex items-center">
                  <span className="flex h-12 shrink-0 items-center rounded-l-xl border border-r-0 border-line bg-stone/5 px-3 text-xs font-semibold text-ink">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={editPhone}
                    onChange={(e) =>
                      setEditPhone(
                        e.target.value.replace(/\D/g, "").slice(0, 10)
                      )
                    }
                    placeholder="9876543210"
                    className="h-12 w-full min-w-0 rounded-r-xl border border-line bg-white px-4 text-sm text-ink outline-none transition focus:border-ink"
                  />
                </div>
              </div>

              {profileError && (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600 md:col-span-3">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {profileError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end md:col-span-3">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="h-11 cursor-pointer rounded-full border border-line px-5 text-xs font-semibold uppercase tracking-[0.16em] text-graphite transition hover:border-ink hover:text-ink"
                >
                  cancel
                </button>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="h-11 cursor-pointer rounded-full bg-ink px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent disabled:opacity-50"
                >
                  {profileSaving ? "saving…" : "save changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {(reviewsLoading || myReviews.length > 0) && (
          <div className="mt-10 rounded-3xl border border-line bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <div>
                <h2 className="font-display text-2xl font-medium text-ink">
                  my submitted reviews
                </h2>
                <p className="text-xs text-stone">
                  pieces you have reviewed and store responses
                </p>
              </div>

              <Link
                href={`${base}?page=my-reviews`}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent hover:underline"
              >
                view all my reviews ({myReviews.length}) →
              </Link>
            </div>

            {reviewsLoading ? (
              <div className="mt-5 rounded-2xl border border-line bg-bone/40 p-6 text-xs text-stone">
                loading your reviews...
              </div>
            ) : (
              <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {myReviews.slice(0, 4).map((rev) => (
                  <li
                    key={rev.id}
                    className="space-y-2.5 rounded-2xl border border-line/80 bg-bone/30 p-4 transition hover:border-line"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {rev.productImage ? (
                          <img
                            src={rev.productImage}
                            alt={rev.productName || "Product"}
                            className="h-12 w-10 shrink-0 rounded-xl border border-line bg-white object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-stone">
                            <ShoppingBag className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`${base}?page=product&product=${encodeURIComponent(
                              String(rev.productId)
                            )}`}
                            className="line-clamp-1 text-sm font-semibold text-ink hover:text-accent"
                          >
                            {rev.productName || "Product"}
                          </Link>
                          <p className="text-[11px] text-stone">
                            {rev.orderNumber ? `Order #${rev.orderNumber}` : ""}
                            {rev.createdAt
                              ? `${rev.orderNumber ? " · " : ""}${formatDate(
                                  rev.createdAt
                                )}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200/70 bg-amber-50 px-2.5 py-0.5 text-xs font-bold tabular-nums text-amber-900">
                        {Number(rev.rating || 0).toFixed(1)}
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      </span>
                    </div>

                    {rev.title && (
                      <p className="text-xs font-bold text-ink">{rev.title}</p>
                    )}
                    <p className="line-clamp-2 text-xs text-graphite">
                      {rev.comment}
                    </p>

                    {rev.adminReply && (
                      <div className="flex items-start gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-[11.5px] text-graphite">
                        <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
                        <span>
                          <strong className="text-ink">Store Reply:</strong>{" "}
                          {rev.adminReply}
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {orders.length > 0 && (
          <div className="mt-10 rounded-3xl border border-line bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-2xl font-medium text-ink">
                  recent orders
                </h2>
                <p className="text-xs text-stone">
                  filter by status or search by order number
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="search order #"
                    className="h-9 w-full rounded-full border border-line bg-bone/40 pl-8 pr-3.5 text-xs text-ink outline-none transition focus:border-ink focus:bg-white sm:w-44"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    "all",
                    "processing",
                    "shipped",
                    "delivered",
                    "cancelled",
                  ].map((st) => {
                    const active = statusFilter === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                          active
                            ? "bg-ink text-white"
                            : "border border-line bg-bone/50 text-graphite hover:border-ink hover:text-ink"
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-line bg-bone/40 p-8 text-center text-xs text-stone">
                no orders match your current filter.
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {filteredOrders.slice(0, 5).map((o: OrderSummary) => (
                  <AccountOrderPreview key={o.id} order={o} base={base} />
                ))}
              </ul>
            )}

            <div className="mt-5 flex justify-end border-t border-line pt-4">
              <Link
                href={`${base}?page=orders`}
                className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-accent hover:underline"
              >
                view all orders →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function AccountOrderPreview({
  order,
  base,
}: {
  order: OrderSummary;
  base: string;
}) {
  const status = order.fulfillmentStatus || order.status || "processing";
  const statusInfo = getStatusBadge(status);
  const StatusIcon = statusInfo.icon;

  return (
    <li className="rounded-2xl border border-line/80 bg-bone/30 transition-all duration-200 hover:border-ink hover:bg-white hover:shadow-2xs">
      <Link
        href={`${base}?page=order&order=${order.orderNumber}`}
        className="flex cursor-pointer flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div className="flex items-center justify-between gap-6 sm:justify-start">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone">
              order
            </p>
            <p className="mt-0.5 font-display text-lg font-medium text-ink">
              #{order.orderNumber}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone">
              placed
            </p>
            <p className="mt-0.5 text-xs text-graphite sm:text-sm">
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line/60 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${statusInfo.className}`}
          >
            <StatusIcon className="h-3 w-3" />
            {statusInfo.label}
          </span>
          <div className="flex items-center gap-2">
            <p className="font-display text-lg font-semibold tabular-nums text-ink">
              {formatMoney(order.total)}
            </p>
            <ArrowRight className="h-4 w-4 text-stone" />
          </div>
        </div>
      </Link>
    </li>
  );
}

function getStatusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "delivered" || s === "fulfilled") {
    return {
      label: "delivered",
      icon: Package,
      className: "bg-green-100 text-green-800",
    };
  }
  if (s === "shipped" || s === "out-for-delivery") {
    return {
      label: "shipped",
      icon: Package,
      className: "bg-blue-100 text-blue-800",
    };
  }
  if (s === "cancelled" || s === "failed") {
    return {
      label: "cancelled",
      icon: Package,
      className: "bg-red-100 text-red-800",
    };
  }
  return {
    label: "processing",
    icon: Package,
    className: "bg-amber-100 text-amber-800",
  };
}

export function AakarWishlistPage({
  base,
  products = [],
  stockMap = {},
}: {
  base: string;
  products: UIProduct[];
  stockMap?: Record<string, number>;
}) {
  const wish = useWishlist();

  let contextStock: Record<string, number> = {};
  try {
    const stockCtx = useStockContext();
    if (stockCtx?.stockMap) {
      contextStock = stockCtx.stockMap;
    }
  } catch {
    contextStock = {};
  }

  const liveStockMap = { ...contextStock, ...stockMap };
  const saved = products.filter((p) => wish.ids.includes(String(p.id)));

  if (!wish.ready) return <div className="min-h-[60vh] bg-bone" />;

  return (
    <section className="bg-bone">
      <PageHeader eyebrow="saved pieces" title="your" emphasis="wishlist" />
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        {saved.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-7 w-7" />}
            title="nothing saved yet"
            body="tap the heart on any piece."
            action={{ label: "browse", href: `${base}?page=products` }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                base={base}
                index={i}
                stock={
                  liveStockMap[String(p.id)] ?? (p as any).stock ?? p.inventory
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function AuthForm({ mode, slug, base, redirect, storeName }: any) {
  const router = useRouter();
  const isLogin = mode === "login" || mode === "account-login";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const clearFieldError = (key: string) => {
    setTouched((prev) => ({ ...prev, [key]: false }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForm((prev) => ({ ...prev, phone: digitsOnly }));

    if (digitsOnly.length === 10 && /^[6-9]\d{9}$/.test(digitsOnly)) {
      clearFieldError("phone");
    }
  };

  const validateEmail = (
    email: string
  ): { valid: boolean; error?: string } => {
    const clean = (email || "").trim().toLowerCase();
    if (!clean) return { valid: false, error: "email is required." };

    const strictEmailRegex =
      /^[a-zA-Z0-9]+([._%+-][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,10}$/;

    if (!strictEmailRegex.test(clean)) {
      return {
        valid: false,
        error: "please enter a valid email address with a domain.",
      };
    }

    const parts = clean.split("@");
    if (parts.length !== 2) {
      return { valid: false, error: "invalid email format." };
    }

    const domain = parts[1];

    const badExtensions = [".lcom", ".cmo", ".con", ".ocm", ".comm", ".coom"];
    for (const badExt of badExtensions) {
      if (domain.endsWith(badExt)) {
        return {
          valid: false,
          error: `invalid email extension ${badExt}. did you mean .com?`,
        };
      }
    }

    if (
      domain.startsWith("gmai.l") ||
      domain.startsWith("yaho.o") ||
      domain.startsWith("outloo.k") ||
      domain.startsWith("hotmai.l") ||
      domain.startsWith("iclou.d")
    ) {
      return {
        valid: false,
        error: "misplaced dot in domain name. please check spelling.",
      };
    }

    const providerTypos: Record<string, string[]> = {
      "gmail.com": [
        "gmial.com",
        "gmai.com",
        "gmaill.com",
        "gamil.com",
        "gmaik.com",
        "gmai.lcom",
      ],
      "yahoo.com": ["yaho.com", "yahooo.com", "yahu.com", "yaho.ocom"],
      "outlook.com": ["outlok.com", "outloo.com", "outloo.kcom"],
      "hotmail.com": ["hotmial.com", "hotmai.com", "hotmai.lcom"],
    };

    for (const [correct, typos] of Object.entries(providerTypos)) {
      if (typos.includes(domain)) {
        return {
          valid: false,
          error: `did you mean @${correct}? please check spelling.`,
        };
      }
    }

    return { valid: true };
  };

  const validatePhone = (phone: string) => /^[6-9]\d{9}$/.test(phone.trim());
  const validateName = (name: string) => name.trim().length >= 2;
  const validatePassword = (password: string) => password.length >= 6;

  const errors: Record<string, string> = {};

  const emailResult = validateEmail(form.email);
  if (!emailResult.valid) {
    errors.email = emailResult.error || "invalid email address.";
  }

  if (!isLogin) {
    if (!validateName(form.name)) {
      errors.name = form.name
        ? "full name must be at least 2 characters."
        : "full name is required.";
    }
    if (!validatePhone(form.phone)) {
      errors.phone = form.phone
        ? "please enter a valid 10-digit mobile number."
        : "mobile number is required.";
    }
  }

  if (!validatePassword(form.password)) {
    errors.password = form.password
      ? "password must be at least 6 characters."
      : "password is required.";
  }

  const isValid = Object.keys(errors).length === 0;

  const passwordStrength = (() => {
    if (!form.password) return 0;
    let score = 0;
    if (form.password.length >= 6) score++;
    if (form.password.length >= 10) score++;
    if (/[A-Z]/.test(form.password)) score++;
    if (/[0-9]/.test(form.password)) score++;
    if (/[^A-Za-z0-9]/.test(form.password)) score++;
    return score;
  })();

  const strengthLabel =
    passwordStrength <= 1 ? "weak" : passwordStrength <= 3 ? "medium" : "strong";
  const strengthColor =
    passwordStrength <= 1
      ? "#DC2626"
      : passwordStrength <= 3
        ? "#D97706"
        : "#059669";

  const handleBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, password: true });

    if (!isValid) {
      setError("please fix the errors below.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const cleanPhone = form.phone.replace(/\D/g, "").slice(-10);
      const payload: any = {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      };

      if (!isLogin) {
        payload.name = form.name.trim();
        payload.phone = `+91${cleanPhone}`;
      }

      const res = await fetch(
        `/api/customer/${isLogin ? "login" : "register"}?slug=${slug}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "authentication failed");
      router.push(redirect || `${base}?page=account`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "authentication failed");
      setLoading(false);
    }
  };

  const fieldBase =
    "peer h-12 sm:h-14 w-full rounded-xl border bg-white pl-11 pr-4 text-[14px] text-ink outline-none transition-all duration-300 placeholder:text-stone/50 focus:border-ink focus:shadow-[0_0_0_4px_rgba(200,125,75,0.1)]";
  const fieldNormal = "border-line";
  const fieldError = "border-red-500 focus:border-red-500 bg-red-50/20";

  return (
    <section className="relative min-h-screen overflow-hidden bg-bone">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-accent/8 blur-[140px]"
          style={{ animation: "aakarFloat 12s ease-in-out infinite" }}
        />
        <div
          className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-accent/6 blur-[140px]"
          style={{ animation: "aakarFloat 15s ease-in-out infinite reverse" }}
        />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #0A0A0A 1px, transparent 0)`,
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid w-full max-w-5xl animate-[aakarCardUp_420ms_cubic-bezier(0.22,1,0.36,1)_both] overflow-hidden rounded-3xl border border-line bg-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.16)] lg:grid-cols-2">
          <div className="relative hidden overflow-hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div
              className="pointer-events-none absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-accent/20 blur-[120px]"
              style={{ animation: "aakarFloat 10s ease-in-out infinite" }}
            />
            <div
              className="pointer-events-none absolute -bottom-40 -right-40 h-[300px] w-[300px] rounded-full bg-accent/10 blur-[120px]"
              style={{
                animation: "aakarFloat 13s ease-in-out infinite reverse",
              }}
            />

            <div
              className="absolute inset-0 opacity-[0.05]"
              style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, #FFFFFF 1px, transparent 0)`,
                backgroundSize: "28px 28px",
              }}
            />

            <div className="relative">
              <Link
                href={base}
                className="inline-flex cursor-pointer items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent/80 text-white shadow-lg">
                  <span className="text-base font-black">
                    {(storeName?.[0] || "A").toUpperCase()}
                  </span>
                </div>
                <span className="font-display text-lg font-semibold uppercase tracking-[0.24em]">
                  {storeName}
                </span>
              </Link>
            </div>

            <div className="relative">
              <Sparkles className="h-8 w-8 text-accent" strokeWidth={1.5} />
              <p className="mt-6 font-display text-3xl leading-tight xl:text-4xl">
                {isLogin ? (
                  <>
                    &ldquo;welcome back to your{" "}
                    <em className="italic text-accent">private edit</em>.&rdquo;
                  </>
                ) : (
                  <>
                    &ldquo;join the house and unlock{" "}
                    <em className="italic text-accent">member-only</em>{" "}
                    drops.&rdquo;
                  </>
                )}
              </p>
              <ul className="mt-8 space-y-3 text-sm text-white/70">
                {(isLogin
                  ? [
                      "track your orders in real-time",
                      "access your wishlist across devices",
                      "members-only early access",
                    ]
                  : [
                      "48-hour early access to new drops",
                      "exclusive member pricing",
                      "free returns & priority support",
                    ]
                ).map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/20">
                      <Check className="h-3 w-3 text-accent" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative text-[10px] uppercase tracking-[0.24em] text-white/40">
              © {new Date().getFullYear()} {storeName} · private circle
            </div>
          </div>

          <div className="relative flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-14 lg:px-12 lg:py-16">
            <div className="mb-6 lg:hidden">
              <Link
                href={base}
                className="inline-flex cursor-pointer items-center gap-2.5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent/80 text-white shadow-md">
                  <span className="text-sm font-black">
                    {(storeName?.[0] || "A").toUpperCase()}
                  </span>
                </div>
                <span className="font-display text-base font-semibold uppercase tracking-[0.24em] text-ink">
                  {storeName}
                </span>
              </Link>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-stone">
                {isLogin ? "welcome back" : "create account"}
              </p>
              <h1 className="mt-2 font-display text-[2rem] font-medium leading-tight tracking-[-0.02em] text-ink sm:text-[2.5rem]">
                {isLogin ? (
                  <>
                    sign <em className="italic font-normal text-accent">in</em>
                  </>
                ) : (
                  <>
                    sign <em className="italic font-normal text-accent">up</em>
                  </>
                )}
              </h1>
              <p className="mt-1.5 text-[13px] text-graphite">
                {isLogin
                  ? "enter your credentials to continue"
                  : "join us — takes less than a minute"}
              </p>
            </div>

            <form
              onSubmit={submit}
              noValidate
              className="mt-7 space-y-4 sm:space-y-5"
            >
              {!isLogin && (
                <div>
                  <label className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-stone">
                    full name *
                  </label>
                  <div className="relative mt-2">
                    <User
                      className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                      strokeWidth={1.8}
                    />
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        clearFieldError("name");
                      }}
                      onBlur={() => handleBlur("name")}
                      placeholder="Aarohi Kapoor"
                      className={`${fieldBase} ${
                        touched.name && errors.name ? fieldError : fieldNormal
                      }`}
                    />
                  </div>
                  {touched.name && errors.name && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.name}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-stone">
                  email address *
                </label>
                <div className="relative mt-2">
                  <Mail
                    className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                    strokeWidth={1.8}
                  />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      clearFieldError("email");
                    }}
                    onBlur={() => handleBlur("email")}
                    placeholder="you@example.com"
                    className={`${fieldBase} ${
                      touched.email && errors.email ? fieldError : fieldNormal
                    }`}
                  />
                </div>
                {touched.email && errors.email && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.email}
                  </p>
                )}
              </div>

              {!isLogin && (
                <div>
                  <label className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-stone">
                    mobile number *
                  </label>
                  <div className="mt-2 flex items-center">
                    <div
                      className={`flex h-12 shrink-0 items-center rounded-l-xl border border-r-0 px-3.5 text-xs font-semibold text-ink sm:h-14 sm:px-4 ${
                        touched.phone && errors.phone
                          ? "border-red-500 bg-red-50/30"
                          : "border-line bg-stone/5"
                      }`}
                    >
                      +91
                    </div>
                    <div className="relative w-full min-w-0">
                      <Phone
                        className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone sm:left-4"
                        strokeWidth={1.8}
                      />
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={form.phone}
                        onChange={handlePhoneChange}
                        onBlur={() => handleBlur("phone")}
                        placeholder="9876543210"
                        className={`peer h-12 w-full rounded-r-xl border bg-white pl-10 pr-4 text-[14px] text-ink outline-none transition-all duration-300 placeholder:text-stone/50 focus:border-ink focus:shadow-[0_0_0_4px_rgba(200,125,75,0.1)] sm:h-14 sm:pl-11 ${
                          touched.phone && errors.phone
                            ? fieldError
                            : fieldNormal
                        }`}
                      />
                    </div>
                  </div>
                  {touched.phone && errors.phone && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.phone}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-stone">
                  password *
                </label>
                <div className="relative mt-2">
                  <Lock
                    className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                    strokeWidth={1.8}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => {
                      setForm({ ...form, password: e.target.value });
                      clearFieldError("password");
                    }}
                    onBlur={() => handleBlur("password")}
                    placeholder="minimum 6 characters"
                    className={`${fieldBase} pr-12 ${
                      touched.password && errors.password
                        ? fieldError
                        : fieldNormal
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? "hide password" : "show password"
                    }
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-stone transition hover:bg-ink/5 hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.8} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.8} />
                    )}
                  </button>
                </div>

                {!isLogin && form.password && (
                  <div className="mt-3">
                    <div className="flex items-center gap-2">
                      <div className="flex flex-1 gap-1">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className="h-1 flex-1 rounded-full transition-all duration-500"
                            style={{
                              background:
                                i < passwordStrength
                                  ? strengthColor
                                  : "rgba(0,0,0,0.08)",
                            }}
                          />
                        ))}
                      </div>
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider transition-colors"
                        style={{ color: strengthColor }}
                      >
                        {strengthLabel}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-1.5">
                      {[
                        {
                          ok: form.password.length >= 6,
                          text: "at least 6 characters",
                        },
                        {
                          ok: /[A-Z]/.test(form.password),
                          text: "one uppercase letter",
                        },
                        {
                          ok: /[0-9]/.test(form.password),
                          text: "one number",
                        },
                      ].map(({ ok, text }) => (
                        <li
                          key={text}
                          className="flex items-center gap-1.5 text-[10.5px] transition-colors duration-300"
                          style={{
                            color: ok ? "#059669" : "rgba(0,0,0,0.4)",
                          }}
                        >
                          {ok ? (
                            <Check className="h-3 w-3" strokeWidth={3} />
                          ) : (
                            <X className="h-3 w-3" strokeWidth={3} />
                          )}
                          {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {touched.password && errors.password && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.password}
                  </p>
                )}
              </div>

              {error && (
                <div
                  className="flex items-start gap-2.5 rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-[12px] font-semibold text-accent"
                  style={{ animation: "aakarShake 0.3s ease-in-out" }}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={
                  loading || (Object.keys(touched).length > 0 && !isValid)
                }
                className="group relative flex h-12 w-full cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-full bg-ink text-[12px] font-semibold uppercase tracking-[0.2em] text-white shadow-md transition-all duration-300 hover:scale-[1.01] hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 sm:h-14"
              >
                {!loading && (
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                )}
                <span className="relative">
                  {loading
                    ? "please wait…"
                    : isLogin
                      ? "sign in"
                      : "create account"}
                </span>
                {!loading && (
                  <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
                )}
              </button>
            </form>

            <p className="mt-7 text-center text-[13px] text-graphite">
              {isLogin ? "new here?" : "already a member?"}{" "}
              <Link
                href={`${base}?page=${
                  isLogin ? "account-register" : "account-login"
                }`}
                className="cursor-pointer font-semibold text-ink underline decoration-accent/50 decoration-2 underline-offset-4 transition hover:decoration-accent"
              >
                {isLogin ? "create an account" : "sign in"}
              </Link>
            </p>

            <p className="mt-5 text-center text-[10px] uppercase tracking-[0.2em] text-stone/60">
              secure · encrypted · private
            </p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes aakarShake {
          0%,
          100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-6px);
          }
          50% {
            transform: translateX(6px);
          }
          75% {
            transform: translateX(-4px);
          }
        }
      `}</style>
    </section>
  );
}

export default AakarAccountPage;