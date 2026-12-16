"use client";

import { useState, useMemo, useEffect } from "react";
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
import { EmptyState, Button } from "../ui/primitives";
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
      // 1. Exact variant combination match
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

      // 2. Partial match (e.g. Color/Shade variant holds the image)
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

export function AtelierCheckoutPage({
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

  // Coupon States
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Discount | null>(null);
  const [couponError, setCouponError] = useState("");
  const [isCouponBoxOpen, setIsCouponBoxOpen] = useState(false);

  // Animation State
  const [showGiftBox, setShowGiftBox] = useState(false);

  useEffect(() => {
    const urlCoupon = searchParams.get("coupon");
    if (urlCoupon && discounts.length > 0 && !appliedCoupon) {
      const found = discounts.find(
        (d) =>
          d.code.toUpperCase() === urlCoupon.toUpperCase() &&
          d.status !== "inactive"
      );
      if (found) {
        if (!found.minOrderValue || subtotal >= found.minOrderValue) {
          setAppliedCoupon(found);
        }
      }
    }
  }, [searchParams, discounts, subtotal, appliedCoupon]);

  // Discount Calculation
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
      } else if (
        String(appliedCoupon.appliesTo) === "order" ||
        String(appliedCoupon.appliesTo) === "all" ||
        !appliedCoupon.appliesTo
      ) {
        isMatch = true;
      }

      if (isMatch) {
        let unitSavings = 0;
        if (type === "percentage") unitSavings = (Number(l.price) * value) / 100;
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
          "This coupon is not applicable to items in your cart."
        );
    }

    setAppliedCoupon(found);
    setCouponInput("");
    setIsCouponBoxOpen(false);

    setShowGiftBox(true);
    setTimeout(() => setShowGiftBox(false), 2500);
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
          return lines.some((l: any) => {
            const isProductMatch =
              String(l.productId) === String(d.productId);
            const isCategoryMatch = d.category
              ? l.category?.toLowerCase() === d.category?.toLowerCase()
              : true;
            return isProductMatch && isCategoryMatch;
          });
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

    let parsedVariants = line?.variants || [];
    if (typeof parsedVariants === "string") {
      try {
        parsedVariants = JSON.parse(parsedVariants);
      } catch {
        parsedVariants = [];
      }
    }

    if (
      Array.isArray(parsedVariants) &&
      parsedVariants.length > 0 &&
      hasVariantOnLine
    ) {
      const target = normVariant(line.variant);
      const matchedVariant = parsedVariants.find((v: any) => {
        if (!v?.options || typeof v.options !== "object") return false;
        const vals = Object.values(v.options)
          .map((x) => String(x ?? "").trim())
          .filter(Boolean);
        if (vals.length === 0) return false;
        return normVariant(vals.join(" / ")) === target;
      });
      if (matchedVariant) {
        return Math.max(0, Number(matchedVariant.inventory) || 0);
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

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForm((prev) => ({ ...prev, phone: digitsOnly }));
    if (digitsOnly.length === 10 && /^[6-9]\d{9}$/.test(digitsOnly)) {
      clearFieldError("phone");
    }
  };

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 6);
    setForm((prev) => ({ ...prev, pincode: digitsOnly }));
    if (digitsOnly.length === 6) clearFieldError("pincode");
  };

  const validateEmail = (
    email: string
  ): { valid: boolean; error?: string } => {
    const clean = (email || "").trim().toLowerCase();
    if (!clean) return { valid: false, error: "email is required." };
    const strictEmailRegex =
      /^[a-zA-Z0-9]+([._%+-][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,10}$/;
    if (!strictEmailRegex.test(clean)) {
      return { valid: false, error: "please enter a valid email address." };
    }
    return { valid: true };
  };

  const stockErrors: string[] = [];
  lines.forEach((l: any) => {
    const available = getLineStock(l);
    if (available <= 0) {
      stockErrors.push(`${l.name} is sold out.`);
    } else if (l.qty > available) {
      stockErrors.push(`only ${available} units available for ${l.name}.`);
    }
  });

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-bone">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-ink" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-7 w-7" strokeWidth={1.5} />}
        title="nothing to check out"
        body="your bag is empty. add a few pieces and come back."
        action={{ label: "shop the drop", href: `${base}?page=products` }}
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
      redirectToAuth();
      return;
    }

    if (stockErrors.length > 0) {
      setError(stockErrors[0]);
      return;
    }

    const errors: Record<string, string> = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errors.name = "please enter your full name.";
    }
    const cleanPhone = form.phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phone = "please enter a valid 10-digit mobile number.";
    }
    const emailCheck = validateEmail(form.email);
    if (!emailCheck.valid) {
      errors.email = emailCheck.error || "invalid email address.";
    }
    if (!form.address.trim() || form.address.trim().length < 4) {
      errors.address = "please enter your complete street address.";
    }
    if (!form.city.trim() || form.city.trim().length < 2) {
      errors.city = "city is required.";
    }
    if (!form.state.trim() || form.state.trim().length < 2) {
      errors.state = "state is required.";
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      errors.pincode = "enter a valid 6-digit pincode.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    const fullPhone = `+91${cleanPhone}`;
    const cleanEmail = form.email.trim().toLowerCase();

    const serializedLines = lines.map((l: any) => {
      const resolvedImage = getLineImage(l);
      return {
        productId: l.productId,
        name: l.name,
        image: resolvedImage,
        price: l.price,
        qty: l.qty,
        variant: l.variant,
      };
    });

    try {
      if (form.paymentMethod === "cod") {
        const res = await fetch(`/api/orders?slug=${slug}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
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
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "could not place order");

        clear();
        router.push(`${base}?page=order-confirmed&order=${data.orderNumber}`);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("razorpay SDK failed to load.");

      const createRes = await fetch("/api/razorpay/create-order", {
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
      if (!createRes.ok || !createData.success) {
        throw new Error(createData.error || "failed to initialize payment");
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
        theme: { color: "#0E6B54" },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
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
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(
                verifyData.error || "payment verification failed"
              );
            }

            clear();
            router.push(
              `${base}?page=order-confirmed&order=${verifyData.orderNumber}`
            );
          } catch (err: any) {
            setError(err?.message || "payment processed but order failed");
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setError("payment cancelled.");
            setLoading(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (response: any) => {
        setError(response.error?.description || "payment failed.");
        setLoading(false);
      });
      rzp.open();
    } catch (err: any) {
      setError(err?.message || "something went wrong");
      setLoading(false);
    }
  };

  const label =
    "mb-2 block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-stone";

  return (
    <section className="relative min-h-screen overflow-x-clip bg-bone">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[400px] overflow-hidden">
        <div className="absolute -left-20 top-20 h-[320px] w-[320px] rounded-full bg-accent/5 blur-[100px]" />
        <div className="absolute -right-20 top-40 h-[300px] w-[300px] rounded-full bg-accent/8 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-[1600px] px-4 pt-10 pb-16 sm:px-6 lg:px-10 lg:pt-14">
        <div className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-1.5 w-1.5 rounded-full bg-accent" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-stone">
                checkout · step 2 of 2
              </p>
            </div>
            <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.5rem)] font-medium leading-[0.98] tracking-[-0.03em] text-ink">
              almost <em className="italic font-normal text-accent">yours</em>
            </h1>
            <p className="mt-2 text-[13px] text-graphite">
              review your order and complete payment
            </p>
          </div>
          <Link
            href={`${base}?page=cart`}
            className="group inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink transition hover:gap-3 cursor-pointer"
          >
            <span className="text-stone">←</span> back to bag
          </Link>
        </div>

        <form onSubmit={submit} noValidate className="mt-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-12">
            <div className="min-w-0 space-y-6">
              {/* ─── CONTACT ─── */}
              <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-[13px] font-bold text-white">
                    1
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">
                      contact
                    </h2>
                    <p className="text-[11px] text-stone">
                      we will send order updates here
                    </p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={label}>full name *</label>
                    <div className="relative">
                      <User
                        className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                        strokeWidth={1.8}
                      />
                      <input
                        value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          clearFieldError("name");
                        }}
                        placeholder="enter your full name"
                        className={`h-12 w-full rounded-xl border bg-white pl-11 pr-4 text-[14px] text-ink outline-none transition-all duration-200 placeholder:text-stone/50 ${
                          fieldErrors.name
                            ? "border-red-500 bg-red-50/20 focus:border-red-500"
                            : "border-line focus:border-ink focus:shadow-[0_0_0_4px_rgba(0,0,0,0.04)]"
                        }`}
                      />
                    </div>
                    {fieldErrors.name && (
                      <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className={label}>mobile number *</label>
                    <div className="flex items-center">
                      <div
                        className={`flex h-12 items-center rounded-l-xl border border-r-0 px-3.5 text-xs font-semibold text-ink ${
                          fieldErrors.phone
                            ? "border-red-500 bg-red-50/30"
                            : "border-line bg-stone/5"
                        }`}
                      >
                        +91
                      </div>
                      <div className="relative w-full min-w-0">
                        <Phone
                          className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                          strokeWidth={1.8}
                        />
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={form.phone}
                          onChange={handlePhoneChange}
                          placeholder="10-digit number"
                          className={`h-12 w-full rounded-r-xl border bg-white pl-11 pr-4 text-[14px] text-ink outline-none transition-all duration-200 placeholder:text-stone/50 ${
                            fieldErrors.phone
                              ? "border-red-500 bg-red-50/20 focus:border-red-500"
                              : "border-line focus:border-ink focus:shadow-[0_0_0_4px_rgba(0,0,0,0.04)]"
                          }`}
                        />
                      </div>
                    </div>
                    {fieldErrors.phone && (
                      <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className={label}>
                      email{" "}
                      <span className="text-[9px] normal-case tracking-normal text-stone/70">
                        (from your account)
                      </span>
                    </label>
                    <div className="relative">
                      <Mail
                        className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                        strokeWidth={1.8}
                      />
                      <input
                        type="email"
                        value={form.email}
                        readOnly
                        disabled
                        className="h-12 w-full rounded-xl border border-line/60 bg-bone/50 pl-11 pr-11 text-[14px] text-ink/70 outline-none cursor-not-allowed"
                      />
                      <Lock
                        className="absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone/60"
                        strokeWidth={2}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── ADDRESS ─── */}
              <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-[13px] font-bold text-white">
                    2
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">
                      delivery address
                    </h2>
                    <p className="text-[11px] text-stone">
                      where should we ship your order?
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className={label}>street address *</label>
                    <div className="relative">
                      <MapPin
                        className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                        strokeWidth={1.8}
                      />
                      <input
                        value={form.address}
                        onChange={(e) => {
                          setForm({ ...form, address: e.target.value });
                          clearFieldError("address");
                        }}
                        placeholder="flat, building, street, area"
                        className={`h-12 w-full rounded-xl border bg-white pl-11 pr-4 text-[14px] text-ink outline-none transition-all duration-200 placeholder:text-stone/50 ${
                          fieldErrors.address
                            ? "border-red-500 bg-red-50/20 focus:border-red-500"
                            : "border-line focus:border-ink focus:shadow-[0_0_0_4px_rgba(0,0,0,0.04)]"
                        }`}
                      />
                    </div>
                    {fieldErrors.address && (
                      <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {fieldErrors.address}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className={label}>city *</label>
                      <input
                        value={form.city}
                        onChange={(e) => {
                          setForm({ ...form, city: e.target.value });
                          clearFieldError("city");
                        }}
                        placeholder="city"
                        className={`h-12 w-full rounded-xl border bg-white px-4 text-[14px] text-ink outline-none transition-all duration-200 placeholder:text-stone/50 ${
                          fieldErrors.city
                            ? "border-red-500 bg-red-50/20 focus:border-red-500"
                            : "border-line focus:border-ink focus:shadow-[0_0_0_4px_rgba(0,0,0,0.04)]"
                        }`}
                      />
                      {fieldErrors.city && (
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {fieldErrors.city}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className={label}>state *</label>
                      <input
                        value={form.state}
                        onChange={(e) => {
                          setForm({ ...form, state: e.target.value });
                          clearFieldError("state");
                        }}
                        placeholder="state"
                        className={`h-12 w-full rounded-xl border bg-white px-4 text-[14px] text-ink outline-none transition-all duration-200 placeholder:text-stone/50 ${
                          fieldErrors.state
                            ? "border-red-500 bg-red-50/20 focus:border-red-500"
                            : "border-line focus:border-ink focus:shadow-[0_0_0_4px_rgba(0,0,0,0.04)]"
                        }`}
                      />
                      {fieldErrors.state && (
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {fieldErrors.state}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className={label}>pincode *</label>
                      <input
                        value={form.pincode}
                        onChange={handlePincodeChange}
                        placeholder="6-digit pincode"
                        inputMode="numeric"
                        maxLength={6}
                        className={`h-12 w-full rounded-xl border bg-white px-4 text-[14px] text-ink outline-none transition-all duration-200 placeholder:text-stone/50 ${
                          fieldErrors.pincode
                            ? "border-red-500 bg-red-50/20 focus:border-red-500"
                            : "border-line focus:border-ink focus:shadow-[0_0_0_4px_rgba(0,0,0,0.04)]"
                        }`}
                      />
                      {fieldErrors.pincode && (
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {fieldErrors.pincode}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── PAYMENT ─── */}
              <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-[13px] font-bold text-white">
                    3
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">
                      payment method
                    </h2>
                    <p className="text-[11px] text-stone">
                      choose how you would like to pay
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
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
                      className={`relative flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all duration-200 cursor-pointer ${
                        form.paymentMethod === k
                          ? "border-ink bg-bone/50 shadow-[0_0_0_1px_#000]"
                          : "border-line bg-white hover:border-ink/50"
                      }`}
                    >
                      <Icon className="h-5 w-5 text-ink" strokeWidth={1.8} />
                      <div>
                        <p className="text-[13px] font-semibold text-ink">
                          {t}
                        </p>
                        <p className="text-[10.5px] text-stone">{sub}</p>
                      </div>
                      {form.paymentMethod === k && (
                        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-2 text-[11.5px] text-stone">
                  <Lock className="h-3.5 w-3.5" strokeWidth={2} />
                  {form.paymentMethod === "cod"
                    ? "pay in cash when your order arrives."
                    : "secure payment powered by Razorpay · 256-bit encrypted"}
                </p>
              </div>
            </div>

            {/* ─── RIGHT SIDE: ORDER SUMMARY ─── */}
            <aside className="h-fit w-full lg:sticky lg:top-24 relative">
              <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_4px_24px_-12px_rgba(0,0,0,0.08)]">
                {/* 1. HEADER */}
                <div className="relative overflow-hidden border-b border-line/80 bg-white px-4 py-4">
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-16 w-32 rounded-full bg-accent/5 blur-[30px]" />
                  </div>

                  <div className="relative flex flex-col items-center justify-center text-center">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-gradient-to-r from-accent/5 to-accent/10 px-3 py-1 shadow-sm">
                      <Sparkles
                        className="h-3 w-3 text-accent"
                        strokeWidth={2.2}
                      />
                      <span className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-accent">
                        Your Bag to Order
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12px] font-medium text-graphite flex items-center justify-center gap-1">
                      <span className="font-display text-[14px] font-bold text-ink">
                        {lines.length}
                      </span>
                      {lines.length === 1 ? "piece" : "Products"} in your order
                    </p>
                  </div>
                </div>

                {/* ITEMS LIST */}
                <ul className="max-h-[320px] divide-y divide-line/80 overflow-y-auto px-5">
                  {lines.map((l: any, i: number) => {
                    const key = `${l.productId}-${l.variant ?? ""}`;
                    const lineDisc = lineDiscounts[key];
                    const lineImg = getLineImage(l);

                    return (
                      <li
                        key={`${l.productId}-${l.variant ?? ""}-${i}`}
                        onClick={() => router.push(`${base}?page=cart`)}
                        title="Click to edit in Bag"
                        className="group relative flex items-center gap-4 py-4 cursor-pointer transition-colors duration-200 hover:bg-stone/5 -mx-5 px-5"
                      >
                        <div className="relative shrink-0">
                          <div className="h-[76px] w-[58px] overflow-hidden rounded-md border border-line bg-bone-2 transition-transform duration-500 group-hover:scale-[1.03]">
                            {lineImg && (
                              <img
                                src={lineImg}
                                alt={l.name}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>

                          <span className="absolute -right-1.5 -top-1.5 flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white transition-colors duration-200 group-hover:bg-accent">
                            {l.qty}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-bold text-ink transition-colors duration-200 group-hover:text-accent">
                            {l.name}
                          </p>

                          {l.variant && (
                            <p className="mt-0.5 truncate text-[11px] text-stone">
                              {l.variant}
                            </p>
                          )}

                          {lineDisc && (
                            <p className="mt-1.5 inline-flex items-center gap-1 rounded bg-accent/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-accent">
                              <Tag className="h-2.5 w-2.5" />
                              {lineDisc.code} · Saved{" "}
                              {formatMoney(lineDisc.savings)}
                            </p>
                          )}
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-[14px] font-bold text-ink tabular-nums">
                            {formatMoney(l.price * l.qty)}
                          </p>

                          {lineDisc && lineDisc.originalPrice > l.price && (
                            <p className="mt-0.5 text-[11px] font-medium text-stone/70 line-through tabular-nums">
                              {formatMoney(lineDisc.originalPrice * l.qty)}
                            </p>
                          )}

                          <div className="mt-1 flex h-3 items-center justify-end overflow-hidden">
                            <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-accent opacity-0 transition-all duration-300 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100">
                              Edit{" "}
                              <ArrowRight
                                className="h-2.5 w-2.5"
                                strokeWidth={3}
                              />
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* PRICING SUMMARY */}
                <div className="space-y-4 border-t border-line px-6 py-5 text-[13px]">
                  <div className="flex justify-between text-graphite">
                    <span>Subtotal</span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatMoney(subtotal)}
                    </span>
                  </div>

                  {/* COUPON SECTION */}
                  <div className="border-b border-line/50 pb-4">
                    {!appliedCoupon ? (
                      <div>
                        {!isCouponBoxOpen ? (
                          <button
                            type="button"
                            onClick={() => setIsCouponBoxOpen(true)}
                            className="flex w-full items-center justify-between rounded-lg border border-dashed border-stone/30 bg-stone/5 px-4 py-3 text-[12px] font-semibold text-ink transition hover:bg-stone/10"
                          >
                            <span className="flex items-center gap-2">
                              <Ticket className="h-4 w-4 text-accent" /> Apply
                              Coupon
                            </span>
                            <ChevronRight className="h-4 w-4 text-stone" />
                          </button>
                        ) : (
                          <div className="rounded-xl border border-line bg-white p-3 shadow-sm animate-in fade-in slide-in-from-top-2">
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Enter code"
                                value={couponInput}
                                onChange={(e) =>
                                  setCouponInput(e.target.value.toUpperCase())
                                }
                                className="h-10 flex-1 rounded-md border border-line px-3 text-[12px] focus:border-ink focus:outline-none uppercase"
                              />
                              <button
                                type="button"
                                onClick={() => handleApplyCoupon()}
                                className="h-10 bg-ink px-4 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-accent cursor-pointer rounded-md"
                              >
                                Apply
                              </button>
                            </div>
                            {couponError && (
                              <p className="mt-2 text-[11px] font-medium text-red-600">
                                {couponError}
                              </p>
                            )}
                          </div>
                        )}

                        {suggestedCoupons.length > 0 && !isCouponBoxOpen && (
                          <div className="mt-4 space-y-2">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-stone">
                              Available Offers
                            </p>
                            <div className="space-y-2">
                              {suggestedCoupons.map((c) => (
                                <div
                                  key={c.id}
                                  onClick={() => handleApplyCoupon(c.code)}
                                  className="group flex cursor-pointer items-center justify-between rounded-lg border border-accent/20 bg-accent/5 px-3 py-2 transition hover:border-accent hover:bg-accent/10"
                                >
                                  <div>
                                    <p className="text-[12px] font-bold text-accent">
                                      {c.code}
                                    </p>
                                    <p className="text-[10px] text-stone">
                                      {c.type === "percentage"
                                        ? `${c.value}% OFF`
                                        : `Flat ₹${c.value} OFF`}
                                    </p>
                                  </div>
                                  <span className="text-[10px] font-bold text-accent opacity-0 transition group-hover:opacity-100">
                                    Tap to apply
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between rounded-lg border border-accent/20 bg-accent/10 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-accent" />
                          <div>
                            <p className="text-[12px] font-bold text-accent">
                              {appliedCoupon.code} applied
                            </p>
                            <p className="text-[10px] text-accent/80">
                              You saved {formatMoney(totalSavings)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="text-stone hover:text-red-600 transition cursor-pointer p-1"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* DISCOUNT ROW */}
                  {totalSavings > 0 && (
                    <div className="flex justify-between text-accent">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Tag className="h-3.5 w-3.5" /> Discount
                      </span>
                      <span className="font-bold tabular-nums">
                        −{formatMoney(totalSavings)}
                      </span>
                    </div>
                  )}

                  {/* SHIPPING ROW */}
                  <div className="flex justify-between text-graphite">
                    <span>Shipping</span>
                    <span className="font-semibold text-ink tabular-nums">
                      {shipping === 0 ? (
                        <span className="text-accent">Free</span>
                      ) : (
                        formatMoney(shipping)
                      )}
                    </span>
                  </div>

                  {/* TOTAL ROW */}
                  <div className="flex items-baseline justify-between border-t border-line pt-4">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-stone">
                      Total
                    </span>
                    <span className="font-display text-2xl font-bold text-ink tabular-nums">
                      {formatMoney(total)}
                    </span>
                  </div>
                </div>

                {/* ACTION BUTTON */}
                <div className="border-t border-line px-6 py-5">
                  {stockErrors.length > 0 && (
                    <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[12px] font-medium text-red-600">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        {stockErrors[0]} please return to bag to update.
                      </span>
                    </div>
                  )}

                  {error && (
                    <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[12px] font-medium text-red-600">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || stockErrors.length > 0}
                    className="group relative flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-ink text-[11.5px] font-bold uppercase tracking-[0.2em] text-white shadow-lg transition-all duration-300 hover:bg-accent cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {!loading && (
                      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    )}
                    <Lock className="relative h-3.5 w-3.5" strokeWidth={2.4} />
                    <span className="relative">
                      {!customer
                        ? "create account to pay"
                        : loading
                          ? "processing…"
                          : stockErrors.length > 0
                            ? "items unavailable"
                            : form.paymentMethod === "cod"
                              ? `place order · ${formatMoney(total)}`
                              : `pay ${formatMoney(total)}`}
                    </span>
                    {!loading && (
                      <ArrowRight
                        className="relative h-4 w-4 transition-transform group-hover:translate-x-1"
                        strokeWidth={2.4}
                      />
                    )}
                  </button>
                  <p className="mt-3 text-center text-[10px] uppercase tracking-[0.16em] text-stone">
                    secure · UPI · cards · COD
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════
// ORDER CONFIRMED
// ═══════════════════════════════════════════════════════
export function AtelierOrderConfirmedPage({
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
        title="order not found"
        body="we could not locate that order number."
        action={{ label: "back to shop", href: `${base}?page=products` }}
      />
    );
  }

  return (
    <section className="bg-bone">
      <div className="mx-auto max-w-3xl px-5 py-20 lg:py-28 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-white">
          <Check className="h-7 w-7" strokeWidth={3} />
        </span>
        <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-stone">
          order {order.orderNumber}
        </p>
        <h1 className="mt-3 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1] tracking-[-0.02em]">
          thank you,{" "}
          <em className="italic font-normal text-accent">
            {order.customerName?.split(" ")[0]}
          </em>
          .
        </h1>
        <p className="mx-auto mt-5 max-w-md text-[15px] text-graphite">
          your order is confirmed. expected delivery by{" "}
          <strong>
            {order.createdAt
              ? formatDate(
                  new Date(
                    new Date(order.createdAt).getTime() + 5 * 86400000
                  )
                )
              : "—"}
          </strong>
          .
        </p>

        {Number(order.discount) > 0 && (
          <p className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-[11px] font-semibold text-accent">
            <Tag className="h-3 w-3" />
            you saved {formatMoney(Number(order.discount))} on this order
          </p>
        )}

        <div className="mt-10 flex justify-center gap-3">
          <Button href={`${base}?page=products`}>continue shopping</Button>
          <Button href={`${base}?page=orders`} variant="outline">
            view my orders
          </Button>
        </div>
      </div>
    </section>
  );
}

export default AtelierCheckoutPage;