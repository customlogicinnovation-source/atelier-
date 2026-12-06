// src/templates/beauty/roop/pages/AccountPage.tsx

"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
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
import { EmptyState } from "../ui/primitives";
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

export function RoopAccountPage({
  base,
  slug,
  customer,
  mode,
  initialMode,
  redirect,
  orders = [],
  storeName = "ROOP",
  products = [],
  stockMap = {},
  discounts = [],
}: any) {
  const router = useRouter();
  const wish = useWishlist();

  const resolvedSlug = useMemo(
    () => resolveStoreSlugFromProps(slug, base),
    [slug, base]
  );

  const resolvedMode =
    mode ||
    (initialMode === "register" ? "account-register" : "account-login");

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
    if (resolvedMode === "dashboard") {
      return (
        <section className="relative min-h-screen overflow-hidden bg-[#FDF8F9]">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 top-1/4 h-[600px] w-[600px] rounded-full bg-[#8E3B52]/6 blur-[140px]" />
            <div className="absolute -right-40 bottom-1/4 h-[500px] w-[500px] rounded-full bg-[#8E3B52]/8 blur-[140px]" />
          </div>

          <div className="relative grid min-h-screen lg:grid-cols-2">
            <div className="flex flex-col justify-center px-5 py-16 sm:px-10 lg:px-20">
              <div className="mx-auto w-full max-w-lg lg:mx-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6D75]">
                  account
                </p>
                <h1 className="mt-4 font-display text-[clamp(2.25rem,6vw,5rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#1E191B]">
                  welcome to{" "}
                  <em className="italic font-normal text-[#8E3B52]">
                    {storeName}
                  </em>
                </h1>
                <p className="mt-6 text-[15px] leading-relaxed text-[#5C4E53]">
                  sign in to access your orders, wishlist, and exclusive
                  member-only drops.
                </p>
                <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link
                    href={`${base}?page=account-login`}
                    className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#1E191B] px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition-all duration-300 hover:scale-[1.02] hover:bg-[#8E3B52] cursor-pointer"
                  >
                    sign in
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href={`${base}?page=account-register`}
                    className="inline-flex items-center justify-center gap-3 rounded-xl border border-[#1E191B] px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#1E191B] transition-all duration-300 hover:bg-[#1E191B] hover:text-white cursor-pointer"
                  >
                    create account
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative hidden overflow-hidden bg-[#1E191B] p-10 text-white lg:flex lg:flex-col lg:justify-end">
              <div className="pointer-events-none absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-[#8E3B52]/25 blur-[140px]" />
              <div className="relative">
                <Sparkles className="h-8 w-8 text-[#E8A0B5]" strokeWidth={1.5} />
                <p className="mt-6 font-display text-3xl leading-tight xl:text-4xl">
                  &ldquo;members see every drop{" "}
                  <em className="italic text-[#E8A0B5]">48 hours</em> before
                  anyone else.&rdquo;
                </p>
                <p className="mt-6 text-sm uppercase tracking-[0.2em] text-white/50">
                  {storeName} · members club
                </p>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <AuthForm
        mode={resolvedMode}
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
    <section className="min-h-screen bg-[#FDF8F9] text-[#1E191B]">
      <div className="border-b border-rose-100 bg-white px-4 py-7 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
              {storeName} MEMBER
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E191B]">
              Hi, {firstName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditName(currentCustomer.name || "");
                setEditPhone(customerPhoneDisplay.replace(/\D/g, "").slice(-10));
                setProfileError("");
                setProfileSuccess("");
                setIsEditingProfile((v) => !v);
              }}
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1E191B] shadow-xs transition hover:border-[#1E191B] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5 text-[#8E3B52]" /> edit profile
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl bg-[#1E191B] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#8E3B52] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> sign out
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        {profileSuccess && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              {profileSuccess}
            </span>
            <button
              type="button"
              onClick={() => setProfileSuccess("")}
              className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
              aria-label="dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Bento Top Row: Member Identity Card + Stats & Shortcuts */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#1E191B] p-6 text-white shadow-lg sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#8E3B52]/30 blur-3xl" />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8E3B52] to-[#B55470] font-display text-xl font-bold text-white shadow-md">
                  {avatarInitial}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
                    verified member
                  </p>
                  <h2 className="mt-0.5 truncate font-display text-xl font-medium text-white">
                    {currentCustomer.name}
                  </h2>
                </div>
              </div>
            </div>

            <div className="relative mt-6 space-y-2.5 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#E8A0B5]" />
                  <span className="truncate text-xs text-white/90">
                    {currentCustomer.email}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#E8A0B5]" />
                  <span className="truncate text-xs text-white/90">
                    {customerPhoneDisplay || "No mobile number added"}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-6 flex items-center justify-between pt-2 text-[10px] uppercase tracking-[0.2em] text-white/45">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {storeName} club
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
                className="font-semibold text-[#E8A0B5] hover:underline cursor-pointer"
              >
                update details →
              </button>
            </div>
          </div>

          {/* Right Column: KPI Metrics + Action Tiles */}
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
                  value: wish?.ids?.length ?? 0,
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
                  className="group rounded-2xl border border-rose-100 bg-white p-5 sm:p-6 transition hover:border-[#1E191B]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8A6D75]">
                      {label}
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF2F3] text-[#1E191B] transition group-hover:bg-[#1E191B] group-hover:text-white">
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </div>
                  </div>
                  <p className="mt-4 font-display text-3xl sm:text-4xl font-medium text-[#1E191B] tabular-nums">
                    {value}
                  </p>
                  <p className="mt-1 text-[11px] text-[#8A6D75]">{sub}</p>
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
                  className="group flex items-center justify-between rounded-2xl border border-rose-100 bg-white p-5 transition hover:border-[#1E191B] cursor-pointer"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className="h-4 w-4 shrink-0 text-[#8E3B52]"
                        strokeWidth={2}
                      />
                      <span className="truncate text-sm font-semibold text-[#1E191B]">
                        {label}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[#8A6D75]">
                      {desc}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#8A6D75] transition group-hover:translate-x-1 group-hover:text-[#1E191B]" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Edit Profile Panel */}
        {isEditingProfile && (
          <div className="mt-8 rounded-2xl border border-rose-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-rose-100 pb-4">
              <div>
                <h2 className="font-display text-xl font-medium text-[#1E191B]">
                  edit profile
                </h2>
                <p className="mt-0.5 text-xs text-[#8A6D75]">
                  name and mobile number can be updated · email address is locked
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8A6D75] transition hover:bg-[#FBF2F3] hover:text-[#1E191B] cursor-pointer"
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
                <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8A6D75]">
                  email (locked)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D75]" />
                  <input
                    type="email"
                    value={currentCustomer.email || ""}
                    readOnly
                    disabled
                    className="h-12 w-full rounded-xl border border-rose-100 bg-[#FBF2F3]/70 pl-10 pr-9 text-sm text-[#1E191B]/70 cursor-not-allowed"
                  />
                  <Lock className="absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A6D75]/60" />
                </div>
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8A6D75]">
                  full name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D75]" />
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Full name"
                    className="h-12 w-full rounded-xl border border-rose-200 bg-white pl-10 pr-4 text-sm text-[#1E191B] outline-none transition focus:border-[#1E191B]"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8A6D75]">
                  mobile number *
                </label>
                <div className="flex items-center">
                  <span className="flex h-12 shrink-0 items-center rounded-l-xl border border-r-0 border-rose-200 bg-[#FBF2F3] px-3 text-xs font-semibold text-[#1E191B]">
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
                    className="h-12 w-full min-w-0 rounded-r-xl border border-rose-200 bg-white px-4 text-sm text-[#1E191B] outline-none transition focus:border-[#1E191B]"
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
                  className="h-11 rounded-xl border border-rose-200 px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#5C4E53] transition hover:border-[#1E191B] hover:text-[#1E191B] cursor-pointer"
                >
                  cancel
                </button>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="h-11 rounded-xl bg-[#1E191B] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#8E3B52] disabled:opacity-50 cursor-pointer"
                >
                  {profileSaving ? "saving…" : "save changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Submitted Reviews Preview Section */}
        {(reviewsLoading || myReviews.length > 0) && (
          <div className="mt-10 rounded-2xl border border-rose-100 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rose-100 pb-5">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#1E191B]">
                  my submitted reviews
                </h2>
                <p className="text-xs text-[#8A6D75]">
                  products you have reviewed and store responses
                </p>
              </div>

              <Link
                href={`${base}?page=my-reviews`}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E3B52] hover:underline"
              >
                view all my reviews ({myReviews.length}) →
              </Link>
            </div>

            {reviewsLoading ? (
              <div className="mt-5 rounded-xl border border-rose-100 bg-[#FBF2F3]/50 p-6 text-xs text-[#8A6D75]">
                loading your reviews...
              </div>
            ) : (
              <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {myReviews.slice(0, 4).map((rev) => (
                  <li
                    key={rev.id}
                    className="rounded-xl border border-rose-100 bg-[#FBF2F3]/40 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {rev.productImage ? (
                          <img
                            src={rev.productImage}
                            alt={rev.productName || "Product"}
                            className="h-12 w-10 shrink-0 rounded-lg border border-rose-100 object-cover bg-white"
                          />
                        ) : (
                          <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg border border-rose-100 bg-white text-[#8A6D75]">
                            <ShoppingBag className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`${base}?page=product&product=${encodeURIComponent(
                              String(rev.productId)
                            )}`}
                            className="line-clamp-1 text-sm font-semibold text-[#1E191B] hover:text-[#8E3B52]"
                          >
                            {rev.productName || "Product"}
                          </Link>
                          <p className="text-[11px] text-[#8A6D75]">
                            {rev.orderNumber ? `Order #${rev.orderNumber}` : ""}
                            {rev.createdAt
                              ? `${rev.orderNumber ? " · " : ""}${formatDate(
                                  rev.createdAt
                                )}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-200/70 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-900">
                        {Number(rev.rating || 0).toFixed(1)}
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      </span>
                    </div>

                    {rev.title && (
                      <p className="text-xs font-bold text-[#1E191B]">
                        {rev.title}
                      </p>
                    )}
                    <p className="line-clamp-2 text-xs text-[#5C4E53]">
                      {rev.comment}
                    </p>

                    {rev.adminReply && (
                      <div className="flex items-start gap-1.5 rounded-lg border border-rose-100 bg-white px-3 py-2 text-[11.5px] text-[#5C4E53]">
                        <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E191B]" />
                        <span>
                          <strong className="text-[#1E191B]">Store Reply:</strong>{" "}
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

        {/* Recent Orders Section */}
        {orders.length > 0 && (
          <div className="mt-10 rounded-2xl border border-rose-100 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 border-b border-rose-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#1E191B]">
                  recent orders
                </h2>
                <p className="text-xs text-[#8A6D75]">
                  filter by status or search by order number
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A6D75]" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="search order #"
                    className="h-9 w-full rounded-lg border border-rose-200 bg-[#FBF2F3]/50 pl-8 pr-3 text-xs text-[#1E191B] outline-none transition focus:border-[#1E191B] focus:bg-white sm:w-44"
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
                        className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition cursor-pointer ${
                          active
                            ? "bg-[#1E191B] text-white"
                            : "border border-rose-200 bg-[#FBF2F3]/60 text-[#5C4E53] hover:border-[#1E191B] hover:text-[#1E191B]"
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
              <div className="mt-6 rounded-xl border border-dashed border-rose-200 bg-[#FBF2F3]/40 p-8 text-center text-xs text-[#8A6D75]">
                no orders match your current filter.
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {filteredOrders.slice(0, 5).map((o: OrderSummary) => (
                  <AccountOrderPreview key={o.id} order={o} base={base} />
                ))}
              </ul>
            )}

            <div className="mt-5 flex justify-end border-t border-rose-100 pt-4">
              <Link
                href={`${base}?page=orders`}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E3B52] hover:underline cursor-pointer"
              >
                view all orders →
              </Link>
            </div>
          </div>
        )}

        {/* Saved Wishlist Preview (when products are passed) */}
        {Array.isArray(products) && products.length > 0 && (
          <div className="mt-10 rounded-2xl border border-rose-100 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-rose-100 pb-4">
              <h2 className="font-display text-2xl font-medium text-[#1E191B]">
                saved wishlist ({wish?.ids?.length ?? 0})
              </h2>
              <Link
                href={`${base}?page=wishlist`}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E3B52] hover:underline"
              >
                view wishlist →
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {(products as UIProduct[])
                .filter((p) => (wish?.ids || []).includes(String(p.id)))
                .slice(0, 6)
                .map((prod, i) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    base={base}
                    index={i}
                    stock={
                      stockMap[String(prod.id)] ??
                      (prod as any).stock ??
                      prod.inventory
                    }
                    discounts={discounts}
                  />
                ))}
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
    <li className="rounded-xl border border-rose-100 bg-[#FBF2F3]/40 transition hover:border-[#1E191B] hover:bg-white">
      <Link
        href={`${base}?page=order&order=${order.orderNumber}`}
        className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 cursor-pointer"
      >
        <div className="flex items-center justify-between gap-6 sm:justify-start">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A6D75]">
              order
            </p>
            <p className="mt-0.5 font-display text-lg font-medium text-[#1E191B]">
              #{order.orderNumber}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A6D75]">
              placed
            </p>
            <p className="mt-0.5 text-xs sm:text-sm text-[#5C4E53]">
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-rose-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${statusInfo.className}`}
          >
            <StatusIcon className="h-3 w-3" />
            {statusInfo.label}
          </span>
          <div className="flex items-center gap-2">
            <p className="font-display text-lg font-semibold text-[#1E191B] tabular-nums">
              {formatMoney(order.total)}
            </p>
            <ArrowRight className="h-4 w-4 text-[#8A6D75]" />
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

export function RoopWishlistPage({
  base,
  products = [],
  stockMap = {},
  discounts = [],
}: {
  base: string;
  products: UIProduct[];
  stockMap?: Record<string, number>;
  discounts?: any[];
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

  if (!wish.ready) return <div className="min-h-[60vh] bg-[#FDF8F9]" />;

  return (
    <section className="bg-[#FDF8F9] text-[#1E191B]">
      <div className="border-b border-rose-100 bg-white px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1600px]">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
            saved pieces
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E191B]">
            your <em className="italic font-normal text-[#8E3B52]">wishlist</em>
          </h1>
        </div>
      </div>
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
                discounts={discounts}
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
    "peer h-12 sm:h-14 w-full rounded-xl border bg-white pl-11 pr-4 text-[14px] text-[#1E191B] outline-none transition-all duration-300 placeholder:text-[#8A6D75]/60 focus:border-[#1E191B] focus:shadow-[0_0_0_4px_rgba(142,59,82,0.08)]";
  const fieldNormal = "border-rose-200";
  const fieldError = "border-red-500 focus:border-red-500 bg-red-50/20";

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#FDF8F9]">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-[#8E3B52]/8 blur-[140px]"
          style={{ animation: "float 12s ease-in-out infinite" }}
        />
        <div
          className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-[#8E3B52]/6 blur-[140px]"
          style={{ animation: "float 15s ease-in-out infinite reverse" }}
        />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #1E191B 1px, transparent 0)`,
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.15)] lg:grid-cols-2">
          <div className="relative hidden overflow-hidden bg-[#1E191B] p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div
              className="pointer-events-none absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-[#8E3B52]/25 blur-[120px]"
              style={{ animation: "float 10s ease-in-out infinite" }}
            />
            <div
              className="pointer-events-none absolute -bottom-40 -right-40 h-[300px] w-[300px] rounded-full bg-[#8E3B52]/15 blur-[120px]"
              style={{ animation: "float 13s ease-in-out infinite reverse" }}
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
                className="inline-flex items-center gap-3 cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8E3B52] to-[#B55470] text-white shadow-lg">
                  <span className="text-base font-black">
                    {(storeName?.[0] || "R").toUpperCase()}
                  </span>
                </div>
                <span className="font-display text-lg font-semibold uppercase tracking-[0.24em]">
                  {storeName}
                </span>
              </Link>
            </div>

            <div className="relative">
              <Sparkles className="h-8 w-8 text-[#E8A0B5]" strokeWidth={1.5} />
              <p className="mt-6 font-display text-3xl leading-tight xl:text-4xl">
                {isLogin ? (
                  <>
                    &ldquo;welcome back to your{" "}
                    <em className="italic text-[#E8A0B5]">private edit</em>
                    .&rdquo;
                  </>
                ) : (
                  <>
                    &ldquo;join the house and unlock{" "}
                    <em className="italic text-[#E8A0B5]">member-only</em>{" "}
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
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#8E3B52]/30">
                      <Check
                        className="h-3 w-3 text-[#E8A0B5]"
                        strokeWidth={3}
                      />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative text-[10px] uppercase tracking-[0.24em] text-white/40">
              © {new Date().getFullYear()} {storeName} · members club
            </div>
          </div>

          <div className="relative flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-14 lg:px-12 lg:py-16">
            <div className="mb-6 lg:hidden">
              <Link
                href={base}
                className="inline-flex items-center gap-2.5 cursor-pointer"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#8E3B52] to-[#B55470] text-white shadow-md">
                  <span className="text-sm font-black">
                    {(storeName?.[0] || "R").toUpperCase()}
                  </span>
                </div>
                <span className="font-display text-base font-semibold uppercase tracking-[0.24em] text-[#1E191B]">
                  {storeName}
                </span>
              </Link>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A6D75]">
                {isLogin ? "welcome back" : "create account"}
              </p>
              <h1 className="mt-2 font-display text-[2rem] font-medium leading-tight tracking-[-0.02em] text-[#1E191B] sm:text-[2.5rem]">
                {isLogin ? (
                  <>
                    sign{" "}
                    <em className="italic font-normal text-[#8E3B52]">in</em>
                  </>
                ) : (
                  <>
                    sign{" "}
                    <em className="italic font-normal text-[#8E3B52]">up</em>
                  </>
                )}
              </h1>
              <p className="mt-1.5 text-[13px] text-[#5C4E53]">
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
                  <label className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8A6D75]">
                    full name *
                  </label>
                  <div className="relative mt-2">
                    <User
                      className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D75]"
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
                <label className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8A6D75]">
                  email address *
                </label>
                <div className="relative mt-2">
                  <Mail
                    className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D75]"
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
                  <label className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8A6D75]">
                    mobile number *
                  </label>
                  <div className="mt-2 flex items-center">
                    <div
                      className={`flex h-12 sm:h-14 shrink-0 items-center rounded-l-xl border border-r-0 px-3.5 sm:px-4 text-xs font-semibold text-[#1E191B] ${
                        touched.phone && errors.phone
                          ? "border-red-500 bg-red-50/30"
                          : "border-rose-200 bg-[#FBF2F3]"
                      }`}
                    >
                      +91
                    </div>
                    <div className="relative w-full min-w-0">
                      <Phone
                        className="absolute left-3.5 sm:left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D75]"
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
                        className={`peer h-12 sm:h-14 w-full rounded-r-xl border bg-white pl-10 sm:pl-11 pr-4 text-[14px] text-[#1E191B] outline-none transition-all duration-300 placeholder:text-[#8A6D75]/60 focus:border-[#1E191B] focus:shadow-[0_0_0_4px_rgba(142,59,82,0.08)] ${
                          touched.phone && errors.phone ? fieldError : fieldNormal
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
                <label className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8A6D75]">
                  password *
                </label>
                <div className="relative mt-2">
                  <Lock
                    className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6D75]"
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
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#8A6D75] transition hover:bg-[#1E191B]/5 hover:text-[#1E191B] cursor-pointer"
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
                  className="flex items-start gap-2.5 rounded-xl border border-[#8E3B52]/30 bg-[#FBF2F3] px-4 py-3 text-[12px] font-semibold text-[#8E3B52]"
                  style={{ animation: "shake 0.3s ease-in-out" }}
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
                className="group relative flex h-12 sm:h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-[#1E191B] text-[12px] font-semibold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:scale-[1.01] hover:bg-[#8E3B52] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 cursor-pointer"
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

            <p className="mt-7 text-center text-[13px] text-[#5C4E53]">
              {isLogin ? "new here?" : "already a member?"}{" "}
              <Link
                href={`${base}?page=${
                  isLogin ? "account-register" : "account-login"
                }${redirect ? `&redirect=${encodeURIComponent(redirect)}` : ""}`}
                className="font-semibold text-[#1E191B] underline decoration-[#8E3B52]/50 decoration-2 underline-offset-4 transition hover:decoration-[#8E3B52] cursor-pointer"
              >
                {isLogin ? "create an account" : "sign in"}
              </Link>
            </p>

            <p className="mt-5 text-center text-[10px] uppercase tracking-[0.2em] text-[#8A6D75]/70">
              secure · encrypted · private
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%,
          100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -30px) scale(1.05);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.95);
          }
        }
        @keyframes shake {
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

export default RoopAccountPage;
