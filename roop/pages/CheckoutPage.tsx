// src/templates/beauty/roop/pages/CheckoutPage.tsx

"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  Package,
  ShoppingBag,
  Smartphone,
  Banknote,
  Mail,
  User,
  Phone,
  MapPin,
  AlertCircle,
  AlertTriangle,
  Sparkles,
  Tag,
  X,
  CheckCircle2,
  Ticket,
  ChevronRight,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";
import { formatMoney, formatDate } from "@/lib/format";
import { shippingFor } from "@/lib/shipping";
import { EmptyState } from "../ui/primitives";
import type { Discount } from "@/lib/types";

function extractUrl(v: any): string {
  if (!v) return "";
  if (typeof v === "string") return v.trim();
  if (typeof v === "object") return String(v.url || v.src || "").trim();
  return "";
}

function getLineImage(line: any): string {
  const variantStr = String(line?.variant ?? "").trim();

  let parsedVariants: any[] = line?.variants || [];
  if (typeof parsedVariants === "string") {
    try {
      parsedVariants = JSON.parse(parsedVariants);
    } catch {
      parsedVariants = [];
    }
  }

  if (Array.isArray(parsedVariants) && parsedVariants.length > 0 && variantStr) {
    const selectedTokens = variantStr
      .split("/")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (selectedTokens.length > 0) {
      const exactVariant = parsedVariants.find((v: any) => {
        if (!v?.options || typeof v.options !== "object") return false;
        const optVals = Object.values(v.options).map((val) =>
          String(val ?? "").trim().toLowerCase()
        );
        return selectedTokens.every((tok) => optVals.includes(tok));
      });

      const exactImg =
        extractUrl(exactVariant?.images?.[0]) || extractUrl(exactVariant?.image);
      if (exactImg) return exactImg;

      const partialVariant = parsedVariants.find((v: any) => {
        if (!v?.options || typeof v.options !== "object") return false;
        const hasImg =
          (Array.isArray(v.images) && v.images.length > 0) || Boolean(v.image);
        if (!hasImg) return false;
        const optVals = Object.values(v.options).map((val) =>
          String(val ?? "").trim().toLowerCase()
        );
        return selectedTokens.some((tok) => optVals.includes(tok));
      });

      const partialImg =
        extractUrl(partialVariant?.images?.[0]) ||
        extractUrl(partialVariant?.image);
      if (partialImg) return partialImg;
    }
  }

  return extractUrl(line?.image);
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

type Customer = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
} | null;

