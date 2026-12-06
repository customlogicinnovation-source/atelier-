// src/templates/beauty/roop/pages/AccountPage.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  Package,
  User,
  LogIn,
  LogOut,
  Mail,
  Lock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useWishlist } from "@/components/wishlist";
import { useCart } from "@/components/cart";
import type { UIProduct } from "@/lib/store-data";
import { ProductCard } from "../ui/ProductCard";
import { EmptyState } from "../ui/primitives";

interface RoopMemberSession {
  name: string;
  email: string;
  signedInAt: string;
}

const SESSION_STORAGE_KEY = "roop_beauty_member_session_v1";

export function RoopAccountPage({
  base,
  products = [],
  stockMap = {},
  discounts = [],
}: {
  base: string;
  products?: UIProduct[];
  stockMap?: Record<string, number>;
  discounts?: any[];
}) {
  const wish = useWishlist();
  const { lines } = useCart();

  const [activeTab, setActiveTab] = useState<
    "signin" | "wishlist" | "bag" | "profile"
  >("signin");
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [member, setMember] = useState<RoopMemberSession | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.email) {
          setMember(parsed);
          setActiveTab("profile");
        }
      }
    } catch {}
  }, []);

  const wishlistedProducts = useMemo(() => {
    const ids = new Set((wish?.ids || []).map(String));
    return (products || []).filter((p: any) => ids.has(String(p?.id)));
  }, [wish?.ids, products]);

  const bagItems = Array.isArray(lines) ? lines : [];

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthNotice("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setAuthError("Please enter a valid email address.");
      return;
    }
    if (cleanPassword.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }
    if (authMode === "register" && cleanName.length < 2) {
      setAuthError("Please enter your full name to create an account.");
      return;
    }

    const fallbackName =
      cleanName ||
      cleanEmail
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

    const nextSession: RoopMemberSession = {
      name: fallbackName,
      email: cleanEmail,
      signedInAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(nextSession)
      );
    } catch {}

    setMember(nextSession);
    setPassword("");
    setAuthNotice(
      authMode === "register"
        ? "Welcome to Roop Beauty Insider! Your member profile is ready."
        : "Signed in successfully to your Roop Beauty account."
    );
    setActiveTab("profile");
  };

  const handleSignOut = () => {
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
    setMember(null);
    setAuthNotice("You have been signed out.");
    setAuthMode("signin");
    setActiveTab("signin");
  };

  return (
    <section className="min-h-screen bg-white px-4 py-8 text-[#1E191B] sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rose-100 pb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
              ROOP BEAUTY MEMBER
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E191B]">
              {member ? `Welcome, ${member.name}` : "My Account & Sign In"}
            </h1>
          </div>

          {member && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rose-200 bg-[#FBF2F3] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E191B] transition hover:border-[#8E3B52] hover:text-[#8E3B52]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>

        {authNotice && (
          <div className="mt-4 flex items-center gap-2 rounded-sm border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs font-medium text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{authNotice}</span>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("signin")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "signin"
                ? "bg-[#1E191B] text-white"
                : "border border-rose-200 bg-[#FBF2F3] text-[#1E191B]"
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{member ? "Member Access" : "Sign In"}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("wishlist")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "wishlist"
                ? "bg-[#1E191B] text-white"
                : "border border-rose-200 bg-[#FBF2F3] text-[#1E191B]"
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Wishlist ({wishlistedProducts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bag")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "bag"
                ? "bg-[#1E191B] text-white"
                : "border border-rose-200 bg-[#FBF2F3] text-[#1E191B]"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag ({bagItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "profile"
                ? "bg-[#1E191B] text-white"
                : "border border-rose-200 bg-[#FBF2F3] text-[#1E191B]"
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>Beauty Profile</span>
          </button>
        </div>

        <div className="mt-8">
          {activeTab === "signin" && (
            <div className="max-w-md rounded-sm border border-rose-200/80 bg-[#FBF2F3] p-6 sm:p-7">
              {member ? (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8E3B52]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Signed In</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                    {member.name}
                  </h2>
                  <p className="text-xs text-[#5C4E53]">{member.email}</p>
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("wishlist")}
                      className="cursor-pointer rounded-sm bg-[#1E191B] px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white"
                    >
                      View Wishlist ({wishlistedProducts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("profile")}
                      className="cursor-pointer rounded-sm border border-rose-200 bg-white px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#1E191B]"
                    >
                      Beauty Profile
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 border-b border-rose-200/70 pb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("signin");
                        setAuthError("");
                      }}
                      className={`cursor-pointer rounded-sm px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                        authMode === "signin"
                          ? "bg-[#8E3B52] text-white"
                          : "bg-white text-[#5C4E53] hover:text-[#1E191B]"
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("register");
                        setAuthError("");
                      }}
                      className={`cursor-pointer rounded-sm px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                        authMode === "register"
                          ? "bg-[#8E3B52] text-white"
                          : "bg-white text-[#5C4E53] hover:text-[#1E191B]"
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                    <div>
                      <p className="font-display text-xl font-semibold text-[#1E191B]">
                        {authMode === "signin"
                          ? "Sign in to Roop Beauty"
                          : "Join Roop Beauty Insider"}
                      </p>
                      <p className="mt-1 text-xs text-[#6B5B60]">
                        {authMode === "signin"
                          ? "Access your saved shades, bag, and member preferences."
                          : "Create your member profile to save favorite shades and track your bag."}
                      </p>
                    </div>

                    {authMode === "register" && (
                      <div>
                        <label
                          htmlFor="roop-member-name"
                          className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1E191B]"
                        >
                          Full Name
                        </label>
                        <input
                          id="roop-member-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="mt-1.5 w-full rounded-sm border border-rose-200 bg-white px-3 py-2 text-xs text-[#1E191B] outline-none transition focus:border-[#8E3B52]"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="roop-member-email"
                        className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1E191B]"
                      >
                        Email Address
                      </label>
                      <div className="relative mt-1.5">
                        <Mail className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#8A6D75]" />
                        <input
                          id="roop-member-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-sm border border-rose-200 bg-white py-2 pl-9 pr-3 text-xs text-[#1E191B] outline-none transition focus:border-[#8E3B52]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="roop-member-password"
                        className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#1E191B]"
                      >
                        Password
                      </label>
                      <div className="relative mt-1.5">
                        <Lock className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#8A6D75]" />
                        <input
                          id="roop-member-password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-sm border border-rose-200 bg-white py-2 pl-9 pr-3 text-xs text-[#1E191B] outline-none transition focus:border-[#8E3B52]"
                        />
                      </div>
                    </div>

                    {authError && (
                      <p className="text-xs font-semibold text-rose-800">
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#1E191B] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#8E3B52]"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>
                        {authMode === "signin" ? "Sign In" : "Create Account"}
                      </span>
                    </button>
                  </form>
                </>
              )}
            </div>
          )}

          {activeTab === "wishlist" && (
            <>
              {wishlistedProducts.length === 0 ? (
                <EmptyState
                  icon={<Heart className="h-6 w-6" strokeWidth={1.5} />}
                  title="No saved shades yet"
                  body="Tap the heart icon on any lip gloss, lipstick, or kit to save it here."
                  action={{ label: "Browse Beauty", href: `${base}?page=products` }}
                />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {wishlistedProducts.map((prod: any, i: number) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      base={base}
                      index={i}
                      stock={
                        stockMap[String(prod.id)] ??
                        prod?.stock ??
                        prod?.inventory
                      }
                      discounts={discounts}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === "bag" && (
            <div className="rounded-sm border border-rose-200/70 bg-[#FBF2F3] p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Package className="h-4 w-4 text-[#7D4F5D]" />
                  <span>Active items in bag: {bagItems.length}</span>
                </div>
                <Link
                  href={`${base}?page=cart`}
                  className="rounded-sm bg-[#1E191B] px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white"
                >
                  Open Full Bag
                </Link>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="max-w-lg rounded-sm border border-rose-200/70 bg-[#FBF2F3] p-6 text-xs text-[#5C4E53]">
              <p className="font-bold uppercase tracking-[0.14em] text-[#1E191B]">
                Roop Beauty Insider
              </p>
              {member ? (
                <div className="mt-2.5 space-y-1.5">
                  <p className="text-sm font-semibold text-[#1E191B]">
                    {member.name}
                  </p>
                  <p>{member.email}</p>
                  <p className="pt-1 leading-relaxed">
                    Your saved shades ({wishlistedProducts.length}), bag items (
                    {bagItems.length}), and member preferences are active for
                    this storefront session.
                  </p>
                </div>
              ) : (
                <div className="mt-2 space-y-3">
                  <p className="leading-relaxed">
                    Your saved shades, bag items, and preferences sync smoothly
                    across your storefront session. Sign in to personalize your
                    member profile.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("signin")}
                    className="cursor-pointer rounded-sm bg-[#1E191B] px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white"
                  >
                    Go to Sign In
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default RoopAccountPage;
