// src/templates/beauty/roop/layout/Footer.tsx

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { UIStore } from "@/lib/store-data";

export function RoopFooter({
  props: dbProps,
  base,
  resolveHref,
  store,
}: {
  props?: any;
  base: string;
  resolveHref: (href: string) => string;
  store?: UIStore | any;
  discounts?: any[];
}) {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const p = dbProps || {};
  const brandDisplay = String(
    p.brandText || store?.name || "MY BEAUTY"
  )
    .trim()
    .toUpperCase();

  const description =
    p.description ||
    store?.description ||
    "Modern Indian lip & beauty essentials crafted to celebrate everyday radiance and confidence.";

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <footer className="bg-[#1C1719] text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand Info */}
          <div className="md:col-span-4">
            {p.logoUrl ? (
              <img
                src={p.logoUrl}
                alt={brandDisplay}
                className="h-8 w-auto max-w-[150px] object-contain"
              />
            ) : (
              <>
                <p className="font-display text-xl font-bold tracking-[0.2em] text-white">
                  {brandDisplay}
                </p>
                <p className="mt-0.5 text-[8.5px] font-bold uppercase tracking-[0.34em] text-white/60">
                  BEAUTY
                </p>
              </>
            )}
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/70">
              {description}
            </p>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-2">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/90">
              SHOP
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/65">
              <li>
                <Link
                  href={resolveHref("?page=products")}
                  className="transition hover:text-white"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href={resolveHref("?page=products&q=gloss")}
                  className="transition hover:text-white"
                >
                  Lipglosses
                </Link>
              </li>
              <li>
                <Link
                  href={resolveHref("?page=products&q=lipstick")}
                  className="transition hover:text-white"
                >
                  Lipsticks
                </Link>
              </li>
              <li>
                <Link
                  href={resolveHref("?page=products&filter=new")}
                  className="transition hover:text-white"
                >
                  Best Sellers
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care / Quick Links */}
          <div className="md:col-span-3">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/90">
              CUSTOMER CARE
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/65">
              <li>
                <Link
                  href={resolveHref("?page=about")}
                  className="transition hover:text-white"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href={resolveHref("?page=contact")}
                  className="transition hover:text-white"
                >
                  Contact Support
                </Link>
              </li>
              <li>
                <Link
                  href={resolveHref("?page=orders")}
                  className="transition hover:text-white"
                >
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  href={resolveHref("?page=wishlist")}
                  className="transition hover:text-white"
                >
                  My Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-3">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/90">
              JOIN THE {brandDisplay} FAMILY
            </h4>
            <p className="mt-2 text-xs text-white/65">
              Stay updated with new launches, shades, and member offers.
            </p>
            <form
              onSubmit={handleNewsletterSubmit}
              className="mt-3 flex items-center gap-1.5"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-9 flex-1 rounded-sm border border-white/20 bg-white/10 px-3 text-xs text-white placeholder:text-white/50 outline-none focus:border-white"
              />
              <button
                type="submit"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-white/15 text-white transition hover:bg-white hover:text-[#1C1719]"
                aria-label="Subscribe"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            {subscribed && (
              <p className="mt-2 text-[11px] text-rose-200">
                Welcome to {brandDisplay} Beauty!
              </p>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {brandDisplay} Beauty. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <Link
              href={resolveHref("?page=privacy")}
              className="transition hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link
              href={resolveHref("?page=terms")}
              className="transition hover:text-white"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default RoopFooter;