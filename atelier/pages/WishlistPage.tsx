// src/templates/fashion/atelier/layout/Footer.tsx

"use client";

import Link from "next/link";
import {
  AtSign,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
} from "lucide-react";

// ═══════════════════════════════════════════════════════
// 🎯 DEFAULT FOOTER — hardcoded values
// ═══════════════════════════════════════════════════════
const FOOTER = {
  bgColor: "#0A0A0A",
  textColor: "#E7E5E4",
  accentColor: "#EA580C",
  headingColor: "#A8A29E",
  tagline: "Fine craftsmanship delivered directly to your doorstep.",
  social: {
    instagram: "#",
    facebook: "#",
    twitter: "#",
    youtube: "#",
  },
  contact: {
    email: "hello@yourstore.com",
    phone: "+91 98765 43210",
    address: "Mumbai, India",
  },
  shopLinks: [
    { label: "All Products", href: "?page=products" },
    { label: "New Arrivals", href: "?page=products&filter=new" },
    { label: "Sale", href: "?page=products&filter=sale" },
  ],
  companyLinks: [
    { label: "About", href: "?page=about" },
    { label: "Contact", href: "?page=contact" },
    { label: "Lookbook", href: "?page=lookbook" },
  ],
  legalLinks: [
    { label: "Privacy", href: "?page=about" },
    { label: "Terms", href: "?page=about" },
    { label: "Shipping", href: "?page=about" },
  ],
};

const SOCIAL_ICONS: Record<string, any> = {
  instagram: AtSign,
  facebook: AtSign,
  twitter: AtSign,
  youtube: AtSign,
};

export function AtelierFooter({
  props: dbProps,
  store,                  // ⭐ ADD — for brand name
  base,
  resolveHref,
}: {
  props?: any;
  store?: any;            // ⭐ ADD
  base: string;
  resolveHref: (href: string) => string;
}) {
  // ⭐ Brand name from DB, everything else hardcoded
  const brandName = store?.name || store?.brandName || "YourOwnStore";

  const p = {
    ...FOOTER,
    brandText: brandName,
    copyright: `© ${new Date().getFullYear()} ${brandName}`,
  };

  const socialLinks = Object.entries(p.social)
    .filter(([, href]) => href)
    .map(([key, href]) => ({
      icon: SOCIAL_ICONS[key] || AtSign,
      href: String(href),
      label: key.charAt(0).toUpperCase() + key.slice(1),
    }));

  const contactItems = [
    p.contact.address && {
      icon: MapPin,
      text: p.contact.address,
      key: "address",
    },
    p.contact.email && {
      icon: Mail,
      text: p.contact.email,
      key: "email",
    },
    p.contact.phone && {
      icon: Phone,
      text: p.contact.phone,
      key: "phone",
    },
  ].filter(Boolean) as { icon: any; text: string; key: string }[];

  return (
    <footer
      className="relative overflow-hidden"
      style={{
        backgroundColor: p.bgColor,
        color: p.textColor,
      }}
    >
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full opacity-[0.08] blur-[140px]"
        style={{ backgroundColor: p.accentColor }}
      />

      {/* Grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      {/* Top accent line */}
      <div
        className="relative h-px w-full"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${p.accentColor}40 50%, transparent 100%)`,
        }}
      />

      <div className="relative mx-auto max-w-[1600px] px-5 pt-14 sm:pt-16 lg:px-10 lg:pt-20">
        {/* ═══ MAIN GRID ═══ */}
        <div
          className="grid gap-10 border-b pb-12 sm:gap-12 lg:grid-cols-12 lg:gap-8"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}
        >
          {/* BRAND */}
          <div className="lg:col-span-4">
            <Link
              href={base}
              className="inline-flex items-center gap-3 transition hover:opacity-90 cursor-pointer"
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${p.accentColor} 0%, ${p.accentColor}CC 100%)`,
                }}
              >
                <span className="text-lg font-black">
                  {p.brandText?.[0]?.toUpperCase() || "S"}
                </span>
              </div>
              <span className="font-display text-xl sm:text-2xl font-medium uppercase tracking-[0.2em]">
                {p.brandText}
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed opacity-70 sm:text-sm">
              {p.tagline}
            </p>

            {/* Social */}
            {socialLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {socialLinks.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                      style={{
                        borderColor: "rgba(255,255,255,0.15)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = p.accentColor;
                        e.currentTarget.style.borderColor = p.accentColor;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                        e.currentTarget.style.borderColor =
                          "rgba(255,255,255,0.15)";
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* SHOP */}
          <FooterColumn
            title="Shop"
            links={p.shopLinks}
            resolveHref={resolveHref}
            headingColor={p.headingColor}
            accentColor={p.accentColor}
          />

          {/* COMPANY */}
          <FooterColumn
            title="Company"
            links={p.companyLinks}
            resolveHref={resolveHref}
            headingColor={p.headingColor}
            accentColor={p.accentColor}
          />

          {/* LEGAL */}
          <FooterColumn
            title="Legal"
            links={p.legalLinks}
            resolveHref={resolveHref}
            headingColor={p.headingColor}
            accentColor={p.accentColor}
          />

          {/* CONTACT */}
          {contactItems.length > 0 && (
            <div className="lg:col-span-2">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.28em]"
                style={{ color: p.headingColor }}
              >
                Contact
              </p>
              <ul className="mt-5 space-y-3.5 text-[13px]">
                {contactItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.key} className="flex gap-2.5 opacity-80">
                      <Icon
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: p.accentColor }}
                        strokeWidth={1.8}
                      />
                      <span className="break-all leading-relaxed">
                        {item.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* BOTTOM BAR */}
        <div className="flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10.5px] uppercase tracking-[0.22em] opacity-50">
            {p.copyright}
          </p>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.22em] opacity-60 transition hover:opacity-100 cursor-pointer"
            style={{ color: p.accentColor }}
          >
            Back to top
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={2.4}
            />
          </button>
        </div>
      </div>
    </footer>
  );
}

// ═══════════════════════════════════════════════════════
// FOOTER COLUMN
// ═══════════════════════════════════════════════════════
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
  return (
    <div className="lg:col-span-2">
      <p
        className="text-[10px] font-bold uppercase tracking-[0.28em]"
        style={{ color: headingColor || "#A8A29E" }}
      >
        {title}
      </p>
      <ul className="mt-5 space-y-3 text-[13.5px]">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={resolveHref(link.href)}
              className="group inline-flex items-center gap-1.5 opacity-75 transition-all duration-300 hover:gap-2.5 hover:opacity-100 cursor-pointer"
            >
              <span
                className="h-px w-0 transition-all duration-300 group-hover:w-3"
                style={{ backgroundColor: accentColor || "#EA580C" }}
              />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}