// src/templates/beauty/roop/pages/StaticPages.tsx

"use client";

import React from "react";
import Link from "next/link";
import { PageHeader } from "../ui/primitives";

export function RoopStaticPage({
  page = "about",
  base,
  store,
}: {
  page?: string;
  base: string;
  store?: any;
}) {
  const brand = String(store?.name || "ROOP").toUpperCase();
  const key = String(page || "about").toLowerCase();

  if (key === "privacy" || key === "privacy-policy") {
    return (
      <section className="min-h-screen bg-white text-[#1E191B]">
        <PageHeader
          eyebrow="LEGAL & TRANSPARENCY"
          title="Privacy"
          emphasis="Policy"
        />
        <div className="mx-auto max-w-[960px] space-y-5 px-4 py-10 text-xs leading-relaxed text-[#5C4E53] sm:px-6 sm:text-sm">
          <p>
            At <strong>{brand}</strong>, we respect your privacy and protect the
            personal information you share when browsing shades, saving
            favourites, or placing an order.
          </p>
          <p>
            Contact and delivery details are used solely to fulfill orders,
            provide support, and share requested updates. We never sell your
            personal data to third parties.
          </p>
        </div>
      </section>
    );
  }

  if (key === "terms" || key === "terms-of-service") {
    return (
      <section className="min-h-screen bg-white text-[#1E191B]">
        <PageHeader
          eyebrow="STORE GUIDELINES"
          title="Terms of"
          emphasis="Service"
        />
        <div className="mx-auto max-w-[960px] space-y-5 px-4 py-10 text-xs leading-relaxed text-[#5C4E53] sm:px-6 sm:text-sm">
          <p>
            All product shades, finishes, and prices displayed on{" "}
            <strong>{brand}</strong> are subject to availability and live
            inventory. Screen displays may vary slightly from real-world
            pigment tones.
          </p>
          <p>
            Orders placed with valid shipping details and payment confirmation
            are processed promptly through our fulfillment partners.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-white text-[#1E191B]">
      <PageHeader
        eyebrow="OUR STORY & ETHOS"
        title="About"
        emphasis={brand}
        subtitle="Crafted for expressive lips, everyday comfort, and radiant confidence."
      />
      <div className="mx-auto max-w-[960px] space-y-5 px-4 py-10 text-xs leading-relaxed text-[#5C4E53] sm:px-6 sm:text-sm">
        <p>
          <strong>{brand}</strong> brings together rich pigments, comfortable
          textures, and modern beauty essentials designed for real days and
          celebrations alike.
        </p>
        <p>
          From everyday nudes and soft glosses to bold statement shades, every
          piece is curated to feel weightless, flattering, and easy to wear.
        </p>
        <div className="pt-2">
          <Link
            href={`${base}?page=products`}
            className="inline-flex rounded-sm bg-[#1E191B] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900"
          >
            Explore The Collection →
          </Link>
        </div>
      </div>
    </section>
  );
}

export default RoopStaticPage;