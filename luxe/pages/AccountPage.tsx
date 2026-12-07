"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  ArrowRight,
  LogOut,
  Eye,
  EyeOff,
  AlertCircle,
  Check,
  X,
  Package,
  CreditCard,
  Heart,
  ShoppingBag,
  Pencil,
  Lock,
  Search,
  ShieldCheck,
  Copy,
  Sparkles,
} from "lucide-react";

type OrderSummary = {
  id: string;
  orderNumber: string;
  status: string;
  fulfillmentStatus?: string;
  total: number;
  createdAt: string;
  items: any[];
};

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));
}

function formatDate(d: string) {
  try {
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return d;
  }
}

/* ------------------------------------------------------------------ */
/*  SHARED EMAIL VALIDATOR                                             */
/* ------------------------------------------------------------------ */
function validateEmail(email: string): { valid: boolean; error?: string } {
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
  if (parts.length !== 2) return { valid: false, error: "invalid email format." };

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
}

/* ------------------------------------------------------------------ */
/*  MAIN PAGE                                                          */
/* ------------------------------------------------------------------ */
export function FashionAccountPage({
  slug,
  store,
  customer,
  redirectTo,
  reason,
  orders = [],
  storeName,
  wishlistCount = 0,
}: {
  slug: string;
  store: any;
  customer: any | null;
  redirectTo?: string;
  reason?: string;
  orders?: OrderSummary[];
  storeName?: string;
  wishlistCount?: number;
}) {
  const router = useRouter();
  const resolvedSlug =
    slug && slug !== "undefined" ? slug : store?.slug || "";
  const base = resolvedSlug ? `/store/${resolvedSlug}` : "";
  const name = storeName || store?.name || "the house";

  const [currentCustomer, setCurrentCustomer] = useState(customer);

  useEffect(() => {
    setCurrentCustomer(customer);
  }, [customer]);

  useEffect(() => {
    if (customer && redirectTo) router.replace(redirectTo);
  }, [customer, redirectTo, router]);

  /* ---------- checkout redirect spinner ---------- */
  if (currentCustomer && redirectTo) {
    return (
      <section className="mx-auto max-w-md px-5 py-24 text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#E5DDD2] border-t-[#B8935A]" />
        <p className="mt-6 text-sm text-[#6A6156]">
          redirecting to checkout…
        </p>
      </section>
    );
  }

  /* ---------- not logged in → auth form ---------- */
  if (!currentCustomer) {
    return (
      <AuthForm
        slug={resolvedSlug}
        base={base}
        storeName={name}
        reason={reason}
        redirectTo={redirectTo}
      />
    );
  }

  /* ---------- logged in → dashboard ---------- */
  return (
    <Dashboard
      slug={resolvedSlug}
      base={base}
      storeName={name}
      customer={currentCustomer}
      orders={orders}
      wishlistCount={wishlistCount}
      onLogout={() => {
        setCurrentCustomer(null);
        router.replace(`${base}?page=account`);
        router.refresh();
      }}
      onProfileUpdate={(patch: any) =>
        setCurrentCustomer((p: any) => ({ ...p, ...patch }))
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/*  DASHBOARD                                                          */
/* ------------------------------------------------------------------ */
function Dashboard({
  slug,
  base,
  storeName,
  customer,
  orders,
  wishlistCount,
  onLogout,
  onProfileUpdate,
}: {
  slug: string;
  base: string;
  storeName: string;
  customer: any;
  orders: OrderSummary[];
  wishlistCount: number;
  onLogout: () => void;
  onProfileUpdate: (patch: any) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(customer?.name || "");
  const [editPhone, setEditPhone] = useState(
    (customer?.phone || customer?.contact || "").replace(/\D/g, "").slice(-10)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState<"email" | "phone" | null>(null);

  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const phoneDisplay = customer.phone || customer.contact || "";
  const firstName = (customer.name || "member").split(" ")[0];
  const avatarInitial = (customer.name || "M").charAt(0).toUpperCase();
  const totalSpend = orders.reduce((s, o) => s + Number(o.total || 0), 0);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const raw = String(
        o.fulfillmentStatus || o.status || "processing"
      ).toLowerCase();
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "delivered" &&
          (raw === "delivered" || raw === "fulfilled")) ||
        (statusFilter === "shipped" &&
          (raw === "shipped" || raw === "out-for-delivery")) ||
        (statusFilter === "cancelled" &&
          (raw === "cancelled" || raw === "failed")) ||
        (statusFilter === "processing" &&
          ![
            "delivered",
            "fulfilled",
            "shipped",
            "out-for-delivery",
            "cancelled",
            "failed",
          ].includes(raw));
      const q = orderSearch.trim().toLowerCase();
      const matchesQuery =
        !q || String(o.orderNumber || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderSearch, statusFilter]);

  const copyValue = async (text: string, key: "email" | "phone") => {
    if (!text || typeof navigator === "undefined" || !navigator.clipboard)
      return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {}
  };

  const openEdit = () => {
    setEditName(customer.name || "");
    setEditPhone(phoneDisplay.replace(/\D/g, "").slice(-10));
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const trimmed = editName.trim();
    const digits = editPhone.replace(/\D/g, "").slice(-10);

    if (trimmed.length < 2)
      return setError("full name must be at least 2 characters.");
    if (!/^[6-9]\d{9}$/.test(digits))
      return setError("please enter a valid 10-digit mobile number.");

    setSaving(true);
    try {
      const fullPhone = `+91${digits}`;
      const res = await fetch(`/api/customer/profile?slug=${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, phone: fullPhone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "failed to update profile");

      onProfileUpdate({ name: trimmed, phone: fullPhone, contact: fullPhone });
      setIsEditing(false);
      setSuccess("profile details updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`/api/customer/logout?slug=${slug}`, { method: "POST" });
    } catch {}
    onLogout();
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#FBF9F5] text-[#1A1815]">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-[#B8935A]/[0.07] blur-3xl"
      />

      {/* Editorial Header */}
      <div className="border-b border-[#E5DED2] bg-gradient-to-b from-[#FAF7F2] to-white">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DED2] bg-[#FAF7F2] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-[#8F6E3D]">
            <Sparkles className="h-3 w-3 text-[#B8935A]" />
            Client Atelier Account
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
            <h1 className="font-[family-name:var(--store-display)] text-[clamp(2.1rem,4.8vw,3.5rem)] font-normal leading-[1] tracking-[-0.03em] text-[#1A1815]">
              welcome, <span className="italic text-[#8F6E3D]">{firstName}</span>
            </h1>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={openEdit}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8CEBE] bg-white px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#1A1815] shadow-2xs transition hover:border-[#1A1815] hover:bg-[#FAF7F2]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#8F6E3D]" />
                edit profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1A1815] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white shadow-2xs transition hover:bg-[#8F6E3D]"
              >
                <LogOut className="h-3.5 w-3.5" />
                sign out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8">
        {success && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4" />
              {success}
            </span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              className="cursor-pointer text-emerald-700 hover:text-emerald-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Bento Top Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[370px_1fr]">
          {/* Member Passport Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[26px] bg-[#1A1815] p-6 text-white shadow-[0_18px_45px_rgba(20,17,13,0.12)] sm:p-7">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#B8935A]/25 blur-3xl"
            />
            <div className="relative flex items-center gap-4">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D4B47C] via-[#B8935A] to-[#8F6E3D] font-[family-name:var(--store-display)] text-xl font-bold text-[#14110D] shadow-md">
                {avatarInitial}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D4B47C]">
                  verified member
                </p>
                <h2 className="mt-0.5 truncate font-[family-name:var(--store-display)] text-2xl text-white">
                  {customer.name}
                </h2>
              </div>
            </div>

            <div className="relative mt-6 space-y-2.5 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#D4B47C]" />
                  <span className="truncate text-xs text-white/90">
                    {customer.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(customer.email || "", "email")}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
                  title="Copy email"
                >
                  {copied === "email" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#D4B47C]" />
                  <span className="truncate text-xs text-white/90">
                    {phoneDisplay || "No mobile number added"}
                  </span>
                </div>
                {phoneDisplay && (
                  <button
                    type="button"
                    onClick={() => copyValue(phoneDisplay, "phone")}
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white"
                    title="Copy mobile number"
                  >
                    {copied === "phone" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="relative mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[10px] uppercase tracking-[0.2em] text-white/50">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {storeName} club
              </span>
              <button
                type="button"
                onClick={openEdit}
                className="cursor-pointer font-semibold text-[#D4B47C] transition hover:text-white hover:underline"
              >
                update details →
              </button>
            </div>
          </div>

          {/* KPI + Quick Navigation */}
          <div className="flex flex-col justify-between gap-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                  value: wishlistCount,
                  sub: "saved pieces",
                  Icon: Heart,
                },
              ].map(({ label, value, sub, Icon }) => (
                <div
                  key={label}
                  className="group rounded-2xl border border-[#E5DED2] bg-white p-5 shadow-2xs transition-all hover:border-[#B8935A]/60 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]">
                      {label}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5DED2] bg-[#FAF7F2] text-[#1A1815] transition group-hover:border-[#1A1815] group-hover:bg-[#1A1815] group-hover:text-white">
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </div>
                  </div>
                  <p className="mt-4 font-[family-name:var(--store-display)] text-3xl font-medium tabular-nums text-[#1A1815]">
                    {value}
                  </p>
                  <p className="mt-1 text-[11px] text-[#7A6E5D]">{sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  label: "all orders",
                  desc: "track & inspect shipments",
                  href: `${base}?page=orders`,
                  icon: Package,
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
                  className="group flex items-center justify-between rounded-2xl border border-[#E5DED2] bg-white p-5 shadow-2xs transition-all hover:border-[#1A1815] hover:bg-[#FAF7F2]/60"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className="h-4 w-4 shrink-0 text-[#B8935A]"
                        strokeWidth={2}
                      />
                      <span className="truncate text-sm font-semibold text-[#1A1815]">
                        {label}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[#7A6E5D]">
                      {desc}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#8F6E3D] transition group-hover:translate-x-1 group-hover:text-[#1A1815]" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Edit Profile Panel */}
        {isEditing && (
          <div className="mt-8 rounded-[24px] border border-[#E5DED2] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#F0EAE0] pb-4">
              <div>
                <h2 className="font-[family-name:var(--store-display)] text-2xl text-[#1A1815]">
                  edit profile
                </h2>
                <p className="mt-0.5 text-xs text-[#7A6E5D]">
                  name and mobile number can be updated · email address is
                  locked
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5DED2] text-[#7A6E5D] transition hover:bg-[#FAF7F2] hover:text-[#1A1815]"
                aria-label="close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              <div className="min-w-0">
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]">
                  email (locked)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F6E3D]" />
                  <input
                    type="email"
                    value={customer.email || ""}
                    readOnly
                    disabled
                    className="h-12 w-full cursor-not-allowed rounded-xl border border-[#E5DED2] bg-[#FAF7F2] pl-10 pr-9 text-sm text-[#1A1815]/70"
                  />
                  <Lock className="absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F6E3D]/60" />
                </div>
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]">
                  full name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F6E3D]" />
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Full name"
                    className="h-12 w-full rounded-xl border border-[#E5DED2] bg-white pl-10 pr-4 text-sm text-[#1A1815] outline-none transition focus:border-[#B8935A]"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]">
                  mobile number *
                </label>
                <div className="flex items-center">
                  <span className="flex h-12 shrink-0 items-center rounded-l-xl border border-r-0 border-[#E5DED2] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1A1815]">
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
                    className="h-12 w-full min-w-0 rounded-r-xl border border-[#E5DED2] bg-white px-4 text-sm text-[#1A1815] outline-none transition focus:border-[#B8935A]"
                  />
                </div>
              </div>

              {error && (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600 md:col-span-3">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end md:col-span-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="h-11 cursor-pointer rounded-full border border-[#D8CEBE] px-5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#6A6156] transition hover:border-[#1A1815] hover:text-[#1A1815]"
                >
                  cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 cursor-pointer rounded-full bg-[#1A1815] px-6 text-[10px] font-bold uppercase tracking-[0.22em] text-white transition hover:bg-[#8F6E3D] disabled:opacity-50"
                >
                  {saving ? "saving…" : "save changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Recent Orders */}
        {orders.length > 0 && (
          <div className="mt-10 rounded-[24px] border border-[#E5DED2] bg-white p-5 shadow-2xs sm:p-7">
            <div className="flex flex-col gap-4 border-b border-[#F0EAE0] pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-[family-name:var(--store-display)] text-2xl text-[#1A1815]">
                  recent orders
                </h2>
                <p className="text-xs text-[#7A6E5D]">
                  filter by status or search by order number
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F6E3D]" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="search order #"
                    className="h-9 w-full rounded-full border border-[#E5DED2] bg-[#FAF7F2]/60 pl-8 pr-3.5 text-xs text-[#1A1815] outline-none transition focus:border-[#B8935A] focus:bg-white sm:w-44"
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
                            ? "bg-[#1A1815] text-white"
                            : "border border-[#E5DED2] bg-[#FAF7F2]/60 text-[#6A6156] hover:border-[#1A1815] hover:text-[#1A1815]"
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
              <div className="mt-6 rounded-2xl border border-dashed border-[#E5DED2] bg-[#FAF7F2]/50 p-8 text-center text-xs text-[#7A6E5D]">
                no orders match your current filter.
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {filteredOrders.slice(0, 5).map((o) => (
                  <OrderPreview key={o.id} order={o} base={base} />
                ))}
              </ul>
            )}

            <div className="mt-5 flex justify-end border-t border-[#F0EAE0] pt-4">
              <Link
                href={`${base}?page=orders`}
                className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D] hover:text-[#1A1815] hover:underline"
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

/* ------------------------------------------------------------------ */
/*  ORDER PREVIEW ROW                                                  */
/* ------------------------------------------------------------------ */
function OrderPreview({ order, base }: { order: OrderSummary; base: string }) {
  const status = order.fulfillmentStatus || order.status || "processing";
  const info = getStatusBadge(status);
  const Icon = info.icon;

  return (
    <li className="rounded-2xl border border-[#E5DED2]/90 bg-[#FAF7F2]/45 transition hover:border-[#1A1815] hover:bg-white">
      <Link
        href={`${base}?page=order&order=${order.orderNumber}`}
        className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div className="flex items-center justify-between gap-6 sm:justify-start">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8F6E3D]">
              order
            </p>
            <p className="mt-0.5 font-[family-name:var(--store-display)] text-lg text-[#1A1815]">
              #{order.orderNumber}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8F6E3D]">
              placed
            </p>
            <p className="mt-0.5 text-xs text-[#6A6156] sm:text-sm">
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-[#E5DED2]/60 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${info.className}`}
          >
            <Icon className="h-3 w-3" />
            {info.label}
          </span>
          <div className="flex items-center gap-2">
            <p className="font-[family-name:var(--store-display)] text-lg font-semibold tabular-nums text-[#1A1815]">
              {formatMoney(order.total)}
            </p>
            <ArrowRight className="h-4 w-4 text-[#8F6E3D]" />
          </div>
        </div>
      </Link>
    </li>
  );
}

function getStatusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "delivered" || s === "fulfilled")
    return {
      label: "delivered",
      icon: Package,
      className: "bg-emerald-100 text-emerald-800",
    };
  if (s === "shipped" || s === "out-for-delivery")
    return {
      label: "shipped",
      icon: Package,
      className: "bg-sky-100 text-sky-800",
    };
  if (s === "cancelled" || s === "failed")
    return {
      label: "cancelled",
      icon: Package,
      className: "bg-rose-100 text-rose-800",
    };
  return {
    label: "processing",
    icon: Package,
    className: "bg-amber-100 text-amber-800",
  };
}

/* ------------------------------------------------------------------ */
/*  AUTH FORM (login / register with toggle)                           */
/* ------------------------------------------------------------------ */
function AuthForm({
  slug,
  base,
  storeName,
  reason,
  redirectTo,
}: {
  slug: string;
  base: string;
  storeName: string;
  reason?: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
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

  const clearFieldError = (key: string) =>
    setTouched((prev) => ({ ...prev, [key]: false }));

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForm((p) => ({ ...p, phone: digits }));
    if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits))
      clearFieldError("phone");
  };

  const isLogin = mode === "login";
  const errors: Record<string, string> = {};
  const emailCheck = validateEmail(form.email);
  if (!emailCheck.valid)
    errors.email = emailCheck.error || "invalid email address.";

  if (!isLogin) {
    if (form.name.trim().length < 2)
      errors.name = form.name
        ? "full name must be at least 2 characters."
        : "full name is required.";
    if (!/^[6-9]\d{9}$/.test(form.phone))
      errors.phone = form.phone
        ? "please enter a valid 10-digit mobile number."
        : "mobile number is required.";
  }
  if (form.password.length < 6)
    errors.password = form.password
      ? "password must be at least 6 characters."
      : "password is required.";

  const isValid = Object.keys(errors).length === 0;

  const passwordStrength = (() => {
    if (!form.password) return 0;
    let s = 0;
    if (form.password.length >= 6) s++;
    if (form.password.length >= 10) s++;
    if (/[A-Z]/.test(form.password)) s++;
    if (/[0-9]/.test(form.password)) s++;
    if (/[^A-Za-z0-9]/.test(form.password)) s++;
    return s;
  })();
  const strengthLabel =
    passwordStrength <= 1 ? "weak" : passwordStrength <= 3 ? "medium" : "strong";
  const strengthColor =
    passwordStrength <= 1
      ? "#DC2626"
      : passwordStrength <= 3
        ? "#D97706"
        : "#059669";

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
      router.replace(redirectTo || `${base}?page=account`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "authentication failed");
      setLoading(false);
    }
  };

  const fieldBase =
    "h-12 w-full rounded-xl border bg-white px-3.5 text-sm text-[#1A1815] outline-none transition placeholder:text-[#8A7F72]/60 focus:border-[#B8935A] focus:shadow-[0_0_0_3px_rgba(184,147,90,0.14)]";
  const fieldNormal = "border-[#E5DDD2]";
  const fieldError = "border-red-500 bg-red-50/20 focus:border-red-500";

  return (
    <section className="relative overflow-hidden bg-[#FBF9F5] px-5 py-16 sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-[#B8935A]/[0.08] blur-3xl"
      />

      <div className="relative mx-auto max-w-md">
        <div className="mb-7 text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DED2] bg-white px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-[#8F6E3D] shadow-2xs">
            <Sparkles className="h-3 w-3 text-[#B8935A]" />
            {storeName}
          </p>
          <h1 className="mt-4 font-[family-name:var(--store-display)] text-[clamp(2rem,4.5vw,2.85rem)] font-normal leading-[1] tracking-[-0.03em] text-[#1A1815]">
            {isLogin ? (
              <>
                sign <span className="italic text-[#8F6E3D]">in</span>
              </>
            ) : (
              <>
                create <span className="italic text-[#8F6E3D]">account</span>
              </>
            )}
          </h1>
          {reason === "checkout" && (
            <p className="mt-3 text-xs font-medium text-[#8F6E3D]">
              please login to continue with checkout.
            </p>
          )}
          <p className="mt-2 text-[13px] text-[#6A6156]">
            {isLogin
              ? "enter your credentials to access your atelier profile"
              : "join the house — takes less than a minute"}
          </p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="space-y-4 rounded-[26px] border border-[#E5DED2] bg-white p-6 shadow-[0_18px_45px_rgba(20,17,13,0.05)] sm:p-7"
        >
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 rounded-full border border-[#E5DED2] bg-[#FAF7F2] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setTouched({});
              }}
              className={`cursor-pointer rounded-full py-2 text-[10px] font-bold uppercase tracking-[0.2em] transition ${
                isLogin
                  ? "bg-[#1A1815] text-white shadow-2xs"
                  : "text-[#6A6156] hover:text-[#1A1815]"
              }`}
            >
              sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
                setTouched({});
              }}
              className={`cursor-pointer rounded-full py-2 text-[10px] font-bold uppercase tracking-[0.2em] transition ${
                !isLogin
                  ? "bg-[#1A1815] text-white shadow-2xs"
                  : "text-[#6A6156] hover:text-[#1A1815]"
              }`}
            >
              register
            </button>
          </div>

          {!isLogin && (
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]">
                full name *
              </label>
              <div className="relative mt-2">
                <User
                  className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F6E3D]"
                  strokeWidth={1.8}
                />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    clearFieldError("name");
                  }}
                  onBlur={() => setTouched((p) => ({ ...p, name: true }))}
                  placeholder="aarohi kapoor"
                  className={`${fieldBase} pl-10 ${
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
            <label className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]">
              email address *
            </label>
            <div className="relative mt-2">
              <Mail
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F6E3D]"
                strokeWidth={1.8}
              />
              <input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  clearFieldError("email");
                }}
                onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                placeholder="you@example.com"
                className={`${fieldBase} pl-10 ${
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
              <label className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]">
                mobile number *
              </label>
              <div className="mt-2 flex items-center">
                <div
                  className={`flex h-12 shrink-0 items-center rounded-l-xl border border-r-0 px-3 text-xs font-semibold text-[#1A1815] ${
                    touched.phone && errors.phone
                      ? "border-red-500 bg-red-50/30"
                      : "border-[#E5DED2] bg-[#FAF7F2]"
                  }`}
                >
                  +91
                </div>
                <div className="relative w-full min-w-0">
                  <Phone
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F6E3D]"
                    strokeWidth={1.8}
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={form.phone}
                    onChange={handlePhoneChange}
                    onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
                    placeholder="9876543210"
                    className={`${fieldBase} rounded-l-none border-l-0 pl-9 ${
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
            <label className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]">
              password *
            </label>
            <div className="relative mt-2">
              <Lock
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F6E3D]"
                strokeWidth={1.8}
              />
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => {
                  setForm({ ...form, password: e.target.value });
                  clearFieldError("password");
                }}
                onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                placeholder="minimum 6 characters"
                className={`${fieldBase} pl-10 pr-11 ${
                  touched.password && errors.password
                    ? fieldError
                    : fieldNormal
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "hide password" : "show password"}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#8F6E3D] hover:text-[#1A1815]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.8} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.8} />
                )}
              </button>
            </div>

            {!isLogin && form.password && (
              <div className="mt-3 rounded-xl border border-[#E5DED2]/80 bg-[#FAF7F2]/60 p-3">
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
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: strengthColor }}
                  >
                    {strengthLabel}
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1">
                  {[
                    { ok: form.password.length >= 6, text: "at least 6 characters" },
                    { ok: /[A-Z]/.test(form.password), text: "one uppercase letter" },
                    { ok: /[0-9]/.test(form.password), text: "one number" },
                  ].map(({ ok, text }) => (
                    <li
                      key={text}
                      className="flex items-center gap-1.5 text-[10.5px] transition-colors duration-300"
                      style={{
                        color: ok ? "#059669" : "rgba(0,0,0,0.45)",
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
            <div className="flex items-start gap-2.5 rounded-xl border border-[#B8935A]/35 bg-[#B8935A]/10 px-4 py-3 text-[12px] font-semibold text-[#8F6E3D]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={
              loading || (Object.keys(touched).length > 0 && !isValid)
            }
            className="group flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-[#1A1815] text-[10.5px] font-bold uppercase tracking-[0.26em] text-white shadow-md transition hover:bg-[#8F6E3D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "please wait…"
              : isLogin
                ? "sign in"
                : "create account"}
            {!loading && (
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode(isLogin ? "register" : "login");
              setError("");
              setTouched({});
            }}
            className="w-full cursor-pointer pt-1 text-center text-xs font-medium text-[#8F6E3D] transition hover:text-[#1A1815] hover:underline"
          >
            {isLogin
              ? "new here? create an account"
              : "already have an account? sign in"}
          </button>
        </form>

        <p className="mt-5 text-center text-[10px] uppercase tracking-[0.22em] text-[#8A7F72]">
          secure · encrypted · private
        </p>
      </div>
    </section>
  );
}

export default FashionAccountPage;