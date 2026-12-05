// src/templates/fashion/atelier/layout/Footer.tsx

"use client";

import Link from "next/link";
import {
  AtSign,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  Tag,
  Sparkles,
} from "lucide-react";
import { getPublicStorageUrl } from "@/lib/path/constants"; // 👈 Direct constants se import

// ═══════════════════════════════════════════════════════
// MINIMAL FALLBACKS (Only for UI structure)
// ═══════════════════════════════════════════════════════
const FALLBACK_COLORS = {
  bgColor: "#0A0A0A",
  textColor: "#E7E5E4",
  accentColor: "#EA580C",
  headingColor: "#A8A29E",
};

const SOCIAL_ICONS: Record<string, any> = {
  instagram: AtSign,
  facebook: AtSign,
  twitter: AtSign,
  youtube: AtSign,
};

export function AtelierFooter({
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
  // ─── DYNAMIC DATA ───
  const brandName = dbProps?.brandText || store?.name || "Store";
  const rawLogoPath = store?.logoUrl || dbProps?.logoUrl || "";
  console.log(" raw path" +rawLogoPath);
  // 👉 Direct constants helper use ho gaya
  const logoUrl = getPublicStorageUrl(rawLogoPath);
console.log(" hello" +logoUrl);
  // Colors
  const bgColor = dbProps?.bgColor || FALLBACK_COLORS.bgColor;
  const textColor = dbProps?.textColor || FALLBACK_COLORS.textColor;
  const accentColor = dbProps?.accentColor || FALLBACK_COLORS.accentColor;
  const headingColor = dbProps?.headingColor || FALLBACK_COLORS.headingColor;

  // Tagline
  const tagline = dbProps?.tagline || "";

  // Contact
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

  // Social
  const socialLinks = Object.entries(store?.social || {})
    .filter(([, href]) => href && href !== "#")
    .map(([key, href]) => ({
      icon: SOCIAL_ICONS[key.toLowerCase()] || AtSign,
      href: String(href),
      label: key.charAt(0).toUpperCase() + key.slice(1),
    }));

  // Offers
  const activeOffers = (discounts || []).filter((d) => d.status === "active").slice(0, 3);

  // Links
  const shopLinks = dbProps?.shopLinks || [
    { label: "All Products", href: "?page=products" },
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
    <footer className="relative px-2 pb-2 pt-5 sm:px-3 sm:pb-3 sm:pt-6 lg:px-4 lg:pb-4 lg:pt-8">
      <div
        className="relative overflow-hidden rounded-xl border sm:rounded-2xl"
        style={{
          backgroundColor: bgColor,
          color: textColor,
          borderColor: "rgba(255,255,255,0.08)",
        }}
      >
        {/* Glows & Patterns */}
        <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full opacity-[0.12] blur-[140px]" style={{ backgroundColor: accentColor }} />
        <div className="pointer-events-none absolute -bottom-40 -right-40 h-[400px] w-[400px] rounded-full opacity-[0.06] blur-[140px]" style={{ backgroundColor: accentColor }} />
        <div className="pointer-events-none absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`, backgroundSize: "32px 32px" }} />
        <div className="relative h-[2px] w-full" style={{ background: `linear-gradient(90deg, transparent 0%, ${accentColor} 50%, transparent 100%)` }} />

        <div className="relative mx-auto max-w-[1600px] px-5 pt-12 sm:px-8 sm:pt-14 lg:px-12 lg:pt-16">
          <div className="grid gap-10 border-b pb-12 sm:gap-12 lg:grid-cols-12 lg:gap-8" style={{ borderColor: "rgba(255,255,255,0.08)" }}>

            {/* BRAND & LOGO */}
            <div className="lg:col-span-4">
              <Link href={base} className="inline-flex items-center gap-3 transition hover:opacity-90 cursor-pointer">
                {logoUrl ? (
                  <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white/10 p-1">
                    <img src={logoUrl} alt={brandName} className="h-full w-full object-contain" />
                  </div>
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}CC 100%)` }}>
                    <span className="text-lg font-black">{brandName?.[0]?.toUpperCase() || "S"}</span>
                  </div>
                )}
                <span className="font-display text-xl sm:text-2xl font-medium uppercase tracking-[0.2em]">
                  {brandName}
                </span>
              </Link>

              {tagline && (
                <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed opacity-70 sm:text-sm">
                  {tagline}
                </p>
              )}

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
                        className="flex h-10 w-10 items-center justify-center rounded-lg border transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                        style={{ borderColor: "rgba(255,255,255,0.12)" }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = accentColor;
                          e.currentTarget.style.borderColor = accentColor;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "transparent";
                          e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
                        }}
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            <FooterColumn title="Company" links={companyLinks} resolveHref={resolveHref} headingColor={headingColor} accentColor={accentColor} />
            <FooterColumn title="Legal" links={legalLinks} resolveHref={resolveHref} headingColor={headingColor} accentColor={accentColor} />

            {/* CONTACT & OFFERS */}
            {(contactItems.length > 0 || activeOffers.length > 0) && (
              <div className="lg:col-span-3">
                {contactItems.length > 0 && (
                  <>
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em]" style={{ color: headingColor }}>Contact</p>
                    <ul className="mt-5 space-y-3.5 text-[13px]">
                      {contactItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.key} className="flex gap-2.5 opacity-80">
                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md" style={{ backgroundColor: `${accentColor}15` }}>
                              <Icon className="h-3.5 w-3.5" style={{ color: accentColor }} strokeWidth={2} />
                            </span>
                            <span className="break-all leading-relaxed">{item.text}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}

                {activeOffers.length > 0 && (
                  <div className={contactItems.length > 0 ? "mt-6 border-t border-white/10 pt-5" : ""}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em] flex items-center gap-1.5" style={{ color: headingColor }}>
                      <Sparkles className="h-3 w-3" style={{ color: accentColor }} /> Offers
                    </p>
                    <ul className="mt-3 space-y-2">
                      {activeOffers.map((offer: any) => (
                        <li key={offer.id || offer.code} className="flex items-center gap-2 text-xs">
                          <Tag className="h-3 w-3 shrink-0" style={{ color: accentColor }} />
                          <span className="font-mono font-bold" style={{ color: accentColor }}>{offer.code}</span>
                          <span className="opacity-60">{offer.type === "percentage" ? `(${offer.value}% OFF)` : `(₹${offer.value} OFF)`}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:py-7">
            <p className="text-[10.5px] uppercase tracking-[0.22em] opacity-50">
              © {new Date().getFullYear()} {brandName}. All rights reserved.
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.22em] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
              style={{ color: accentColor, borderColor: `${accentColor}40`, backgroundColor: `${accentColor}08` }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = accentColor;
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = `${accentColor}08`;
                e.currentTarget.style.color = accentColor;
              }}
            >
              Back to top <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} />
            </button>
          </div>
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
    <div className="lg:col-span-2">
      <p className="text-[10px] font-bold uppercase tracking-[0.28em]" style={{ color: headingColor }}>{title}</p>
      <ul className="mt-5 space-y-3 text-[13.5px]">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={resolveHref(link.href)}
              className="group inline-flex items-center gap-1.5 opacity-75 transition-all duration-300 hover:gap-2.5 hover:opacity-100 cursor-pointer"
            >
              <span className="h-px w-0 transition-all duration-300 group-hover:w-3" style={{ backgroundColor: accentColor }} />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}