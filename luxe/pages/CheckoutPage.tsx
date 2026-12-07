// src/templates/fashion/luxe/pages/CheckoutPage.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  ShoppingBag,
  Smartphone,
  Banknote,
  AlertCircle,
  AlertTriangle,
  Tag,
  X,
  CheckCircle2,
  Ticket,
  ChevronRight,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";
import { formatMoney } from "@/lib/format";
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

export function FashionCheckoutPage({
  slug,
  store,
  customer,
  stockMap: explicitStockMap = {},
  discounts = [],
}: {
  slug: string;
  store: any;
  customer?: any;
  stockMap?: Record<string, number>;
  discounts?: Discount[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lines, subtotal, clear, hydrated } = useCart();
  const shipping = subtotal > 5000 ? 0 : 99;
  const base = `/store/${slug}`;

  // Coupon States
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Discount | null>(null);
  const [couponError, setCouponError] = useState("");
  const [isCouponBoxOpen, setIsCouponBoxOpen] = useState(false);

  // Auto-apply coupon from URL query (?coupon=...)
  useEffect(() => {
    const urlCoupon = searchParams?.get("coupon");
    if (urlCoupon && discounts.length > 0 && !appliedCoupon) {
      const found = discounts.find(
        (d) =>
          d.code.toUpperCase() === urlCoupon.toUpperCase() &&
          String(d.status || "").toLowerCase() !== "inactive"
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

  // Coupon Handlers
  const handleApplyCoupon = (codeToApply?: string) => {
    setCouponError("");
    const code = (codeToApply || couponInput).trim().toUpperCase();

    if (!code) return setCouponError("please enter a code.");

    const found = discounts.find((c) => {
      const s = String(c.status || "").toLowerCase();
      return (
        c.code.toUpperCase() === code &&
        s !== "inactive" &&
        s !== "expired" &&
        s !== "disabled"
      );
    });

    if (!found) return setCouponError("invalid or expired coupon code.");

    if (found.expiresAt) {
      const expiryDate = new Date(found.expiresAt);
      expiryDate.setHours(23, 59, 59, 999);
      if (expiryDate < new Date())
        return setCouponError("this coupon has expired.");
    }

    if (found.minOrderValue && subtotal < found.minOrderValue) {
      return setCouponError(
        `minimum order value of ₹${found.minOrderValue} required.`
      );
    }

    if (found.appliesTo === "product" && found.productId) {
      const hasProduct = lines.some(
        (l: any) => String(l.productId) === String(found.productId)
      );
      if (!hasProduct) {
        return setCouponError(
          "this coupon is not applicable to items in your bag."
        );
      }
    }

    if (found.appliesTo === "category" && found.category) {
      const hasCategory = lines.some(
        (l: any) => l.category?.toLowerCase() === found.category?.toLowerCase()
      );
      if (!hasCategory) {
        return setCouponError(
          "this coupon is not applicable to items in your bag."
        );
      }
    }

    setAppliedCoupon(found);
    setCouponInput("");
    setIsCouponBoxOpen(false);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError("");
  };

  // Suggested Coupons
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

  const initialPhone = (customer?.phone || "")
    .replace(/\D/g, "")
    .slice(-10);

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

    if (digitsOnly.length === 6) {
      clearFieldError("pincode");
    }
  };

  const validateEmail = (email: string): { valid: boolean; error?: string } => {
    const clean = (email || "").trim().toLowerCase();
    if (!clean) return { valid: false, error: "email is required." };

    const strictEmailRegex =
      /^[a-zA-Z0-9]+([._%+-][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,10}$/;

    if (!strictEmailRegex.test(clean)) {
      return { valid: false, error: "please enter a valid email address with a domain." };
    }

    const parts = clean.split("@");
    if (parts.length !== 2) {
      return { valid: false, error: "invalid email format." };
    }

    const domain = parts[1];

    const badExtensions = [".lcom", ".cmo", ".con", ".ocm", ".comm", ".coom"];
    for (const badExt of badExtensions) {
      if (domain.endsWith(badExt)) {
        return { valid: false, error: `invalid email extension ${badExt}. did you mean .com?` };
      }
    }

    if (
      domain.startsWith("gmai.l") ||
      domain.startsWith("yaho.o") ||
      domain.startsWith("outloo.k") ||
      domain.startsWith("hotmai.l") ||
      domain.startsWith("iclou.d")
    ) {
      return { valid: false, error: "misplaced dot in domain name. please check spelling." };
    }

    const providerTypos: Record<string, string[]> = {
      "gmail.com": ["gmial.com", "gmai.com", "gmaill.com", "gamil.com", "gmaik.com", "gmai.lcom"],
      "yahoo.com": ["yaho.com", "yahooo.com", "yahu.com", "yaho.ocom"],
      "outlook.com": ["outlok.com", "outloo.com", "outloo.kcom"],
      "hotmail.com": ["hotmial.com", "hotmai.com", "hotmai.lcom"],
    };

    for (const [correct, typos] of Object.entries(providerTypos)) {
      if (typos.includes(domain)) {
        return { valid: false, error: `did you mean @${correct}? please check spelling.` };
      }
    }

    return { valid: true };
  };

  // check if any item is out of stock or exceeds stock
  const stockErrors: string[] = [];
  lines.forEach((l: any) => {
    const available = getLineStock(l);
    if (available <= 0) {
      stockErrors.push(`${l.name} is sold out.`);
    } else if (l.qty > available) {
      stockErrors.push(`only ${available} units available for ${l.name}.`);
    }
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // 1. live stock gate check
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
      errors.address = "please enter your delivery address.";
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
        router.push(`${base}?page=order&order=${data.orderNumber || data.orderId}`);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("razorpay SDK failed to load");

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
        theme: { color: "#8F6E3D" },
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
              throw new Error(verifyData.error || "payment verification failed");
            }

            clear();
            router.push(`${base}?page=order&order=${verifyData.orderNumber}`);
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
        setError(response.error?.description || "payment failed");
        setLoading(false);
      });
      rzp.open();
    } catch (err: any) {
      setError(err?.message || "something went wrong");
      setLoading(false);
    }
  };

  if (!hydrated) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="text-sm text-[#6A6156]">loading checkout…</p>
      </section>
    );
  }

  if (!customer) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#B8935A]" />
        <h1 className="mt-4 font-[family-name:var(--store-display)] text-3xl text-[#1A1815]">
          please login to continue
        </h1>
        <p className="mt-3 text-sm text-[#6A6156]">
          you need to be logged in to place an order.
        </p>
        <Link
          href={`/store/${slug}?page=account-login&redirect=${encodeURIComponent(
            `/store/${slug}?page=checkout`
          )}&reason=checkout`}
          className="mt-6 inline-flex items-center gap-3 bg-[#1A1815] px-8 py-4 text-[10px] font-bold uppercase tracking-[0.28em] text-white transition hover:bg-[#8F6E3D]"
        >
          login
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#B8935A]" />
        <h1 className="mt-4 font-[family-name:var(--store-display)] text-3xl text-[#1A1815]">
          nothing to check out
        </h1>
        <Link
          href={`${base}?page=products`}
          className="mt-6 inline-flex items-center gap-3 bg-[#1A1815] px-8 py-4 text-[10px] font-bold uppercase tracking-[0.28em] text-white transition hover:bg-[#8F6E3D]"
        >
          shop the drop
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  const label = "text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D]";

  return (
    <section className="bg-[#FAF7F2]">
      <div className="mx-auto max-w-[1400px] px-5 py-16 lg:px-10 lg:py-20">
        <div className="mb-12">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#8F6E3D]">secure checkout</p>
          <h1 className="mt-4 font-[family-name:var(--store-display)] text-[clamp(2rem,4.5vw,3.5rem)] leading-[1] tracking-[-0.03em] text-[#1A1815]">
            complete your <span className="italic">order</span>
          </h1>
        </div>

        <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-[1fr_400px]">
          <div className="space-y-8">
            <div className="border border-[#E5DDD0] bg-white p-6 lg:p-8">
              <p className={label}>01 — contact</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={label}>full name *</label>
                  <input
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      clearFieldError("name");
                    }}
                    className={`mt-2 h-12 w-full border bg-white px-4 text-sm text-[#1A1815] outline-none transition ${
                      fieldErrors.name
                        ? "border-red-500 bg-red-50/20 focus:border-red-500"
                        : "border-[#E5DDD0] focus:border-[#8F6E3D]"
                    }`}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className={label}>email *</label>
                  <input
                    type="email"
                    value={form.email}
                    readOnly={Boolean(customer?.email)}
                    disabled={Boolean(customer?.email)}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      clearFieldError("email");
                    }}
                    className={`mt-2 h-12 w-full border px-4 text-sm outline-none transition ${
                      customer?.email
                        ? "border-[#E5DDD0]/70 bg-[#F7F4EE] text-[#1A1815]/70 cursor-not-allowed"
                        : fieldErrors.email
                          ? "border-red-500 bg-red-50/20 focus:border-red-500 text-[#1A1815]"
                          : "border-[#E5DDD0] bg-white text-[#1A1815] focus:border-[#8F6E3D]"
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className={label}>mobile number *</label>
                  <div className="mt-2 flex items-center">
                    <div
                      className={`flex h-12 items-center border border-r-0 px-3.5 text-xs font-semibold text-[#1A1815] ${
                        fieldErrors.phone ? "border-red-500 bg-red-50/30" : "border-[#E5DDD0] bg-[#F7F4EE]"
                      }`}
                    >
                      +91
                    </div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={handlePhoneChange}
                      placeholder="10-digit number"
                      className={`h-12 w-full border bg-white px-4 text-sm text-[#1A1815] outline-none transition ${
                        fieldErrors.phone
                          ? "border-red-500 bg-red-50/20 focus:border-red-500"
                          : "border-[#E5DDD0] focus:border-[#8F6E3D]"
                      }`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border border-[#E5DDD0] bg-white p-6 lg:p-8">
              <p className={label}>02 — delivery</p>
              <div className="mt-5 space-y-4">
                <div>
                  <label className={label}>street address *</label>
                  <input
                    value={form.address}
                    onChange={(e) => {
                      setForm({ ...form, address: e.target.value });
                      clearFieldError("address");
                    }}
                    placeholder="flat, building, street, area"
                    className={`mt-2 h-12 w-full border bg-white px-4 text-sm text-[#1A1815] outline-none transition ${
                      fieldErrors.address
                        ? "border-red-500 bg-red-50/20 focus:border-red-500"
                        : "border-[#E5DDD0] focus:border-[#8F6E3D]"
                    }`}
                  />
                  {fieldErrors.address && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {fieldErrors.address}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className={label}>city *</label>
                    <input
                      value={form.city}
                      onChange={(e) => {
                        setForm({ ...form, city: e.target.value });
                        clearFieldError("city");
                      }}
                      className={`mt-2 h-12 w-full border bg-white px-4 text-sm text-[#1A1815] outline-none transition ${
                        fieldErrors.city
                          ? "border-red-500 bg-red-50/20 focus:border-red-500"
                          : "border-[#E5DDD0] focus:border-[#8F6E3D]"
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
                      className={`mt-2 h-12 w-full border bg-white px-4 text-sm text-[#1A1815] outline-none transition ${
                        fieldErrors.state
                          ? "border-red-500 bg-red-50/20 focus:border-red-500"
                          : "border-[#E5DDD0] focus:border-[#8F6E3D]"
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
                      className={`mt-2 h-12 w-full border bg-white px-4 text-sm text-[#1A1815] outline-none transition ${
                        fieldErrors.pincode
                          ? "border-red-500 bg-red-50/20 focus:border-red-500"
                          : "border-[#E5DDD0] focus:border-[#8F6E3D]"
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

            <div className="border border-[#E5DDD0] bg-white p-6 lg:p-8">
              <p className={label}>03 — payment</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ["upi", "UPI", Smartphone],
                    ["card", "Card", CreditCard],
                    ["cod", "COD", Banknote],
                  ] as const
                ).map(([k, t, Icon]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: k })}
                    className={`relative flex items-center gap-3 border p-4 text-left transition cursor-pointer ${
                      form.paymentMethod === k
                        ? "border-[#8F6E3D] bg-[#8F6E3D]/5"
                        : "border-[#E5DDD0] hover:border-[#8F6E3D]"
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.6} />
                    <span className="text-sm font-semibold">{t}</span>
                    {form.paymentMethod === k && (
                      <Check className="absolute right-3 top-3 h-4 w-4 text-[#8F6E3D]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="border border-[#E5DDD0] bg-white p-7">
              <p className={label}>order summary</p>
              <ul className="mt-5 divide-y divide-[#F0EAE0]">
                {lines.map((l: any, i: number) => {
                  const key = `${l.productId}-${l.variant ?? ""}`;
                  const lineDisc = lineDiscounts[key];
                  const lineImg = getLineImage(l);
                  const available = getLineStock(l);
                  const itemOutOfStock = available <= 0;
                  const itemExceeds = l.qty > available && !itemOutOfStock;

                  return (
                    <li key={key + "-" + i} className="flex gap-3 py-4">
                      <div className="relative h-16 w-12 shrink-0 bg-[#F1EBE0]">
                        {lineImg && (
                          <img
                            src={lineImg}
                            alt={l.name}
                            className={`h-full w-full object-cover ${
                              itemOutOfStock ? "opacity-50 grayscale" : ""
                            }`}
                          />
                        )}
                        {itemOutOfStock && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                            <span className="text-[8px] font-bold uppercase text-white">
                              sold out
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-xs font-semibold text-[#1A1815]">
                          {l.name}
                        </p>
                        {l.variant && (
                          <p className="truncate text-[10px] text-[#8A7F72]">
                            {l.variant}
                          </p>
                        )}
                        <p className="text-[10px] text-[#8A7F72]">qty {l.qty}</p>
                        {lineDisc && (
                          <p className="mt-1 inline-flex items-center gap-1 bg-[#8F6E3D]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#8F6E3D]">
                            <Tag className="h-2.5 w-2.5" />
                            {lineDisc.code} · saved{" "}
                            {formatMoney(lineDisc.savings)}
                          </p>
                        )}
                        {itemOutOfStock && (
                          <p className="text-[10px] font-bold text-red-600">
                            out of stock
                          </p>
                        )}
                        {itemExceeds && (
                          <p className="text-[10px] font-bold text-amber-600">
                            only {available} available
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-[#1A1815]">
                          {formatMoney(l.price * l.qty)}
                        </p>
                        {lineDisc && lineDisc.originalPrice > l.price && (
                          <p className="mt-0.5 text-[10px] text-[#8A7F72] line-through">
                            {formatMoney(lineDisc.originalPrice * l.qty)}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 space-y-3 border-t border-[#E5DDD0] pt-5 text-sm">
                <div className="flex justify-between text-[#6A6156]">
                  <span>subtotal</span>
                  <span className="font-medium text-[#1A1815]">
                    {formatMoney(subtotal)}
                  </span>
                </div>

                {/* COUPON SECTION */}
                <div className="border-y border-[#F0EAE0] py-3.5">
                  {!appliedCoupon ? (
                    <div>
                      {!isCouponBoxOpen ? (
                        <button
                          type="button"
                          onClick={() => setIsCouponBoxOpen(true)}
                          className="flex w-full cursor-pointer items-center justify-between border border-dashed border-[#8F6E3D]/40 bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-semibold text-[#1A1815] transition hover:border-[#8F6E3D]"
                        >
                          <span className="flex items-center gap-2">
                            <Ticket className="h-4 w-4 text-[#8F6E3D]" />
                            apply coupon
                          </span>
                          <ChevronRight className="h-4 w-4 text-[#8A7F72]" />
                        </button>
                      ) : (
                        <div className="border border-[#E5DDD0] bg-[#FAF7F2] p-2.5">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="ENTER CODE"
                              value={couponInput}
                              onChange={(e) =>
                                setCouponInput(e.target.value.toUpperCase())
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleApplyCoupon();
                                }
                              }}
                              className="h-9 flex-1 border border-[#E5DDD0] bg-white px-3 text-xs uppercase text-[#1A1815] outline-none focus:border-[#8F6E3D]"
                            />
                            <button
                              type="button"
                              onClick={() => handleApplyCoupon()}
                              className="h-9 cursor-pointer bg-[#1A1815] px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#8F6E3D]"
                            >
                              apply
                            </button>
                          </div>
                          {couponError && (
                            <p className="mt-1.5 text-[11px] font-medium text-red-600">
                              {couponError}
                            </p>
                          )}
                        </div>
                      )}

                      {suggestedCoupons.length > 0 && !isCouponBoxOpen && (
                        <div className="mt-3 space-y-2">
                          <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#8A7F72]">
                            available offers
                          </p>
                          <div className="space-y-1.5">
                            {suggestedCoupons.map((c) => (
                              <div
                                key={c.id}
                                onClick={() => handleApplyCoupon(c.code)}
                                className="group flex cursor-pointer items-center justify-between border border-[#8F6E3D]/25 bg-[#8F6E3D]/5 px-3 py-2 transition hover:border-[#8F6E3D] hover:bg-[#8F6E3D]/10"
                              >
                                <div>
                                  <p className="text-xs font-bold text-[#8F6E3D]">
                                    {c.code}
                                  </p>
                                  <p className="text-[10px] text-[#6A6156]">
                                    {c.type === "percentage"
                                      ? `${c.value}% OFF`
                                      : `Flat ₹${c.value} OFF`}
                                  </p>
                                </div>
                                <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#8F6E3D] opacity-75 transition group-hover:opacity-100">
                                  apply
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between border border-[#8F6E3D]/30 bg-[#8F6E3D]/10 px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#8F6E3D]" />
                        <div>
                          <p className="text-xs font-bold text-[#8F6E3D]">
                            {appliedCoupon.code} applied
                          </p>
                          <p className="text-[10px] text-[#6A6156]">
                            you saved {formatMoney(totalSavings)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        aria-label="Remove coupon"
                        className="cursor-pointer p-1 text-[#8A7F72] transition hover:text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* DISCOUNT ROW */}
                {totalSavings > 0 && (
                  <div className="flex justify-between text-[#8F6E3D]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="h-3.5 w-3.5" /> discount
                    </span>
                    <span className="font-bold">
                      −{formatMoney(totalSavings)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[#6A6156]">
                  <span>shipping</span>
                  <span className="font-medium text-[#1A1815]">
                    {shipping === 0 ? "free" : formatMoney(shipping)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-[#E5DDD0] pt-3 font-bold text-[#1A1815]">
                  <span>total</span>
                  <span className="text-lg">{formatMoney(total)}</span>
                </div>
              </div>

              {stockErrors.length > 0 && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-700">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{stockErrors[0]} please return to bag to update.</span>
                </div>
              )}

              {error && (
                <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || stockErrors.length > 0}
                className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-3 bg-[#1A1815] text-[10px] font-bold uppercase tracking-[0.28em] text-white transition hover:bg-[#8F6E3D] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" />
                {loading
                  ? "processing…"
                  : stockErrors.length > 0
                  ? "items unavailable"
                  : form.paymentMethod === "cod"
                  ? `place order · ${formatMoney(total)}`
                  : `pay ${formatMoney(total)}`}
              </button>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}

export default FashionCheckoutPage;