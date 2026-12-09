// src/templates/fashion/aakar/layout/Footer.tsx

"use client";

import Link from "next/link";
import {
  AtSign,
  Mail,
  Phone,
  MapPin,
  ArrowUp,
  Tag,
  Sparkles,
} from "lucide-react";
import { getPublicStorageUrl } from "@/lib/path/constants";

const FALLBACK_COLORS = {
  bgColor: "#141210",
  textColor: "#FAF7F2",
  accentColor: "#B86B35",
  headingColor: "#A89F94",
};

const SOCIAL_ICONS: Record<string, any> = {
  instagram: AtSign,
  facebook: AtSign,
  twitter: AtSign,
  youtube: AtSign,
};

export function AakarFooter({
  props: dbProps,
  store,
  base,
  resolveHref,
  discounts = [],
}: {
  props?: any;
  store?: any;
  base: string;
  resolveHref: (href: string) => string;
  discounts?: any[];
}) {
  const brandName = dbProps?.brandText || store?.name || "Aakar";
  const rawLogoPath = store?.logoUrl || dbProps?.logoUrl || "";
  const logoUrl = getPublicStorageUrl(rawLogoPath);

  const bgColor = dbProps?.bgColor || FALLBACK_COLORS.bgColor;
  const textColor = dbProps?.textColor || FALLBACK_COLORS.textColor;
  const accentColor = dbProps?.accentColor || FALLBACK_COLORS.accentColor;
  const headingColor = dbProps?.headingColor || FALLBACK_COLORS.headingColor;

  const tagline =
    dbProps?.tagline ||
    "Sculpted silhouettes, handloom textures, and contemporary Indian luxury.";

  const contact = {
    email: store?.email || "",
    phone: store?.phone || "",
    address: store?.address || "",
  };

  const contactItems = [
    contact.address && { icon: MapPin, text: contact.address, key: "address" },
    contact.email && { icon: Mail, text: contact.email, key: "email" },
    contact.phone && { icon: Phone, text: contact.phone, key: "phone" },
  ].filter(Boolean) as { icon: any; text: string; key: string }[];

  const socialLinks = Object.entries(store?.social || {})
    .filter(([, href]) => href && href !== "#")
    .map(([key, href]) => ({
      icon: SOCIAL_ICONS[key.toLowerCase()] || AtSign,
      href: String(href),
      label: key.charAt(0).toUpperCase() + key.slice(1),
    }));

  const activeOffers = (discounts || [])
    .filter((d) => d.status === "active")
    .slice(0, 3);

  const shopLinks = dbProps?.shopLinks || [
    { label: "All Editions", href: "?page=products" },
  ];
  const companyLinks = dbProps?.companyLinks || [
    { label: "About", href: "?page=about" },
    { label: "Contact", href: "?page=contact" },
  ];
  const legalLinks = dbProps?.legalLinks || [
    { label: "Privacy Policy", href: "?page=privacy" },
    { label: "Terms of Service", href: "?page=terms" },
  ];

  return (
    <footer
      className="relative overflow-hidden border-t"
      style={{
        backgroundColor: bgColor,
        color: textColor,
        borderColor: "rgba(255,255,255,0.08)",
      }}
    >
      {/* Monument Background Brand Watermark */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex select-none justify-center overflow-hidden opacity-[0.04]">
        <span className="font-display text-[22vw] font-bold uppercase leading-none tracking-[0.14em]">
          {brandName}
        </span>
      </div>

      <div className="relative mx-auto max-w-[1600px] px-5 pt-14 pb-10 sm:px-8 lg:px-12 lg:pt-20">
        {/* Top Editorial Strip */}
        <div
          className="flex flex-col justify-between gap-6 border-b pb-12 lg:flex-row lg:items-center"
          style={{ borderColor: "rgba(255,255,255,0.1)" }}
        >
          <div className="flex items-center gap-4">
            {logoUrl ? (
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-1.5">
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <span
                className="flex h-11 w-11 items-center justify-center rounded-2xl font-display text-lg font-bold text-white"
                style={{ backgroundColor: accentColor }}
              >
                {brandName?.[0]?.toUpperCase() || "A"}
              </span>
            )}
            <div>
              <Link
                href={base}
                className="font-display text-2xl font-bold uppercase tracking-[0.28em]"
              >
                {brandName}
              </Link>
              <p className="mt-1 text-xs opacity-65">{tagline}</p>
            </div>
          </div>

          {socialLinks.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              {socialLinks.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium transition hover:-translate-y-0.5 hover:border-white/40"
                  >
                    <Icon className="h-3.5 w-3.5" style={{ color: accentColor }} />
                    <span>{s.label}</span>
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Navigation & Studio Columns */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <FooterColumn
            title="Collections"
            links={shopLinks}
            resolveHref={resolveHref}
            headingColor={headingColor}
            accentColor={accentColor}
          />
          <FooterColumn
            title="The House"
            links={companyLinks}
            resolveHref={resolveHref}
            headingColor={headingColor}
            accentColor={accentColor}
          />
          <FooterColumn
            title="Policies"
            links={legalLinks}
            resolveHref={resolveHref}
            headingColor={headingColor}
            accentColor={accentColor}
          />

          <div>
            {contactItems.length > 0 && (
              <>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.28em]"
                  style={{ color: headingColor }}
                >
                  Concierge
                </p>
                <ul className="mt-5 space-y-3 text-[13px] opacity-80">
                  {contactItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.key} className="flex items-start gap-2.5">
                        <Icon
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: accentColor }}
                        />
                        <span className="break-all">{item.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {activeOffers.length > 0 && (
              <div className={contactItems.length > 0 ? "mt-6 pt-4 border-t border-white/10" : ""}>
                <p
                  className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.28em]"
                  style={{ color: headingColor }}
                >
                  <Sparkles className="h-3 w-3" style={{ color: accentColor }} />
                  Active Privileges
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeOffers.map((offer: any) => (
                    <span
                      key={offer.id || offer.code}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px]"
                    >
                      <Tag className="h-3 w-3" style={{ color: accentColor }} />
                      <strong className="font-mono" style={{ color: accentColor }}>
                        {offer.code}
                      </strong>
                      <span className="opacity-70">
                        {offer.type === "percentage"
                          ? `${offer.value}% OFF`
                          : `₹${offer.value} OFF`}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Scroll Top */}
        <div
          className="flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row"
          style={{ borderColor: "rgba(255,255,255,0.1)" }}
        >
          <p className="text-[11px] uppercase tracking-[0.22em] opacity-55">
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.22em] transition hover:-translate-y-0.5 hover:bg-white hover:text-black"
          >
            Top
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
  resolveHref,
  headingColor,
  accentColor,
}: {
  title: string;
  links: Array<{ label: string; href: string }>;
  resolveHref: (h: string) => string;
  headingColor?: string;
  accentColor?: string;
}) {
  if (!links || links.length === 0) return null;
  return (
    <div>
      <p
        className="text-[10px] font-bold uppercase tracking-[0.28em]"
        style={{ color: headingColor }}
      >
        {title}
      </p>
      <ul className="mt-5 space-y-3 text-[13.5px]">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={resolveHref(link.href)}
              className="group inline-flex cursor-pointer items-center gap-2 opacity-75 transition hover:opacity-100"
            >
              <span
                className="h-1.5 w-1.5 rotate-45 opacity-0 transition-opacity group-hover:opacity-100"
                style={{ backgroundColor: accentColor }}
              />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}