export function RoopCheckoutPage({
  base,
  slug,
  customer,
  stockMap: explicitStockMap = {},
  discounts = [],
}: {
  base: string;
  slug: string;
  customer: Customer;
  stockMap?: Record<string, number>;
  discounts?: Discount[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { lines, subtotal, clear, hydrated } = useCart();
  const shipping = shippingFor(subtotal);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Discount | null>(null);
  const [couponError, setCouponError] = useState("");
  const [isCouponBoxOpen, setIsCouponBoxOpen] = useState(false);

  useEffect(() => {
    const urlCoupon = searchParams.get("coupon");
    if (urlCoupon && discounts.length > 0 && !appliedCoupon) {
      const found = discounts.find(
        (d) =>
          d.code.toUpperCase() === urlCoupon.toUpperCase() &&
          d.status !== "inactive"
      );
      if (found && (!found.minOrderValue || subtotal >= found.minOrderValue)) {
        setAppliedCoupon(found);
      }
    }
  }, [searchParams, discounts, subtotal, appliedCoupon]);

  const { totalSavings, lineDiscounts } = useMemo(() => {
    const map: Record<
      string,
      {
        code: string;
        originalPrice: number;
        finalPrice: number;
        savings: number;
      }
    > = {};
    let totalSavingsAmount = 0;

    if (!appliedCoupon) return { totalSavings: 0, lineDiscounts: {} };
    if (appliedCoupon.minOrderValue && subtotal < appliedCoupon.minOrderValue) {
      return { totalSavings: 0, lineDiscounts: {} };
    }

    const type = String(appliedCoupon.type || "").toLowerCase();
    const value = Number(appliedCoupon.value) || 0;

    lines.forEach((l: any) => {
      let isMatch = false;

      if (appliedCoupon.appliesTo === "product" && appliedCoupon.productId) {
        const isProductMatch =
          String(l.productId) === String(appliedCoupon.productId);
        const isCategoryMatch = appliedCoupon.category
          ? l.category?.toLowerCase() === appliedCoupon.category?.toLowerCase()
          : true;
        if (isProductMatch && isCategoryMatch) isMatch = true;
      } else if (
        appliedCoupon.appliesTo === "category" &&
        appliedCoupon.category
      ) {
        if (
          l.category?.toLowerCase() === appliedCoupon.category?.toLowerCase()
        ) {
          isMatch = true;
        }
      } else {
        isMatch = true;
      }

      if (isMatch) {
        let unitSavings = 0;
        if (type === "percentage")
          unitSavings = (Number(l.price) * value) / 100;
        else if (type === "fixed") unitSavings = value;

        const lineSavings = unitSavings * Number(l.qty);
        totalSavingsAmount += lineSavings;

        map[`${l.productId}-${l.variant ?? ""}`] = {
          code: appliedCoupon.code,
          originalPrice: Number(l.price),
          finalPrice: Number(l.price) - unitSavings,
          savings: lineSavings,
        };
      }
    });

    totalSavingsAmount = Math.min(totalSavingsAmount, subtotal);
    return { totalSavings: totalSavingsAmount, lineDiscounts: map };
  }, [lines, subtotal, appliedCoupon]);

  const total = Math.max(0, subtotal + shipping - totalSavings);

  const handleApplyCoupon = (codeToApply?: string) => {
    setCouponError("");
    const code = (codeToApply || couponInput).trim().toUpperCase();
    if (!code) return setCouponError("Please enter a code.");

    const found = discounts.find((c) => {
      const s = String(c.status || "").toLowerCase();
      return (
        c.code.toUpperCase() === code && s !== "inactive" && s !== "expired"
      );
    });

    if (!found) return setCouponError("Invalid or expired coupon code.");

    if (found.expiresAt) {
      const expiryDate = new Date(found.expiresAt);
      expiryDate.setHours(23, 59, 59, 999);
      if (expiryDate < new Date())
        return setCouponError("This coupon has expired.");
    }

    if (found.minOrderValue && subtotal < found.minOrderValue) {
      return setCouponError(
        `Minimum order value of ₹${found.minOrderValue} required.`
      );
    }

    if (found.appliesTo === "product" && found.productId) {
      const hasProduct = lines.some(
        (l: any) => String(l.productId) === String(found.productId)
      );
      if (!hasProduct)
        return setCouponError(
          "This coupon is not applicable to items in your bag."
        );
    }

    setAppliedCoupon(found);
    setCouponInput("");
    setIsCouponBoxOpen(false);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError("");
  };

  const suggestedCoupons = useMemo(() => {
    if (appliedCoupon) return [];
    return discounts
      .filter((d) => {
        const status = String(d.status || "").toLowerCase();
        if (
          status === "inactive" ||
          status === "expired" ||
          status === "disabled"
        ) {
          return false;
        }
        if (d.expiresAt) {
          const expiryDate = new Date(d.expiresAt);
          expiryDate.setHours(23, 59, 59, 999);
          if (expiryDate < new Date()) return false;
        }
        if (d.minOrderValue && subtotal < d.minOrderValue) return false;
        if (d.appliesTo === "product" && d.productId) {
          return lines.some(
            (l: any) => String(l.productId) === String(d.productId)
          );
        }
        if (d.appliesTo === "category" && d.category) {
          return lines.some(
            (l: any) => l.category?.toLowerCase() === d.category?.toLowerCase()
          );
        }
        return true;
      })
      .slice(0, 3);
  }, [discounts, lines, subtotal, appliedCoupon]);

  let contextStock: Record<string, number> = {};
  let contextVariantsMap: Record<string, Record<string, number>> = {};
  try {
    const stockCtx = useStockContext() as any;
    if (stockCtx?.stockMap) contextStock = stockCtx.stockMap;
    if (stockCtx?.variantsMap) contextVariantsMap = stockCtx.variantsMap;
  } catch {
    contextStock = {};
    contextVariantsMap = {};
  }

  const liveStockMap = { ...contextStock, ...explicitStockMap };

  const normVariant = (s: unknown) =>
    String(s ?? "")
      .toLowerCase()
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean)
      .sort()
      .join("|");

  const getLineStock = (line: any): number => {
    const pid = String(line?.productId ?? "");
    const hasVariantOnLine =
      !!line?.variant && String(line.variant).trim() !== "";
    const cleanVariant = String(line?.variant ?? "").trim().toLowerCase();

    if (hasVariantOnLine && pid && contextVariantsMap[pid]) {
      const pVarMap = contextVariantsMap[pid];
      if (pVarMap[cleanVariant] !== undefined) {
        return Math.max(0, Number(pVarMap[cleanVariant]) || 0);
      }
      const targetKey = normVariant(line.variant);
      const matchedEntry = Object.entries(pVarMap).find(
        ([k]) => normVariant(k) === targetKey
      );
      if (matchedEntry) {
        return Math.max(0, Number(matchedEntry[1]) || 0);
      }
    }

    if (line?.maxStock !== undefined && line?.maxStock !== null) {
      return Math.max(0, Number(line.maxStock) || 0);
    }

    if (!hasVariantOnLine && liveStockMap[pid] !== undefined) {
      return Math.max(0, Number(liveStockMap[pid]) || 0);
    }

    return 999;
  };

  const initialPhone = (customer?.phone || "").replace(/\D/g, "").slice(-10);

  const [form, setForm] = useState({
    name: customer?.name || "",
    email: customer?.email || "",
    phone: initialPhone,
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "upi" as "upi" | "card" | "cod",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  };

  const stockErrors: string[] = [];
  lines.forEach((l: any) => {
    const available = getLineStock(l);
    if (available <= 0) {
      stockErrors.push(`${l.name} is sold out.`);
    } else if (l.qty > available) {
      stockErrors.push(`Only ${available} units available for ${l.name}.`);
    }
  });

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-rose-200 border-t-[#1E191B]" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-7 w-7" strokeWidth={1.5} />}
        title="Nothing to check out"
        body="Your beauty bag is empty. Add shades or kits and return here."
        action={{ label: "Shop Beauty", href: `${base}?page=products` }}
      />
    );
  }

  const redirectToAuth = () => {
    const targetCheckout = `${base}?page=checkout`;
    router.push(
      `${base}?page=account-register&redirect=${encodeURIComponent(targetCheckout)}`
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customer) {
      console.log("[ROOP CHECKOUT] Blocked: customer missing, redirecting to auth");
      redirectToAuth();
      return;
    }

    if (stockErrors.length > 0) {
      console.log("[ROOP CHECKOUT] Blocked: stock error", stockErrors[0]);
      setError(stockErrors[0]);
      return;
    }

    const errors: Record<string, string> = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errors.name = "Please enter your full name.";
    }
    const cleanPhone = form.phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phone = "Please enter a valid 10-digit mobile number.";
    }
    const cleanEmail = form.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!form.address.trim() || form.address.trim().length < 4) {
      errors.address = "Please enter your complete street address.";
    }
    if (!form.city.trim() || form.city.trim().length < 2) {
      errors.city = "City is required.";
    }
    if (!form.state.trim() || form.state.trim().length < 2) {
      errors.state = "State is required.";
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      errors.pincode = "Enter a valid 6-digit pincode.";
    }

    if (Object.keys(errors).length > 0) {
      console.log("[ROOP CHECKOUT] Validation failed:", errors);
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    const fullPhone = `+91${cleanPhone}`;
    const serializedLines = lines.map((l: any) => ({
      productId: l.productId,
      name: l.name,
      image: getLineImage(l),
      price: l.price,
      qty: l.qty,
      variant: l.variant,
    }));

    try {
      if (form.paymentMethod === "cod") {
        const url = `/api/orders?slug=${slug}`;
        const payload = {
          name: form.name.trim(),
          email: cleanEmail,
          phone: fullPhone,
          line1: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          paymentStatus: "pending",
          paymentMethod: "cod",
          discount: totalSavings,
          couponCode: appliedCoupon?.code || null,
          lines: serializedLines,
        };

        console.log("[ROOP API CALL] POST", url, {
          slug,
          itemCount: serializedLines.length,
          total,
          payload,
        });

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        console.log("[ROOP API RESPONSE] POST", url, {
          ok: res.ok,
          status: res.status,
          data,
        });

        if (!res.ok) throw new Error(data.error || "Could not place order");

        clear();
        router.push(`${base}?page=order-confirmed&order=${data.orderNumber}`);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Razorpay SDK failed to load.");

      const createUrl = "/api/razorpay/create-order";
      console.log("[ROOP API CALL] POST", createUrl, { slug, amount: total });

      const createRes = await fetch(createUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          amount: total,
          customerName: form.name.trim(),
          customerEmail: cleanEmail,
          customerPhone: fullPhone,
        }),
      });

      const createData = await createRes.json();
      console.log("[ROOP API RESPONSE] POST", createUrl, {
        ok: createRes.ok,
        status: createRes.status,
        data: createData,
      });

      if (!createRes.ok || !createData.success) {
        throw new Error(createData.error || "Failed to initialize payment");
      }

      const options = {
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency,
        name: createData.storeName,
        description: `Order · ${lines.length} item(s)`,
        order_id: createData.razorpayOrderId,
        prefill: {
          name: form.name.trim(),
          email: cleanEmail,
          contact: fullPhone,
        },
        theme: { color: "#8E3B52" },
        handler: async (response: any) => {
          try {
            const verifyUrl = "/api/razorpay/verify";
            const verifyPayload = {
              slug,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              customerName: form.name.trim(),
              customerEmail: cleanEmail,
              items: serializedLines,
              subtotal,
              shipping,
              discount: totalSavings,
              couponCode: appliedCoupon?.code || null,
              totalAmount: total,
              address: {
                line1: form.address.trim(),
                city: form.city.trim(),
                state: form.state.trim(),
                pincode: form.pincode.trim(),
                phone: fullPhone,
              },
            };

            console.log("[ROOP API CALL] POST", verifyUrl, {
              slug,
              razorpay_order_id: response.razorpay_order_id,
              totalAmount: total,
            });

            const verifyRes = await fetch(verifyUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(verifyPayload),
            });

            const verifyData = await verifyRes.json();
            console.log("[ROOP API RESPONSE] POST", verifyUrl, {
              ok: verifyRes.ok,
              status: verifyRes.status,
              data: verifyData,
            });

            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(
                verifyData.error || "Payment verification failed"
              );
            }

            clear();
            router.push(
              `${base}?page=order-confirmed&order=${verifyData.orderNumber}`
            );
          } catch (err: any) {
            console.log("[ROOP API ERROR] verify:", err?.message || err);
            setError(err?.message || "Payment processed but order failed");
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            console.log("[ROOP CHECKOUT] Razorpay modal dismissed");
            setError("Payment cancelled.");
            setLoading(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (response: any) => {
        console.log("[ROOP CHECKOUT] Razorpay payment failed:", response?.error);
        setError(response.error?.description || "Payment failed.");
        setLoading(false);
      });
      rzp.open();
    } catch (err: any) {
      console.log("[ROOP API ERROR] submit:", err?.message || err);
      setError(err?.message || "Something went wrong");
      setLoading(false);
    }
  };

  const labelClass =
    "mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A666C]";

  return (
    <section className="min-h-screen bg-white text-[#1E191B]">
      <div className="mx-auto max-w-[1440px] px-4 pt-8 pb-16 sm:px-6 lg:px-10 lg:pt-12">
        <div className="flex flex-col gap-4 border-b border-rose-100 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
              ROOP CHECKOUT
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#1E191B] sm:text-4xl">
              Complete Your{" "}
              <span className="italic font-normal text-rose-900">Order</span>
            </h1>
          </div>
          <Link
            href={`${base}?page=cart`}
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E191B] hover:text-rose-900"
          >
            ← Back to Bag
          </Link>
        </div>

        <form onSubmit={submit} noValidate className="mt-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_420px] lg:gap-10">
            <div className="space-y-6">
              {/* Contact */}
              <div className="rounded-sm border border-rose-100 bg-[#FBF2F3]/50 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                  1. Contact Details
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D4F5D]" />
                      <input
                        value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          clearFieldError("name");
                        }}
                        placeholder="Enter your full name"
                        className="h-11 w-full rounded-sm border border-rose-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-[#1E191B]"
                      />
                    </div>
                    {fieldErrors.name && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-rose-800">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Mobile Number *</label>
                    <div className="flex items-center">
                      <span className="flex h-11 items-center rounded-l-sm border border-r-0 border-rose-200 bg-white px-3 text-xs font-bold">
                        +91
                      </span>
                      <div className="relative w-full">
                        <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D4F5D]" />
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={form.phone}
                          onChange={(e) => {
                            const digits = e.target.value
                              .replace(/\D/g, "")
                              .slice(0, 10);
                            setForm({ ...form, phone: digits });
                            if (digits.length === 10) clearFieldError("phone");
                          }}
                          placeholder="10-digit mobile number"
                          className="h-11 w-full rounded-r-sm border border-rose-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-[#1E191B]"
                        />
                      </div>
                    </div>
                    {fieldErrors.phone && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-rose-800">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D4F5D]" />
                      <input
                        type="email"
                        value={form.email}
                        readOnly={Boolean(customer?.email)}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          clearFieldError("email");
                        }}
                        placeholder="you@example.com"
                        className="h-11 w-full rounded-sm border border-rose-200 bg-white pl-10 pr-10 text-sm outline-none focus:border-[#1E191B]"
                      />
                      {customer?.email && (
                        <Lock className="absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D4F5D]" />
                      )}
                    </div>
                    {fieldErrors.email && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-rose-800">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="rounded-sm border border-rose-100 bg-[#FBF2F3]/50 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                  2. Delivery Address
                </h2>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className={labelClass}>Street Address *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D4F5D]" />
                      <input
                        value={form.address}
                        onChange={(e) => {
                          setForm({ ...form, address: e.target.value });
                          clearFieldError("address");
                        }}
                        placeholder="House/flat, street, locality"
                        className="h-11 w-full rounded-sm border border-rose-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-[#1E191B]"
                      />
                    </div>
                    {fieldErrors.address && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-rose-800">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {fieldErrors.address}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className={labelClass}>City *</label>
                      <input
                        value={form.city}
                        onChange={(e) => {
                          setForm({ ...form, city: e.target.value });
                          clearFieldError("city");
                        }}
                        placeholder="City"
                        className="h-11 w-full rounded-sm border border-rose-200 bg-white px-3.5 text-sm outline-none focus:border-[#1E191B]"
                      />
                      {fieldErrors.city && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-800">
                          {fieldErrors.city}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className={labelClass}>State *</label>
                      <input
                        value={form.state}
                        onChange={(e) => {
                          setForm({ ...form, state: e.target.value });
                          clearFieldError("state");
                        }}
                        placeholder="State"
                        className="h-11 w-full rounded-sm border border-rose-200 bg-white px-3.5 text-sm outline-none focus:border-[#1E191B]"
                      />
                      {fieldErrors.state && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-800">
                          {fieldErrors.state}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className={labelClass}>Pincode *</label>
                      <input
                        value={form.pincode}
                        maxLength={6}
                        inputMode="numeric"
                        onChange={(e) => {
                          const digits = e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6);
                          setForm({ ...form, pincode: digits });
                          if (digits.length === 6) clearFieldError("pincode");
                        }}
                        placeholder="6-digit pincode"
                        className="h-11 w-full rounded-sm border border-rose-200 bg-white px-3.5 text-sm outline-none focus:border-[#1E191B]"
                      />
                      {fieldErrors.pincode && (
                        <p className="mt-1 text-[11px] font-semibold text-rose-800">
                          {fieldErrors.pincode}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="rounded-sm border border-rose-100 bg-[#FBF2F3]/50 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                  3. Payment Method
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      ["upi", "UPI", "GPay · PhonePe", Smartphone],
                      ["card", "Card", "Credit · Debit", CreditCard],
                      ["cod", "COD", "Pay on delivery", Banknote],
                    ] as const
                  ).map(([k, t, sub, Icon]) => (
                    <button
                      type="button"
                      key={k}
                      onClick={() => setForm({ ...form, paymentMethod: k })}
                      className={`relative flex cursor-pointer flex-col items-start gap-2 rounded-sm border p-4 text-left transition ${
                        form.paymentMethod === k
                          ? "border-[#1E191B] bg-white"
                          : "border-rose-200 bg-white/70 hover:border-[#1E191B]/50"
                      }`}
                    >
                      <Icon className="h-5 w-5 text-[#1E191B]" strokeWidth={1.7} />
                      <div>
                        <p className="text-xs font-bold text-[#1E191B]">{t}</p>
                        <p className="text-[10.5px] text-[#6B5B60]">{sub}</p>
                      </div>
                      {form.paymentMethod === k && (
                        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#1E191B] text-white">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <aside className="h-fit rounded-sm border border-rose-200/80 bg-[#FBF2F3] p-5 sm:p-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-rose-200/60 pb-3.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#1E191B]">
                  <Sparkles className="h-3.5 w-3.5 text-[#7D4F5D]" /> Order
                  Summary
                </span>
                <span className="text-xs font-semibold text-[#6B5B60] tabular-nums">
                  {lines.length} {lines.length === 1 ? "item" : "items"}
                </span>
              </div>

              <ul className="max-h-72 divide-y divide-rose-200/50 overflow-y-auto">
                {lines.map((l: any, i: number) => {
                  const key = `${l.productId}-${l.variant ?? ""}`;
                  const lineDisc = lineDiscounts[key];
                  const lineImg = getLineImage(l);

                  return (
                    <li
                      key={`${key}-${i}`}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-sm border border-rose-200/60 bg-[#F8EAEC]">
                          {lineImg && (
                            <img
                              src={lineImg}
                              alt={l.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#1E191B]">
                            {l.name} × {l.qty}
                          </p>
                          {l.variant && (
                            <p className="truncate text-[11px] text-[#6B5B60]">
                              {l.variant}
                            </p>
                          )}
                          {lineDisc && (
                            <span className="mt-1 inline-block rounded-xs bg-white px-1.5 py-0.5 text-[9.5px] font-bold text-rose-900">
                              {lineDisc.code} · Saved{" "}
                              {formatMoney(lineDisc.savings)}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="shrink-0 text-xs font-bold tabular-nums text-[#1E191B]">
                        {formatMoney(l.price * l.qty)}
                      </p>
                    </li>
                  );
                })}
              </ul>

              {/* Coupon */}
              <div className="mt-4 border-t border-rose-200/60 pt-4">
                {!appliedCoupon ? (
                  <div>
                    {!isCouponBoxOpen ? (
                      <button
                        type="button"
                        onClick={() => setIsCouponBoxOpen(true)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-sm border border-dashed border-rose-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1E191B]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Ticket className="h-3.5 w-3.5 text-[#7D4F5D]" />
                          Apply Coupon
                        </span>
                        <ChevronRight className="h-4 w-4 text-[#6B5B60]" />
                      </button>
                    ) : (
                      <div className="space-y-2 rounded-sm border border-rose-200 bg-white p-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) =>
                              setCouponInput(e.target.value.toUpperCase())
                            }
                            placeholder="Enter code"
                            className="h-9 flex-1 rounded-sm border border-rose-200 px-3 text-xs uppercase outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleApplyCoupon()}
                            className="h-9 cursor-pointer rounded-sm bg-[#1E191B] px-3.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white"
                          >
                            Apply
                          </button>
                        </div>
                        {couponError && (
                          <p className="text-[11px] font-semibold text-rose-800">
                            {couponError}
                          </p>
                        )}
                      </div>
                    )}

                    {suggestedCoupons.length > 0 && !isCouponBoxOpen && (
                      <div className="mt-3 space-y-1.5">
                        {suggestedCoupons.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleApplyCoupon(c.code)}
                            className="flex w-full cursor-pointer items-center justify-between rounded-sm border border-rose-200/80 bg-white px-3 py-2 text-left text-xs transition hover:border-[#1E191B]"
                          >
                            <span className="font-mono font-bold text-rose-900">
                              {c.code}
                            </span>
                            <span className="text-[11px] text-[#6B5B60]">
                              {c.type === "percentage"
                                ? `${c.value}% OFF`
                                : `₹${c.value} OFF`}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-sm border border-rose-300 bg-white px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-rose-800" />
                      <div>
                        <p className="font-bold text-[#1E191B]">
                          {appliedCoupon.code} applied
                        </p>
                        <p className="text-[10.5px] text-[#6B5B60]">
                          Saved {formatMoney(totalSavings)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="cursor-pointer text-[#6B5B60] hover:text-rose-900"
                      aria-label="Remove coupon"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <dl className="mt-4 space-y-2 border-t border-rose-200/60 pt-4 text-xs tabular-nums">
                <div className="flex justify-between text-[#5C4E53]">
                  <dt>Subtotal</dt>
                  <dd className="font-semibold text-[#1E191B]">
                    {formatMoney(subtotal)}
                  </dd>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between font-semibold text-rose-900">
                    <dt>Discount</dt>
                    <dd>−{formatMoney(totalSavings)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#5C4E53]">
                  <dt>Shipping</dt>
                  <dd className="font-semibold text-[#1E191B]">
                    {shipping === 0 ? "FREE" : formatMoney(shipping)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-rose-200/60 pt-3 text-base font-bold text-[#1E191B]">
                  <dt>Total</dt>
                  <dd className="font-display text-2xl">{formatMoney(total)}</dd>
                </div>
              </dl>

              {stockErrors.length > 0 && (
                <div className="mt-4 flex items-start gap-2 rounded-sm border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{stockErrors[0]}</span>
                </div>
              )}

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-sm border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || stockErrors.length > 0}
                className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#1E191B] text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {!customer
                    ? "Create Account to Pay"
                    : loading
                      ? "Processing…"
                      : form.paymentMethod === "cod"
                        ? `Place Order · ${formatMoney(total)}`
                        : `Pay ${formatMoney(total)}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </aside>
          </div>
        </form>
      </div>
    </section>
  );
}

export function RoopOrderConfirmedPage({
  base,
  order,
}: {
  base: string;
  order: any;
}) {
  if (!order) {
    return (
      <EmptyState
        icon={<Package className="h-7 w-7" strokeWidth={1.5} />}
        title="Order not found"
        body="We could not locate that order number."
        action={{ label: "Back to shop", href: `${base}?page=products` }}
      />
    );
  }

  return (
    <section className="bg-white px-4 py-16 text-center text-[#1E191B] sm:px-6 lg:py-24">
      <div className="mx-auto max-w-2xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1E191B] text-white">
          <Check className="h-6 w-6" />
        </span>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
          ORDER {order.orderNumber}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          Thank you,{" "}
          <span className="italic font-normal text-rose-900">
            {order.customerName?.split(" ")[0] || "Beauty Lover"}
          </span>
          .
        </h1>
        <p className="mt-3 text-sm text-[#5C4E53]">
          Your order is confirmed. Expected delivery by{" "}
          <strong>
            {order.createdAt
              ? formatDate(
                  new Date(new Date(order.createdAt).getTime() + 5 * 86400000)
                )
              : "soon"}
          </strong>
          .
        </p>
        {Number(order.discount) > 0 && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-sm bg-[#FBF2F3] px-3 py-1 text-xs font-semibold text-rose-900">
            <Tag className="h-3.5 w-3.5" />
            You saved {formatMoney(Number(order.discount))} on this order
          </p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={`${base}?page=products`}
            className="rounded-sm bg-[#1E191B] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white"
          >
            Continue Shopping
          </Link>
          <Link
            href={`${base}?page=orders`}
            className="rounded-sm border border-rose-200 bg-[#FBF2F3] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E191B]"
          >
            View Orders
          </Link>
        </div>
      </div>
    </section>
  );
}

export default RoopCheckoutPage;
